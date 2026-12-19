"""Test the struct layout and independent predictions offline."""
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
        press('对齐 10')
        demo=page.locator('.structLab')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        def button(name):
            return demo.get_by_role('button',name=name,exact=True)
        for name,items in [('A 原顺序','tag 间隙 间隙 间隙 id id id id len len 尾补 尾补'),
                           ('B 大到小','id id id id len len tag 尾补'),
                           ('C 小到大','tag 间隙 len len id id id id')]:
            button(name).click()
            cells=items.split()
            for n in [7,8,12]:
                expect(demo.locator('.byteMap')).to_have_count(0)
                button(f'{n} 字节').press('Enter')
                expect(demo.locator('.byteMap span')).to_have_text([f'{i}{v}' for i,v in enumerate(cells)])
                expect(demo).to_contain_text('预测正确' if n==len(cells) else '再看布局')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert demo.locator('button,.byteMap span').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.scrollWidth<=b.clientWidth && (b.tagName!="BUTTON" || b.offsetHeight>=44))')
                if n==len(cells) and dest and w in (390,1440):
                    page.set_viewport_size(dict(width=w,height=2350 if w==390 else 3430))
                    page.evaluate('scrollTo(0,0)')
                    page.wait_for_timeout(260)
                    if name.startswith('A'):
                        page.screenshot(path=Path(dest)/f'EL027-01-{w}.png')
                    if w==390:
                        demo.screenshot(path=Path(dest)/f'EL027-01-{name[0]}.png')
                if n!=12:
                    button('重新预测').click()
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('3 layouts x 3 predictions, offsets, reset and history passed at four widths')
