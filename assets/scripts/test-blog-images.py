#!/usr/bin/env python3
import contextlib
import importlib.util
import io
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from PIL import Image


def load(name, filename):
    spec = importlib.util.spec_from_file_location(name, Path(__file__).with_name(filename))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


prepare = load("prepare_image", "prepare-image.py")
checker = load("check_site", "check-site.py")


class BlogImageTests(unittest.TestCase):
    def test_preparation_preserves_source_and_refuses_overwrite(self):
        with tempfile.TemporaryDirectory() as temp:
            source = Path(temp, "source.bmp")
            Image.new("RGB", (1000, 600), "orange").save(source)
            original = source.read_bytes()
            with patch.object(prepare, "repo_root", return_value=temp), contextlib.redirect_stdout(io.StringIO()):
                variants, social = prepare.prepare_blog_responsive(str(source))
                with self.assertRaises(SystemExit):
                    prepare.prepare_blog_responsive(str(source))
            self.assertEqual(source.read_bytes(), original)
            self.assertEqual([size[0] for _, size in variants], [400, 800, 640, 1000, 1000])
            self.assertEqual(Path(social).suffix, ".jpg")
            for path, _ in variants:
                with Image.open(path) as image:
                    self.assertIn(image.format, ("WEBP", "JPEG"))

    def test_checker_detects_missing_and_oversized_variants_and_social(self):
        with tempfile.TemporaryDirectory() as temp:
            previous = os.getcwd()
            os.chdir(temp)
            try:
                Path("large.webp").write_bytes(b"x" * (checker.BLOG_IMAGE_LIMITS["hero"] + 1))
                Path("social.jpg").write_bytes(b"x" * (checker.BLOG_IMAGE_LIMITS["social"] + 1))
                text = """<meta property="og:image" content="https://singtheeasyway.com/social.jpg">
                <meta name="twitter:image" content="https://singtheeasyway.com/social.jpg">
                <picture><source type="image/webp" sizes="100vw"
                srcset="/missing.webp 640w, /large.webp 1200w">
                <img class="blog-hero-image" fetchpriority="high" loading="eager"></picture>"""
                problems = []
                checker.check_blog_images("blog/post.html", text, problems)
                self.assertTrue(any("missing WebP" in p for p in problems))
                self.assertTrue(any("hero exceeds" in p for p in problems))
                self.assertEqual(sum("exceeds 350 KB" in p for p in problems), 2)
            finally:
                os.chdir(previous)

    def test_checker_rejects_oversized_and_high_priority_cards(self):
        with tempfile.TemporaryDirectory() as temp:
            previous = os.getcwd()
            os.chdir(temp)
            try:
                Path("small.webp").write_bytes(b"x")
                Path("large.webp").write_bytes(b"x" * (checker.BLOG_IMAGE_LIMITS["card"] + 1))
                text = """<article class="blog-card"><picture>
                <source type="image/webp" sizes="400px" srcset="/small.webp 400w, /large.webp 800w">
                <img fetchpriority="high"></picture></article>"""
                problems = []
                checker.check_blog_images("blog.html", text, problems)
                self.assertTrue(any("card exceeds" in p for p in problems))
                self.assertTrue(any("must not have high fetch priority" in p for p in problems))
            finally:
                os.chdir(previous)


if __name__ == "__main__":
    unittest.main()
