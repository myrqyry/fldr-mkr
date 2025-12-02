import asyncio
import os
from playwright.async_api import async_playwright

async def run():
    os.makedirs("/home/jules/verification", exist_ok=True)
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        print("Navigating to app...")
        try:
            await page.goto("http://localhost:3000")
            await page.wait_for_load_state("networkidle")
        except Exception as e:
            print(f"Error navigating: {e}")
            await browser.close()
            return

        print("Checking Canvas...")
        canvas = page.locator("#outputCanvas")
        await canvas.wait_for(state="visible", timeout=5000)

        # Screenshot Main
        await page.screenshot(path="/home/jules/verification/verification_main.png")
        print("Screenshot main UI taken.")

        print("Opening Help Overlay...")
        await page.keyboard.press("?")
        help_overlay = page.locator(".keyboard-shortcuts-overlay")
        await help_overlay.wait_for(state="visible", timeout=2000)

        # Screenshot Help
        await page.screenshot(path="/home/jules/verification/verification_help.png")
        print("Screenshot help overlay taken.")

        print("Closing Help Overlay with Escape...")
        await page.keyboard.press("Escape")
        await help_overlay.wait_for(state="hidden", timeout=2000)
        print("Help overlay closed.")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
