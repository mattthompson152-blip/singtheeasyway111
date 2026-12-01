#!/usr/bin/env python3
"""
prepare-image.py

Converts ANY image into the exact format, size, name and folder this
website requires. Every AI and every person must use this script instead
of converting images by hand.

USAGE
    python3 assets/scripts/prepare-image.py <input-file> <type> <name> [DDMM]
    python3 assets/scripts/prepare-image.py blog-responsive <existing-image>

TYPES
    blog     Blog article image.  -> /assets/images/blog/<name>-<DDMM>.jpg
    matt     Photograph of Matt.  -> /assets/images/matt/<name>.webp
    page     Page graphic.        -> /assets/images/pages/<name>.webp

EXAMPLES
    python3 assets/scripts/prepare-image.py ~/Desktop/photo.PNG blog online-singing-lessons-vocal-practice 1004
    python3 assets/scripts/prepare-image.py ~/Desktop/matt.jpeg matt matt-thompson-headshot-primary

The script prints the exact HTML to paste. If it prints FAILED, nothing
was written and nothing on the site has changed.
"""

import os
import io
import re
import subprocess
import sys

SPECS = {
    # type: (folder, extension, max width, quality)
    "blog": ("assets/images/blog", "jpg", 1200, 82),
    "matt": ("assets/images/matt", "webp", 1200, 82),
    "page": ("assets/images/pages", "webp", 1600, 82),
}

MAX_KB = {"blog": 150, "matt": 200, "page": 250}
BLOG_LIMITS = {"card": 100 * 1024, "hero": 250 * 1024, "social": 350 * 1024}


def fail(message):
    print("FAILED: " + message)
    sys.exit(1)


def clean_name(raw):
    """Lowercase, hyphens only. Case sensitive servers punish anything else."""
    name = raw.lower().strip()
    name = name.replace("\u2013", "-").replace("\u2014", "-")
    name = re.sub(r"[^a-z0-9]+", "-", name)
    name = re.sub(r"-+", "-", name).strip("-")
    if not name:
        fail("the name became empty after cleaning. Use letters and numbers.")
    return name


def repo_root():
    here = os.path.dirname(os.path.abspath(__file__))
    return os.path.abspath(os.path.join(here, "..", ".."))


def convert_with_pillow(src, dst, ext, max_width, quality):
    from PIL import Image

    im = Image.open(src)
    im = im.convert("RGB")
    if im.width > max_width:
        height = round(im.height * max_width / im.width)
        im = im.resize((max_width, height), Image.LANCZOS)
    if ext == "jpg":
        im.save(dst, "JPEG", quality=quality, optimize=True, progressive=True)
    else:
        im.save(dst, "WEBP", quality=quality, method=6)
    return im.size


