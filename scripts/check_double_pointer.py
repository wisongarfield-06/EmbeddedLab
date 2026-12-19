"""Check pointer operations and keyboard controls without changing the score."""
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
        press('二级 10')
        demo=page.locator('.doublePointer')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for mode,target,local,x in [('传 p','p → x','q → y',3),('传 &p','p → y','pp → p',3),
                                    ('写整数','p → x','pp → p',7),('查空','p = NULL','pp → p',3)]:
            press(mode)
            expect(demo.locator('.arrayRead')).to_contain_text('执行前')
            demo.get_by_role('button',name='执行一步').press('Enter')
            expect(demo.locator('.arrayFacts b')).to_have_text([target,local])
            expect(demo.locator('.targets samp')).to_have_text([f'x = {x}','y = 9'])
            if mode=='查空':
                expect(demo).to_contain_text('不读 **pp')
                press('外层 pp 为空')
                press('执行一步')
                expect(demo).to_contain_text('跳过 *pp')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and w in (390,1440) and mode in ('传 &p','查空'):
                page.set_viewport_size(dict(width=w,height=2390 if w==390 else 2650))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(300)
                if mode=='传 &p':
                    page.screenshot(path=Path(dest)/f'EL024-02-{w}.png')
                if w==390:
                    demo.screenshot(path=Path(dest)/('EL024-02-null.png' if mode=='查空' else 'EL024-02-pointer.png'))
            press('复位演示')
            expect(demo.locator('.targets samp')).to_have_text(['x = 3','y = 9'])
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Pointer traces passed at all four widths')
