
import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        # Load the app
        await page.goto("http://localhost:3000")

        # Wait for initialization
        await page.wait_for_selector("#outputCanvas", state="attached")
        await asyncio.sleep(2) # Give a bit more time for main.ts to run and export stateManager

        # Force set the settings via JS to be precise
        await page.evaluate("""
            if (window.stateManager) {
                window.stateManager.updateSettings({
                    shape: 'folder',
                    taperAmount: 50,
                    frontPartOffsetY: 60, // Make back panel visible
                    dynamicTabWidth: 100,
                    dynamicTabOffset: 50,
                    cornerRadius: 0 // Sharp corners to see skew better
                });
                import('./js/drawing.js').then(m => m.drawIcon());
            } else {
                console.error('stateManager not found on window');
            }
        """)

        # Wait a bit for redraw
        await asyncio.sleep(1)

        # Make canvas visible for screenshot
        await page.evaluate("""
            const canvas = document.getElementById('outputCanvas');
            canvas.classList.remove('hidden');
            canvas.style.display = 'block';
            canvas.style.visibility = 'visible';
            canvas.style.opacity = '1';
        """)

        # Take screenshot
        await page.screenshot(path="verification_taper.png")
        print("Screenshot saved to verification_taper.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
