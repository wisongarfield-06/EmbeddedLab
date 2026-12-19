"""Test allocation paths, object lifetime, reset, keyboard and scoring."""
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
        press('分配 10')
        demo=page.locator('.allocation')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        cells=demo.locator('.byteGrid samp')
        for mode,owner,size in [('扩容成功','p → B',6),('扩容失败','p → A',4),('首次失败','p = NULL',0)]:
            press(mode)
            if size:
                expect(cells).to_have_text(list('UART'))
                demo.get_by_role('button',name='尝试扩容').press('Enter')
                expect(cells).to_have_text(list('UART')+['?']*(size-4))
                expect(demo).to_contain_text('待释放 1 块')
            else:
                expect(cells).to_have_count(0)
                expect(demo.locator('.go')).to_have_count(0)
            expect(demo).to_contain_text(owner)
            expect(demo).to_contain_text(f'可用容量 {size} B')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and w in (390,1440) and size:
                page.set_viewport_size(dict(width=w,height=2180 if w==390 else 2920))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(350)
                if size==6:
                    page.screenshot(path=Path(dest)/f'EL025-02-{w}.png')
                if w==390:
                    demo.screenshot(path=Path(dest)/('EL025-02-failure.png' if size==4 else 'EL025-02-success.png'))
            if size:
                press('释放内存')
                expect(cells).to_have_count(0)
                expect(demo).to_contain_text('已释放 '+('B' if size==6 else 'A'))
                press('检查旧别名释放')
                expect(demo).to_contain_text('拦截重复释放')
            expect(demo).to_contain_text('待释放 0 块')
            press('复位')
            expect(cells).to_have_count(4 if size else 0)
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Allocation checks passed at four widths')
