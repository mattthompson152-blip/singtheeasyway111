#!/usr/bin/env python3
"""
check-site.py

Checks every live page for broken links, missing images, relative paths,
placeholder links and leftover template placeholders.

USAGE
    python3 assets/scripts/check-site.py

Exit code 0 means everything passed. Exit code 1 means do not publish.

The /templates/ folder is skipped on purpose. Templates are meant to
contain placeholders, and they are blocked from search engines.
"""

import os
import re
import sys
from html.parser import HTMLParser
from urllib.parse import urlsplit

SKIP_DIRS = {"app", "templates", "worker", ".git", "node_modules"}
CHECK_EXTENSIONS = (".html", ".css", ".xml", ".webmanifest")
EXTERNAL = re.compile(r"^(https?:|mailto:|tel:|data:|//)")
ATTR = re.compile(r"\b(href|src)\s*=\s*([\"'])([^\"']*)\2")
CSS_URL = re.compile(r"url\(([\"']?)([^\"')]+)\1\)")
PLACEHOLDER_TEXT = re.compile(r"\[[A-Z][A-Z0-9 _\-]{2,}\]")

RETIRED_FORM = "261603325649357"
BOOKING_FORM = "262622799830063"
COMMUNITY_FORM = "261037482331047"
GENERAL_ENQUIRY_FORM = "263014255269052"
PROFESSIONAL_ENQUIRY_FORM = "263013855697062"
ALLOWED_JOTFORM_FORMS = {
    BOOKING_FORM,
    COMMUNITY_FORM,
    GENERAL_ENQUIRY_FORM,
    PROFESSIONAL_ENQUIRY_FORM,
}
PROGRAMME_URL = "https://singtheeasyway.com/development-programme.html"
PROGRAMME_IMAGE = "assets/images/matt/matt-thompson-vocal-coaching-session.webp"
STALE_STRINGS = (RETIRED_FORM, "feedback2.js", "JotformFeedback", "widget.open")
# data-booking-option is the only allowed data-booking-* attribute.
STALE_ATTR = re.compile(r"data-booking(?!-option)|data-enquiry")
BOOKING_LINK = re.compile(r"pci\.jotform\.com/form/(\d+)")
EMBED_LINK = re.compile(r"(?<!pci\.)form\.jotform\.com/(\d+)")
THANK_YOU = "thank-you.html"
MATT_EMAIL = "matt@singtheeasyway.com"
PLAIN_MAILTO = "mailto:" + MATT_EMAIL
MAILTO = re.compile(r"mailto:[^\"'\s<>]+", re.IGNORECASE)
EMAIL_PARAMS = re.compile(r"(?:[?&]|&amp;)(subject|body|cc|bcc)=", re.IGNORECASE)
WEBMAIL = re.compile(
    r"https?://[^\"'\s<>]*(?:mail\.google\.com|gmail\.com|outlook\.live\.com|outlook\.office\.com"
    r"|outlook\.office365\.com|office\.com/mail|mail\.yahoo\.com|compose)[^\"'\s<>]*",
    re.IGNORECASE,
)
MAILTO_ANCHOR = re.compile(r"<a\b[^>]*href=[\"']mailto:[^>]*>", re.IGNORECASE)
RAW_GA_LOADER = re.compile(r"googletagmanager\.com|google-analytics\.com/analytics\.js", re.IGNORECASE)
RETIRED_OPTION = "ten_lesson_block"
DATE_NOW_KEY = re.compile(r"Date\.now\(\)")
JOTFORM_VARIABLE = re.compile(r"\{[A-Za-z0-9_]+\}|jotform\.com|[?&](?:first|last|name|email|phone|date|time)=", re.IGNORECASE)
JOTFORM_ID = re.compile(r"(?:JotFormIFrame-|(?:pci\.)?form\.jotform\.com/(?:form/)?)(\d+)")
BLOG_IMAGE_LIMITS = {"card": 100 * 1024, "hero": 250 * 1024, "social": 350 * 1024}


class BlogImages(HTMLParser):
    def __init__(self):
        super().__init__()
        self.picture = None
        self.in_card = False
        self.images = []
        self.social = {}

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "article" and "blog-card" in attrs.get("class", "").split():
            self.in_card = True
        elif tag == "picture":
            self.picture = []
        elif tag == "source" and self.picture is not None:
            self.picture.append(attrs)
        elif tag == "img":
            role = "hero" if "blog-hero-image" in attrs.get("class", "").split() else (
                "card" if self.in_card else None
            )
            if role or attrs.get("fetchpriority") == "high":
                self.images.append((role, attrs, self.picture))
        elif tag == "meta":
            key = attrs.get("property") or attrs.get("name")
            if key in ("og:image", "twitter:image"):
                self.social[key] = attrs.get("content", "")

    def handle_endtag(self, tag):
        if tag == "picture":
            self.picture = None
        elif tag == "article":
            self.in_card = False


