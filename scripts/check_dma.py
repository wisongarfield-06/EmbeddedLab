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
    tap('实验室')
    tap('DMA 实验 →')
    dest=page.locator('.dmaCells').last.locator('b')
    width=page.get_by_label('传输宽度')
    expect(dest).to_have_text(['–']*4)
    tap('播放')
    expect(page.locator('.irqNote h2')).to_contain_text('第 1 项')
    tap('暂停')
    tap('下一步')
    expect(page.locator('.irqNote h2')).to_contain_text('半传输')
    expect(page.locator('.listing [aria-current]')).to_contain_text('HT')
    expect(dest).to_have_text(['12','34','–','–'])
    for w,h in [(360,740),(390,1040),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button,select")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL021-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('下一步')
    tap('下一步')
    expect(dest).to_have_text(['12','34','56','78'])
    expect(page.locator('.listing [aria-current]')).to_contain_text('TC')
    for value,offset in [('1','03'),('2','06'),('4','0C')]:
        width.select_option(value)
        expect(page.locator('.dispatch')).to_contain_text('本次偏移 +0x'+offset)
    tap('固定源')
    expect(dest).to_have_text(['12']*4)
    tap('固定目标')
    expect(dest).to_have_text(['78','–','–','–'])
    tap('CPU')
    expect(page.locator('.listing')).not_to_contain_text('TC')
    tap('上一步')
    expect(dest).to_have_text(['56','–','–','–'])
    tap('复位')
    expect(dest).to_have_text(['–']*4)
    page.locator('.dmaLab .topics button').nth(2).tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入 DMA 实验 →')
    page.reload()
    expect(width).to_have_value('1')
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('DMA widths, offsets, CPU, HT/TC, layouts, drafts and no scoring passed')
