from playwright.sync_api import sync_playwright, expect

def run(playwright):
    browser = playwright.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()

    try:
        # 1. Load the application.
        page.goto("http://localhost:3000")

        # Wait for the main UI to be ready
        expect(page.locator("#dropZone")).to_be_visible()

        # Open the Shape Settings panel
        page.locator(".collapsible.settings-shape").click()
        expect(page.locator("#iconShapeSelect")).to_be_visible()

        # 2. Select "Hard Drive" and take a screenshot
        page.locator("#iconShapeSelect").select_option("hard-drive")
        page.wait_for_timeout(500) # Wait for canvas redraw
        page.screenshot(path="jules-scratch/verification/hard-drive-shape.png")

        # 3. Select "USB Stick" and take a screenshot
        page.locator("#iconShapeSelect").select_option("usb-stick")
        page.wait_for_timeout(500) # Wait for canvas redraw
        page.screenshot(path="jules-scratch/verification/usb-stick-shape.png")

        # 4. Select "Network Drive" and take a screenshot
        page.locator("#iconShapeSelect").select_option("network-drive")
        page.wait_for_timeout(500) # Wait for canvas redraw
        page.screenshot(path="jules-scratch/verification/network-drive-shape.png")

    finally:
        browser.close()

with sync_playwright() as p:
    run(p)