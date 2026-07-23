"""Capture README screenshots for Darwish Cloud Docs."""
from __future__ import annotations

import subprocess
from pathlib import Path

import requests
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
BASE = "http://localhost:3000"
API = "http://127.0.0.1:8000"
VENV_PY = ROOT / ".venv" / "Scripts" / "python.exe"


def capture_tests_png() -> None:
    result = subprocess.run(
        [str(VENV_PY), "manage.py", "test", "-v", "1"],
        cwd=ROOT / "config",
        capture_output=True,
        text=True,
    )
    output = (result.stdout or "") + (result.stderr or "")
    lines = ["PS D:\\work\\doc_test\\config> python manage.py test", ""]
    for line in output.splitlines():
        stripped = line.rstrip()
        if stripped.startswith("Found ") or stripped.startswith("System check"):
            continue
        lines.append(stripped)

    text = "\n".join(lines).strip() + "\n"
    try:
        font = ImageFont.truetype("C:/Windows/Fonts/consola.ttf", 18)
    except OSError:
        font = ImageFont.load_default()

    padding = 28
    line_height = 26
    width = 980
    height = padding * 2 + line_height * (text.count("\n") + 2)
    img = Image.new("RGB", (width, max(height, 320)), "#0f172a")
    draw = ImageDraw.Draw(img)
    y = padding
    for line in text.splitlines():
        color = "#e2e8f0"
        if line.strip() == "OK":
            color = "#4ade80"
        elif line.startswith("Ran "):
            color = "#86efac"
        elif "FAIL" in line or "ERROR" in line:
            color = "#f87171"
        elif "manage.py test" in line:
            color = "#93c5fd"
        draw.text((padding, y), line, fill=color, font=font)
        y += line_height

    img.save(DOCS / "tests.png")
    print("saved docs/tests.png")


def login_tokens(username: str = "alice", password: str = "DemoPass123!") -> dict:
    response = requests.post(
        f"{API}/api/auth/login/",
        json={"username": username, "password": password},
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


def create_document(access: str) -> dict:
    response = requests.post(
        f"{API}/api/documents/",
        headers={"Authorization": f"Bearer {access}"},
        json={
            "title": "Product Roadmap",
            "content": (
                "<h1>Product Roadmap</h1>"
                "<p>Welcome to <strong>Darwish Cloud Docs</strong>.</p>"
                "<ul><li>Authentication</li><li>Rich-text editing</li>"
                "<li>Sharing</li></ul>"
                "<blockquote>Ship a polished writing experience.</blockquote>"
            ),
        },
        timeout=15,
    )
    response.raise_for_status()
    return response.json()


def inject_auth(page, tokens: dict) -> None:
    page.goto(f"{BASE}/login", wait_until="domcontentloaded")
    page.evaluate(
        """([access, refresh]) => {
          localStorage.setItem('access_token', access);
          localStorage.setItem('refresh_token', refresh);
        }""",
        [tokens["access"], tokens["refresh"]],
    )


def main() -> None:
    DOCS.mkdir(exist_ok=True)
    capture_tests_png()

    tokens = login_tokens()
    doc = create_document(tokens["access"])

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            viewport={"width": 1440, "height": 900},
            device_scale_factor=1.5,
        )
        page = context.new_page()
        inject_auth(page, tokens)

        # Landing
        page.goto(f"{BASE}/", wait_until="networkidle")
        page.wait_for_timeout(1200)
        page.screenshot(path=str(DOCS / "landing.png"), full_page=False)
        print("saved docs/landing.png")

        # Dashboard
        page.goto(f"{BASE}/dashboard", wait_until="networkidle")
        page.wait_for_timeout(1800)
        page.screenshot(path=str(DOCS / "dashboard.png"), full_page=False)
        print("saved docs/dashboard.png")

        # Import — crop sidebar with Import button
        page.screenshot(path=str(DOCS / "import_full.png"), full_page=False)
        full = Image.open(DOCS / "import_full.png")
        # Left sidebar area (approx)
        crop = full.crop((0, 0, int(full.width * 0.28), full.height))
        crop.save(DOCS / "import.png")
        (DOCS / "import_full.png").unlink(missing_ok=True)
        print("saved docs/import.png")

        # Editor
        page.goto(f"{BASE}/dashboard/{doc['id']}", wait_until="networkidle")
        page.wait_for_selector("text=Product Roadmap", timeout=20000)
        page.wait_for_timeout(2500)
        # Wait until auth resolves and owner controls appear
        page.wait_for_selector("button:has-text('Share')", timeout=25000)
        page.screenshot(path=str(DOCS / "editor.png"), full_page=False)
        print("saved docs/editor.png")

        # Share dialog
        page.click("button:has-text('Share')")
        page.wait_for_selector("text=Share Document", timeout=10000)
        page.wait_for_timeout(800)
        page.screenshot(path=str(DOCS / "share.png"), full_page=False)
        print("saved docs/share.png")

        browser.close()

    print("done")


if __name__ == "__main__":
    main()
