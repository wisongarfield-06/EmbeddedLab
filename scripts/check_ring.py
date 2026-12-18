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
    tap('环形缓冲区 →')
    def step():
        tap('下一步')
    def state(r,w,data):
        expect(page.locator('.orbitBoard .row b')).to_have_text([f'读 R · {r}',f'写 W · {w}'])
        expect(page.locator('.fifo output')).to_have_text(' '.join(data) or '暂无数据')
        expect(page.locator('.slot.filled')).to_have_count(len(data))
    state(0,0,'')
    tap('播放')
    state(0,1,'A')
    tap('暂停')
    for _ in range(7): step()
    state(0,7,'ABCDEFG')
    expect(page.locator('.listing [aria-current]')).to_contain_text('reject')
    for _ in range(3): step()
    state(2,0,'CDEFGI')
    expect(page.locator('.ringNote')).to_contain_text('回绕')
    for w,h in [(360,740),(390,1030),(430,932),(844,390),(851,900),(1440,1120)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button,select")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL015-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    for _ in range(9): step()
    state(1,1,'')
    expect(page.locator('.ringNote')).to_contain_text('拒绝读取')
    tap('上一步')
    expect(page.locator('.ringNote')).to_contain_text('读出 J')
    tap('复位')
    tap('读出')
    state(0,0,'')
    page.get_by_label('写入字节').select_option('Z')
    tap('写入 Z')
    tap('写入 A')
    state(0,2,'ZA')
    tap('读出')
    state(1,2,'A')
    tap('重演')
    tap('暂停')
    state(0,0,'')
    page.locator('.ringLab .topics button').first.tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入环形缓冲区 →')
    page.reload()
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('ring FIFO, overflow, wrap, playback, manual, drafts and no scoring passed')
