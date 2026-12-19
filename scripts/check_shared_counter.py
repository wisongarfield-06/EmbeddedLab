"""Test the shared counter and independent predictions offline."""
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
        press('共享 10')
        demo=page.locator('.sharedLab')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        def button(name):
            return demo.get_by_role('button',name=name,exact=True)
        for mode in ('不保护','保护读写'):
            button(mode).click()
            for timing in ('读之前','读写之间','写之后'):
                button(timing).click()
                lost=mode=='不保护' and timing=='读写之间'
                delayed=mode=='保护读写' and timing=='读写之间'
                result='5' if lost else '6'
                expect(demo.locator('.timelineBox')).to_have_count(0)
                button('预测 '+result).press('Enter')
                expect(button('上一步')).to_be_disabled()
                for i in range(3 if delayed else 2):
                    button('推演下一步').click()
                expect(demo).to_contain_text('预测正确 · 最终为 '+result)
                rows=demo.locator('.timelineBox strong')
                values=['4','4','5','6'] if delayed else ['4','5','5'] if lost else ['5','5','6'] if timing=='读之前' else ['4','5','6']
                expect(rows).to_have_text(values)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
                if dest and w in (390,1440) and timing=='读写之间':
                    page.set_viewport_size(dict(width=w,height=2350 if w==390 else 3330))
                    page.evaluate('scrollTo(0,0)')
                    page.wait_for_timeout(260)
                    if lost:
                        page.screenshot(path=Path(dest)/f'EL026-03-{w}.png')
                    if w==390:
                        name='lost' if lost else 'protected'
                        demo.screenshot(path=Path(dest)/f'EL026-03-{name}.png')
                button('上一步').click()
                expect(rows).to_have_text(values[:-1])
                button('推演下一步').click()
                button('重新预测').click()
                button('预测 '+('6' if lost else '5')).click()
                for i in range(3 if delayed else 2):
                    button('推演下一步').click()
                expect(demo).to_contain_text('再看时序')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('6 schedules, both predictions, navigation and reset passed at four widths')
