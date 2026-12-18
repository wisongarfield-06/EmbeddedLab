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
    tap('信号量 →')
    def state(gauge,received,taken,failed):
        expect(page.locator('.semGauge output')).to_have_text(gauge)
        expect(page.locator('.semTotals b')).to_have_text(list(map(str,[received,taken,failed])))
    state('0 / 3',0,0,0)
    tap('播放')
    expect(page.locator('.irqNote h2')).to_have_text('处理任务阻塞')
    tap('暂停')
    expect(page.get_by_role('button',name='获取 Take')).to_be_disabled()
    tap('下一步')
    state('1 / 3',1,0,0)
    expect(page.locator('.irqNote h2')).to_have_text('唤醒处理任务')
    for _ in range(5):tap('下一步')
    state('3 / 3',5,1,1)
    expect(page.locator('.listing [aria-current]')).to_contain_text('fail')
    for w,h in [(360,740),(390,1020),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL019-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('二值信号量')
    state('1 / 1',5,1,3)
    tap('上一步')
    state('1 / 1',4,1,2)
    tap('获取 Take')
    state('0 / 1',4,2,2)
    tap('获取 Take')
    tap('发送 Give')
    state('1 / 1',5,2,2)
    tap('继续 Take')
    state('0 / 1',5,3,2)
    tap('计数信号量')
    state('0 / 3',0,0,0)
    tap('发送 Give')
    tap('重播')
    tap('暂停')
    tap('复位')
    page.locator('.semaphore .topics button').first.tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入信号量实验 →')
    page.reload()
    state('0 / 1',0,0,0)
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('semaphore capacity, wakeup, manual, layouts, drafts and no scoring passed')
