import asyncio
from playwright.async_api import async_playwright

async def capture():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1400, "height": 950})
        
        # Navigate to local or deployed app
        url = "http://127.0.0.1:5173"
        print(f"Navigating to {url}...")
        await page.goto(url, wait_until="networkidle")
        await page.wait_for_timeout(2000)
        
        # 1. Main Dashboard & Chat
        await page.screenshot(path="screenshot_dashboard.png", full_page=False)
        print("Captured screenshot_dashboard.png")
        
        # 2. Inversion Routines
        await page.click("button:has-text('Inversion Routines')")
        await page.wait_for_timeout(1000)
        await page.screenshot(path="screenshot_routines.png", full_page=False)
        print("Captured screenshot_routines.png")
        
        # 3. IAQ & DIY Box Lab
        await page.click("button:has-text('IAQ & DIY Box Lab')")
        await page.wait_for_timeout(1000)
        await page.screenshot(path="screenshot_iaq_lab.png", full_page=False)
        print("Captured screenshot_iaq_lab.png")
        
        # 4. Vision Auditor
        await page.click("button:has-text('Vision Auditor')")
        await page.wait_for_timeout(1000)
        await page.screenshot(path="screenshot_vision.png", full_page=False)
        print("Captured screenshot_vision.png")
        
        # 5. Impact Engine
        await page.click("button:has-text('Impact Engine')")
        await page.wait_for_timeout(1000)
        await page.screenshot(path="screenshot_impact.png", full_page=False)
        print("Captured screenshot_impact.png")
        
        await browser.close()
        print("All screenshots successfully captured!")

asyncio.run(capture())
