"""Check object lifetimes, reuse and snapshots in offline practice."""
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
        press('生存期 10')
        demo=page.locator('.objectLife')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for mode,key,expected in [('借地址','expired','已拦截失效访问'),('复用区','reuse','读取结果 · 9'),('存副本','copy','读取结果 · 3')]:
            press(mode)
            expect(demo).to_contain_text('未保存')
            demo.get_by_role('button',name='保存数值' if key=='copy' else '保存地址').press('Enter')
            expect(demo).to_contain_text('saved = 3' if key=='copy' else 'p → x')
            press('离开内层块' if key=='expired' else '写入新值')
            expect(demo.locator('.arrayFacts b').first).to_have_text('已失效' if key=='expired' else 'x = 9')
            press('检查读取')
            expect(demo).to_contain_text(expected)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and w in (390,1440):
                page.set_viewport_size(dict(width=w,height=2250 if w==390 else 3050))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(350)
                if key=='expired':
                    page.screenshot(path=Path(dest)/f'EL025-03-{w}.png')
                if w==390:
                    demo.screenshot(path=Path(dest)/f'EL025-03-{key}.png')
            press('复位')
            expect(demo).to_contain_text('未保存')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('All three lifetime paths passed at four widths')