def convert_with_sips(src, dst, ext, max_width):
    """macOS fallback. sips ships with every Mac."""
    fmt = "jpeg" if ext == "jpg" else "webp"
    subprocess.run(
        ["sips", "-s", "format", fmt, "-Z", str(max_width), src, "--out", dst],
        check=True,
        capture_output=True,
    )
    out = subprocess.run(
        ["sips", "-g", "pixelWidth", "-g", "pixelHeight", dst],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    w = re.search(r"pixelWidth:\s*(\d+)", out)
    h = re.search(r"pixelHeight:\s*(\d+)", out)
    return (int(w.group(1)), int(h.group(1))) if w and h else (0, 0)


def convert_with_imagemagick(src, dst, max_width, quality):
    binary = "magick" if which("magick") else "convert"
    subprocess.run(
        [binary, src, "-resize", "{0}>".format(max_width), "-quality", str(quality), dst],
        check=True,
        capture_output=True,
    )
    return (0, 0)


def which(binary):
    for path in os.environ.get("PATH", "").split(os.pathsep):
        candidate = os.path.join(path, binary)
        if os.path.isfile(candidate) and os.access(candidate, os.X_OK):
            return candidate
    return None


def prepare_blog_responsive(src):
    """Create adjacent WebP variants and, when needed, a JPEG social preview."""
    try:
        from PIL import Image, ImageOps
    except ImportError:
        fail("blog-responsive needs Pillow with WebP support: python3 -m pip install Pillow")

    root = repo_root()
    src = os.path.abspath(src)
    if not os.path.isfile(src) or os.path.commonpath((root, src)) != root:
        fail("blog-responsive input must be an existing image inside the repository")
    stem, ext = os.path.splitext(src)
    try:
        with Image.open(src) as original:
            image = ImageOps.exif_transpose(original).convert("RGB")
        if image.width < 800:
            raise ValueError("the source must be at least 800 pixels wide")
        generated = []
        for role, widths in (("card", (400, 800)), ("hero", (640, 1200))):
            for width in widths:
                resized = image.copy()
                resized.thumbnail((width, image.height), Image.Resampling.LANCZOS)
                dst = "{0}-{1}-{2}.webp".format(stem, role, width)
                generated.append((dst, resized, "WEBP", BLOG_LIMITS[role]))
        social = src
        if ext.lower() not in (".jpg", ".jpeg", ".png") or os.path.getsize(src) > BLOG_LIMITS["social"]:
            social = stem + "-social.jpg"
            resized = image.copy()
            resized.thumbnail((1200, image.height), Image.Resampling.LANCZOS)
            generated.append((social, resized, "JPEG", BLOG_LIMITS["social"]))

        encoded = []
        for dst, resized, fmt, limit in generated:
            if os.path.exists(dst):
                raise FileExistsError("refusing to overwrite " + dst)
            for quality in (82, 76, 70, 64, 58):
                buf = io.BytesIO()
                options = {"quality": quality}
                if fmt == "WEBP":
                    options["method"] = 6
                else:
                    options.update(optimize=True, progressive=True)
                resized.save(buf, fmt, **options)
                data = buf.getvalue()
                if len(data) <= limit:
                    break
            else:
                raise ValueError("{0} exceeds its {1} KB limit at quality 58".format(dst, limit // 1024))
            encoded.append((dst, data, resized.size))

        created = []
        try:
            for dst, data, size in encoded:
                with open(dst, "xb") as output:
                    created.append(dst)
                    output.write(data)
                print("  /{0}: {1}x{2}, {3:.1f} KB".format(
                    os.path.relpath(dst, root), *size, len(data) / 1024))
        except OSError:
            for dst in created:
                os.remove(dst)
            raise
        print("  social preview: /" + os.path.relpath(social, root))
        return [(dst, size) for dst, _, size in encoded], social
    except (OSError, ValueError) as error:
        fail("blog-responsive conversion failed: {0}".format(error))


def main():
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "blog-responsive":
        prepare_blog_responsive(args[1])
        return
    if len(args) < 3:
        print(__doc__)
        sys.exit(1)

    src, kind, raw_name = args[0], args[1].lower(), args[2]
    ddmm = args[3] if len(args) > 3 else None

    if kind not in SPECS:
        fail("type must be one of: blog, matt, page")
    if not os.path.isfile(src):
        fail("input file not found: " + src)

    folder, ext, max_width, quality = SPECS[kind]
    name = clean_name(raw_name)

    if kind == "blog":
        if not ddmm:
            fail("blog images need a date. Add DDMM, for example 1004 for 10 April.")
        if not re.fullmatch(r"\d{4}", ddmm):
            fail("the date must be four digits, DDMM, for example 2404.")
        name = "{0}-{1}".format(name, ddmm)

    root = repo_root()
    out_dir = os.path.join(root, folder)
    if not os.path.isdir(out_dir):
        fail("folder missing: " + folder + ". Run this from inside the repository.")

    filename = "{0}.{1}".format(name, ext)
    dst = os.path.join(out_dir, filename)

    if os.path.exists(dst):
        print("NOTE: overwriting existing file " + filename)

    size = (0, 0)
    method = ""
    try:
        size = convert_with_pillow(src, dst, ext, max_width, quality)
        method = "Pillow"
    except ImportError:
        if which("sips"):
            size = convert_with_sips(src, dst, ext, max_width)
            method = "sips"
        elif which("magick") or which("convert"):
            size = convert_with_imagemagick(src, dst, max_width, quality)
            method = "ImageMagick"
        else:
            fail(
                "no image tool available. Install Pillow with: python3 -m pip install Pillow"
            )
    except Exception as error:  # noqa: BLE001
        fail("conversion error: {0}".format(error))

    # Verification. Nothing is reported as done until the file is proven to exist.
    if not os.path.isfile(dst):
        fail("the output file was not created. Nothing has been changed.")
    kb = round(os.path.getsize(dst) / 1024)
    if kb == 0:
        os.remove(dst)
        fail("the output file was empty and has been deleted.")

    web_path = "/{0}/{1}".format(folder, filename)

    print("OK")
    print("  converted with : {0}".format(method))
    print("  written to     : {0}".format(web_path))
    print("  dimensions     : {0} x {1}".format(size[0], size[1]) if size[0] else "  dimensions     : see file")
    print("  file size      : {0} KB".format(kb))
    if kb > MAX_KB[kind]:
        print("  WARNING        : larger than {0} KB. Consider a smaller source image.".format(MAX_KB[kind]))
    print("")
    if kind == "blog":
        print("Creating responsive blog variants:")
        variants, social = prepare_blog_responsive(dst)
        print("")
        for role, sizes, loading in (
            ("card", "(max-width: 768px) calc(100vw - 32px), (max-width: 795px) calc(100vw - 64px), (max-width: 1199px) calc(50vw - 48px), 370px", 'loading="lazy"'),
            ("hero", "(max-width: 800px) 100vw, 800px", 'loading="eager" fetchpriority="high"'),
        ):
            entries = [
                "/{0} {1}w".format(os.path.relpath(path, root), dimensions[0])
                for path, dimensions in variants if "-" + role + "-" in path
            ]
            print("  {0}:".format(role))
            print('  <picture><source type="image/webp" srcset="{0}" sizes="{1}"><img src="{2}" alt="[DESCRIBE THE IMAGE]" width="{3}" height="{4}" {5}></picture>'.format(
                ", ".join(entries), sizes, web_path, size[0], size[1], loading))
        print("  Use the social preview above for og:image, twitter:image and BlogPosting image.")
    else:
        print("Paste this into the HTML, and write real alt text:")
        print('  <img src="{0}" alt="[DESCRIBE THE IMAGE]" loading="lazy">'.format(web_path))
    print("")
    print("Now run: python3 assets/scripts/check-site.py")


if __name__ == "__main__":
    main()
