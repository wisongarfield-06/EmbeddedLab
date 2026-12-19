"""Test the qualifier matrix and independent predictions offline."""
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
        press('限定符 10')
        demo=page.locator('.qualifiers')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for mode,answers in [('目标只读','101'),('指针固定','011'),('两者限定','001'),('只读状态','101')]:
            press(mode)
            for i,op in enumerate(['p = &y','*p = 7','v = *p']):
                press(op)
                yes=answers[i]=='1'
                expect(demo).to_contain_text('这条操作符合')
                demo.get_by_role('button',name='允许' if yes else '不允许',exact=True).press('Enter')
                expect(demo).to_contain_text('判断正确 · '+('允许' if yes else '不允许'))
                expect(demo.locator('.arrayFacts b')).to_have_text([
                  'p → y' if yes and i==0 else 'p → x','x = 7 · y = 9' if yes and i==1 else 'x = 3 · y = 9'])
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
                if dest and w in (390,1440) and (mode,i) in [('目标只读',1),('指针固定',1),('只读状态',2)]:
                    page.set_viewport_size(dict(width=w,height=2260 if w==390 else 3180))
                    page.evaluate('scrollTo(0,0)')
                    page.wait_for_timeout(280)
                    if mode=='目标只读':
                        page.screenshot(path=Path(dest)/f'EL026-01-{w}.png')
                    if w==390:
                        name={'目标只读':'const','指针固定':'fixed','只读状态':'status'}[mode]
                        demo.screenshot(path=Path(dest)/f'EL026-01-{name}.png')
                press('重新判断')
                press('不允许' if yes else '允许')
                expect(demo).to_contain_text('再看声明')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('All 12 cases and both predictions passed at four widths')
