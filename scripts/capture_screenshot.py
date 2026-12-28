"""Screenshot a URL at desktop/tablet/mobile widths.

Usage: python scripts/capture_screenshot.py URL OUT_DIR [PREFIX] [--full]
Needs: pip install playwright && playwright install chromium
"""
import sys
from pathlib import Path

from playwright.sync_api import sync_playwright

VIEWPORTS = [("desktop", 1440, 900), ("tablet", 768, 1024), ("mobile", 375, 812)]


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    full = "--full" in sys.argv
    url, out = args[0], Path(args[1])
    prefix = args[2] if len(args) > 2 else "shot"
    out.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for name, w, h in VIEWPORTS:
            page = browser.new_page(viewport={"width": w, "height": h})
            page.goto(url, wait_until="networkidle")
            page.wait_for_timeout(1500)
            if full:  # scroll to trigger reveals
                for y in range(0, page.evaluate("document.body.scrollHeight"), 500):
                    page.mouse.wheel(0, 500)
                    page.wait_for_timeout(120)
                page.evaluate("window.scrollTo(0,0)")
                page.wait_for_timeout(500)
            path = out / f"{prefix}-{name}.png"
            page.screenshot(path=str(path), full_page=full)
            print("saved", path)
            page.close()
        browser.close()


if __name__ == "__main__":
    main()
