"""Check all three callback paths, keyboard controls and offline scoring."""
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
        press('回调 10')
        demo=page.locator('.callbackTrace')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for mode,call,result in [('偏移 +2','bias(6)',8),('放大 ×2','twice(6)',12),('未注册','跳过调用',6)]:
            press(mode)
            expect(demo).to_contain_text('等待触发')
            demo.get_by_role('button',name='触发采样').press('Enter')
            expect(demo).to_contain_text(call)
            expect(demo).to_contain_text('尚未返回')
            press('查看返回值')
            expect(demo).to_contain_text('返回 '+str(result))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and w in (390,1440) and result!=8:
                page.set_viewport_size(dict(width=w,height=2100 if w==390 else 2730))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(350)
                if result==12:
                    page.screenshot(path=Path(dest)/f'EL024-03-{w}.png')
                if w==390:
                    demo.screenshot(path=Path(dest)/('EL024-03-empty.png' if result==6 else 'EL024-03-call.png'))
            press('复位演示')
            expect(demo).to_contain_text('等待触发')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('All three dispatch paths passed at four widths')
