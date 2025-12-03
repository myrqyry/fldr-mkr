
import asyncio
from playwright.async_api import async_playwright

async def run():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        print("Navigating to app...")
        try:
            await page.goto("http://localhost:3000/")
        except Exception as e:
            print(f"Error navigating: {e}")
            await browser.close()
            return

        print("Waiting for stateManager...")
        try:
            await page.wait_for_function("() => window.stateManager !== undefined")
            print("stateManager found.")
        except Exception as e:
            print(f"Timeout waiting for stateManager: {e}")
            await browser.close()
            return

        print("Setting up folder shape with taper...")
        await page.evaluate("""
            const state = window.stateManager.getState();
            window.stateManager.updateSettings({
                currentShapeId: 'folder',
                taperAmount: 50,
                frontPartOffsetY: 60, // Make back panel visible
                dynamicTabWidth: 100,
                dynamicTabOffset: 50
            });

            // Force redraw if needed (though state change should trigger it)
            // waiting a bit for canvas to update
        """)

        await asyncio.sleep(1) # wait for render

        print("Taking screenshot...")
        await page.screenshot(path="verification_taper_robust.png")
        print("Screenshot saved to verification_taper_robust.png")

        await browser.close()

if __name__ == "__main__":
    asyncio.run(run())
