"""Test the register masks and independent predictions offline."""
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
        press('掩码 10')
        demo=page.locator('.regLab')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        for mode,cases in [('字段替换',[('2','0xAA'),('0','0xA2'),('7','0xBE'),('9',None)]),
                           ('写一清零',[('0x02','0x20'),('0x20','0x02'),('0x22','0x00'),('0x00','0x22')])]:
            press(mode)
            for value,answer in cases:
                demo.locator('.segments').nth(1).get_by_role('button',name=value,exact=True).click()
                expect(demo.locator('.regRow').last.locator('strong')).to_have_text('?' if answer else '0xB6')
                if answer:
                    options=demo.locator('.segments').last
                    options.get_by_role('button',name=answer,exact=True).press('Enter')
                    expect(demo).to_contain_text('判断正确')
                    expect(demo.locator('.regRow').last.locator('strong')).to_have_text(answer)
                else:
                    expect(demo).to_contain_text('拒绝写入')
                    expect(demo.locator('.segments')).to_have_count(2)
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
                if dest and w in (390,1440) and value in ('2','0x02','9'):
                    page.set_viewport_size(dict(width=w,height=2220 if w==390 else 3210))
                    page.evaluate('scrollTo(0,0)')
                    page.wait_for_timeout(260)
                    if value=='2':
                        page.screenshot(path=Path(dest)/f'EL026-02-{w}.png')
                    if w==390:
                        name={'2':'field','0x02':'flags','9':'limit'}[value]
                        demo.screenshot(path=Path(dest)/f'EL026-02-{name}.png')
                if answer:
                    press('重新预测')
                    options.get_by_role('button').filter(has_not_text=answer).first.click()
                    expect(demo).to_contain_text('再看一遍')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Register predictions and boundaries passed at four widths')