def check_blog_images(path, text, problems):
    parser = BlogImages()
    parser.feed(text)
    if path.startswith("blog/") and sum(role == "hero" for role, _, _ in parser.images) != 1:
        problems.append("{0}: expected one blog hero image".format(path))
    for role, image, sources in parser.images:
        if not role:
            problems.append("{0}: only a blog hero may have fetchpriority=high".format(path))
            continue
        if role == "hero" and (image.get("fetchpriority") != "high" or image.get("loading") == "lazy"):
            problems.append("{0}: blog hero must be eager and high priority".format(path))
        if role == "card" and image.get("fetchpriority") == "high":
            problems.append("{0}: blog cards must not have high fetch priority".format(path))
        webp_sources = [source for source in sources or [] if source.get("type") == "image/webp"]
        if len(webp_sources) != 1 or not webp_sources[0].get("sizes"):
            problems.append("{0}: {1} requires one responsive WebP source with sizes".format(path, role))
            continue
        entries = webp_sources[0].get("srcset", "").split(",")
        widths = []
        for entry in entries:
            match = re.fullmatch(r"\s*(/\S+)\s+([1-9]\d*)w\s*", entry)
            if not match:
                problems.append("{0}: invalid {1} srcset entry {2}".format(path, role, entry))
                continue
            target, width = match.groups()
            widths.append(int(width))
            if not target.lower().endswith(".webp") or not os.path.isfile(target.lstrip("/")):
                problems.append("{0}: missing WebP {1}".format(path, target))
            elif os.path.getsize(target.lstrip("/")) > BLOG_IMAGE_LIMITS[role]:
                problems.append("{0}: {1} exceeds {2} KB: {3}".format(
                    path, role, BLOG_IMAGE_LIMITS[role] // 1024, target))
        if len(widths) < 2 or len(set(widths)) != len(widths):
            problems.append("{0}: {1} needs distinct responsive widths".format(path, role))
    if path.startswith("blog/"):
        for key in ("og:image", "twitter:image"):
            value = urlsplit(parser.social.get(key, ""))
            target = value.path.lstrip("/")
            if value.scheme != "https" or value.netloc != "singtheeasyway.com" or not target.lower().endswith((".jpg", ".jpeg", ".png")) or not os.path.isfile(target):
                problems.append("{0}: {1} must be an existing local HTTPS JPEG or PNG".format(path, key))
            elif os.path.getsize(target) > BLOG_IMAGE_LIMITS["social"]:
                problems.append("{0}: {1} exceeds {2} KB: /{3}".format(
                    path, key, BLOG_IMAGE_LIMITS["social"] // 1024, target))


def repo_root():
    here = os.path.dirname(os.path.abspath(__file__))
    return os.path.abspath(os.path.join(here, "..", ".."))


def check_stale_code(path, text, problems, retired_only=False):
    for needle in STALE_STRINGS:
        if needle in text:
            problems.append("{0}: contains retired/stale code {1}".format(path, needle))
    if retired_only:
        return
    for match in sorted(set(STALE_ATTR.findall(text))):
        problems.append("{0}: uses retired attribute {1}".format(path, match))
    for form_id in sorted(set(BOOKING_LINK.findall(text))):
        if form_id != BOOKING_FORM:
            problems.append("{0}: booking link uses unapproved form {1}".format(path, form_id))
    for form_id in sorted(set(EMBED_LINK.findall(text))):
        if form_id not in ALLOWED_JOTFORM_FORMS:
            problems.append("{0}: Jotform embed uses unapproved form {1}".format(path, form_id))
    for form_id in sorted(set(JOTFORM_ID.findall(text))):
        if form_id not in ALLOWED_JOTFORM_FORMS:
            problems.append("{0}: contains unapproved Jotform ID {1}".format(path, form_id))


def check_tracking_code(path, text, problems):
    """Conversion tracking rules: booking_complete is server-side only (worker/)."""
    if RETIRED_OPTION in text:
        problems.append("{0}: contains retired identifier {1}, use development_programme".format(path, RETIRED_OPTION))
    if path.startswith("assets/js/") and path.endswith(".js"):
        if "booking_complete" in text:
            problems.append("{0}: must not send or mention booking_complete, it is recorded server-side only".format(path))
        if DATE_NOW_KEY.search(text):
            problems.append("{0}: Date.now() must not be used (never in a dedupe key)".format(path))


def check_email_links(path, text, problems):
    """Every Matt email link must be the plain mailto address and nothing else."""
    for href in sorted(set(MAILTO.findall(text))):
        if href.lower() == PLAIN_MAILTO:
            continue
        if EMAIL_PARAMS.search(href):
            problems.append("{0}: email link {1} has a prepared subject, body, cc or bcc".format(path, href))
        else:
            problems.append("{0}: email link {1} must be exactly {2}".format(path, href, PLAIN_MAILTO))
    for match in EMAIL_PARAMS.finditer(text):
        context = text[max(0, match.start() - 60):match.start()]
        if "mailto:" in context.lower():
            problems.append("{0}: email link carries {1}=".format(path, match.group(1)))
    for url in sorted(set(WEBMAIL.findall(text))):
        problems.append("{0}: webmail provider link {1} is not allowed".format(path, url))
    for anchor in MAILTO_ANCHOR.findall(text):
        if re.search(r"target=[\"']_blank", anchor, re.IGNORECASE):
            problems.append("{0}: email link opens in a new tab: {1}".format(path, anchor))


def check_thank_you(problems):
    """The booking confirmation page is private: noindex, outside navigation and sitemap."""
    if not os.path.isfile(THANK_YOU):
        problems.append("{0}: page is missing".format(THANK_YOU))
        return
    text = open(THANK_YOU, encoding="utf-8").read()
    if not re.search(r'<meta\s+name=["\']robots["\']\s+content=["\']noindex,\s*nofollow["\']', text, re.IGNORECASE):
        problems.append("{0}: must contain meta robots noindex, nofollow".format(THANK_YOU))
    if len(re.findall(r"<h1\b", text)) != 1:
        problems.append("{0}: must have exactly 1 h1".format(THANK_YOU))
    if os.path.isfile("sitemap.xml") and THANK_YOU in open("sitemap.xml", encoding="utf-8").read():
        problems.append("sitemap.xml: must not contain {0}".format(THANK_YOU))
    if RETIRED_FORM in text:
        problems.append("{0}: contains retired form ID".format(THANK_YOU))
    if RAW_GA_LOADER.search(text):
        problems.append("{0}: must not load Google Analytics directly".format(THANK_YOU))
    if JOTFORM_VARIABLE.search(text):
        problems.append("{0}: must not contain Jotform fields, variables or personal URL parameters".format(THANK_YOU))
    for script in ("/assets/js/main.js", "/assets/js/cookie-consent.js"):
        if script not in text:
            problems.append("{0}: must load {1}".format(THANK_YOU, script))
    if 'href="#cookie-settings"' not in text:
        problems.append("{0}: Cookie Settings link is missing".format(THANK_YOU))
    for href in re.findall(r'<a\b[^>]*href=["\']([^"\']*)["\']', text):
        if href.startswith("http") and not re.match(
                r"https://(wa\.me/447792511393$|www\.(instagram|tiktok)\.com/)", href):
            problems.append("{0}: unexpected external link {1}".format(THANK_YOU, href))
        if "?" in href:
            problems.append("{0}: link {1} must not carry a query string".format(THANK_YOU, href))


def check_html_ending(path, text, problems):
    for tag in ("</html>", "</body>"):
        if text.count(tag) != 1:
            problems.append("{0}: has {1} {2} tags, must have exactly 1".format(path, text.count(tag), tag))
    end = text.rfind("</html>")
    if end != -1 and text[end + len("</html>"):].strip():
        problems.append("{0}: content after final </html>".format(path))


def check_programme_navigation(path, text, problems):
    link = re.compile(
        r'<a\b[^>]*href=["\']/development-programme\.html["\'][^>]*>'
        r'\s*Development Programme\s*</a>',
        re.IGNORECASE,
    )
    nav = re.search(r"<nav\b.*?</nav>", text, re.IGNORECASE | re.DOTALL)
    if not nav or len(link.findall(nav.group(0))) != 1:
        problems.append("{0}: header must contain one Development Programme link".format(path))

    footer = re.search(r"<footer\b.*?</footer>", text, re.IGNORECASE | re.DOTALL)
    explore = re.search(
        r"<h3>\s*Explore\s*</h3>\s*<ul>(.*?)</ul>",
        footer.group(0) if footer else "",
        re.IGNORECASE | re.DOTALL,
    )
    if not explore or len(link.findall(explore.group(1))) != 1:
        problems.append("{0}: Explore footer must contain one Development Programme link".format(path))


def main():
    root = repo_root()
    os.chdir(root)

    problems = []
    pages = 0

    for folder, dirs, files in os.walk("."):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for name in files:
            if not name.endswith(CHECK_EXTENSIONS + (".js",)):
                continue
            path = os.path.join(folder, name).replace("\\", "/").lstrip("./")
            if name.startswith("google") and name.endswith(".html"):
                continue  # Google site verification file, not a page
            if path.endswith(".html"):
                pages += 1
            if path.endswith(".js"):
                text = open(path, encoding="utf-8", errors="ignore").read()
                check_stale_code(path, text, problems)
                check_email_links(path, text, problems)
                check_tracking_code(path, text, problems)
                continue
            text = open(path, encoding="utf-8", errors="ignore").read()

            for match in ATTR.finditer(text):
                value = match.group(3).strip()
                if not value or EXTERNAL.match(value) or value.startswith("#"):
                    if value in ("#", "javascript:void(0)"):
                        problems.append("{0}: placeholder link {1}".format(path, value))
                    continue
                if value == "../blog.html" and path.startswith("blog/"):
                    continue  # article return link; blog.html exists in the repository root
                if not value.startswith("/"):
                    problems.append("{0}: relative path {1}".format(path, value))
                    continue
                target = value.split("?")[0].split("#")[0]
                if target == "/":
                    if not os.path.isfile("index.html"):
                        problems.append("{0}: homepage missing".format(path))
                    continue
                if target == "/index.html":
                    problems.append("{0}: links to /index.html, use / instead".format(path))
                if not os.path.exists(target.lstrip("/")):
                    problems.append("{0}: missing file {1}".format(path, value))

            for match in CSS_URL.finditer(text):
                value = match.group(2)
                if EXTERNAL.match(value):
                    continue
                if value.startswith("/") and not os.path.exists(value.split("?")[0].lstrip("/")):
                    problems.append("{0}: missing file in CSS {1}".format(path, value))

            if path.endswith(".html"):
                if path == "blog.html" or path.startswith("blog/"):
                    check_blog_images(path, text, problems)
                check_stale_code(path, text, problems)
                check_email_links(path, text, problems)
                check_tracking_code(path, text, problems)
                if path != THANK_YOU and THANK_YOU in text:
                    problems.append("{0}: must not link to {1}".format(path, THANK_YOU))
                if path != THANK_YOU and RAW_GA_LOADER.search(text):
                    problems.append("{0}: raw Google Analytics loader, use cookie-consent.js".format(path))
                check_html_ending(path, text, problems)
                check_programme_navigation(path, text, problems)
                if len(re.findall(r"<h1", text)) != 1:
                    problems.append(
                        "{0}: has {1} h1 headings, must have exactly 1".format(
                            path, len(re.findall(r"<h1", text))
                        )
                    )
                for leftover in set(PLACEHOLDER_TEXT.findall(text)):
                    problems.append("{0}: unfinished placeholder {1}".format(path, leftover))

    if not os.path.isfile("development-programme.html"):
        problems.append("development-programme.html: page is missing")
    elif BOOKING_FORM not in open("development-programme.html", encoding="utf-8").read():
        problems.append("development-programme.html: approved booking form is missing")

    check_thank_you(problems)

    if not os.path.isfile(PROGRAMME_IMAGE):
        problems.append("{0}: programme image is missing".format(PROGRAMME_IMAGE))

    if not os.path.isfile("sitemap.xml"):
        problems.append("sitemap.xml: file is missing")
    else:
        sitemap = open("sitemap.xml", encoding="utf-8").read()
        if sitemap.count(PROGRAMME_URL) != 1:
            problems.append("sitemap.xml: must contain the programme canonical URL exactly once")

    # Templates are skipped above because they hold placeholders. Scan them
    # for retired code only.
    for name in sorted(os.listdir("templates")) if os.path.isdir("templates") else []:
        if name.endswith((".html", ".js")):
            path = "templates/" + name
            text = open(path, encoding="utf-8", errors="ignore").read()
            check_stale_code(path, text, problems, retired_only=True)
            check_email_links(path, text, problems)
            check_tracking_code(path, text, problems)

    # Images must be reachable, and filenames must be lowercase.
    for folder, dirs, files in os.walk("assets/images"):
        for name in files:
            if name.startswith("."):
                continue
            if name != name.lower():
                problems.append(
                    "assets: {0}/{1} has capital letters. Servers are case sensitive.".format(folder, name)
                )

    print("Checked {0} pages.".format(pages))
    if problems:
        print("")
        print("FAILED. {0} problem(s) found. Do not publish:".format(len(problems)))
        for item in problems:
            print("  - " + item)
        sys.exit(1)

    print("PASSED. No broken links, no missing images, no placeholders.")
    sys.exit(0)


if __name__ == "__main__":
    main()
