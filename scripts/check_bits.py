import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

file=Path(__file__).resolve().parents[1]/'dist/EmbeddedLab.html'
capture=os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,offline=True)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_default_timeout(4500)
    page.goto(file.as_uri())
    def tap(name):
        page.get_by_role('button',name=name,exact=True).tap()
    def state(position,value,x):
        expect(page.locator('.vars b')).to_have_text(list(map(str,[position,value,x])))
        expect(page.locator('.cells .here')).to_have_count(1)
    tap('实验室')
    tap('检测')
    tap('bit 1')
    output=page.locator('.bitBoard output')
    expect(output).to_have_text('0x12 & 0x06 = 0x02')
    expect(page.locator('.hits b')).to_have_text(['任一命中 · 是','全部命中 · 否'])
    for w,h in [(360,740),(390,1050),(430,932),(844,390),(851,900),(1440,1050)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL014-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    for mode,value in [('清零','10'),('翻转','14'),('提取','02'),('置位','16')]:
        tap(mode)
        assert output.inner_text().endswith('= 0x'+value)
    tap('原值 X · 0x12')
    tap('bit 7')
    expect(output).to_have_text('0x92 | 0x06 = 0x96')
    tap('复位')
    expect(output).to_have_text('0x12 | 0x04 = 0x16')
    tap('演示')
    expect(page.locator('.calculation')).to_contain_text('bit 6')
    tap('暂停')
    tap('下一位')
    expect(page.locator('.calculation')).to_contain_text('bit 5')
    tap('检测')
    tap('bit 2')
    expect(page.locator('.hits b')).to_have_text(['任一命中 · 否','全部命中 · 是'])
    tap('回到练习 →')
    page.locator('[aria-label="选题"]').select_option('c.bits.clear')
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入位实验 →')
    expect(output).to_have_text('0xB6 & ~0x04 = 0xB2')
    page.reload()
    expect(output).to_have_text('0xB6 & ~0x04 = 0xB2')
    tap('回到练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('bit lab passed')
