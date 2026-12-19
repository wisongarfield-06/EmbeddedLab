"""Check terminated and unterminated UART samples offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=940),has_touch=w<500)
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def press(name):
            page.get_by_role('button',name=name,exact=True).click()
        press('边界 10')
        demo=page.locator('.stringBounds')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for cap in (4,5,6):
            press(f'{cap} B')
            cells=demo.locator('.byteGrid samp')
            expect(cells).to_have_text(list('UART')+['#']*(cap-4))
            demo.get_by_role('button',name='扫描').press('Enter')
            expect(demo).to_contain_text('已拦截越界读取')
            press('补零')
            if cap==4:
                expect(demo).to_contain_text('已拦截越界写入')
                expect(cells).to_have_text(list('UART'))
            else:
                expect(cells).to_have_text(list('UART')+['\\0']+['#']*(cap-5))
                press('扫描')
                expect(demo).to_contain_text('strlen = 4')
                expect(demo.locator('.arrayFacts b').last).to_have_text(f'{cap-5} B')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and w in (390,1440) and cap!=5:
                page.set_viewport_size(dict(width=w,height=2050 if w==390 else 2850))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(350)
                if cap==6:
                    page.screenshot(path=Path(dest)/f'EL025-01-{w}.png')
                if w==390:
                    demo.screenshot(path=Path(dest)/('EL025-01-limit.png' if cap==4 else 'EL025-01-safe.png'))
            press('复位')
            expect(demo).to_contain_text('尚无终止符')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Boundary checks passed at four widths')
