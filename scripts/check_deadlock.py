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
    tap('死锁实验 →')
    def state(x,y,status):
        expect(page.locator('.lockPair span')).to_have_text([x,y])
        expect(page.locator('.dispatch .row small').last).to_have_text(status)
    state('可用','可用','无等待')
    tap('播放')
    state('A 持有','可用','无等待')
    tap('暂停')
    tap('下一步')
    tap('下一步')
    state('A 持有','B 持有','单向等待')
    tap('下一步')
    state('A 持有','B 持有','死锁')
    expect(page.locator('.listing [aria-current]')).to_contain_text('A.take(Y)')
    expect(page.get_by_role('button',name='下一步')).to_be_disabled()
    for w,h in [(360,740),(390,1010),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL020-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('超时回退')
    state('A 持有','B 持有','循环等待 · 可超时')
    tap('下一步')
    state('A 持有','B 持有','单向等待')
    tap('下一步')
    state('A 持有','可用','无等待')
    for _ in range(7):tap('下一步')
    state('可用','可用','全部完成')
    tap('统一顺序')
    state('可用','可用','全部完成')
    tap('复位')
    for _ in range(3):tap('下一步')
    state('A 持有','A 持有','单向等待')
    tap('上一步')
    state('A 持有','可用','单向等待')
    page.locator('.deadlock .topics button').nth(7).tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入死锁实验 →')
    page.reload()
    expect(page.get_by_role('button',name='超时回退')).to_have_attribute('aria-pressed','true')
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('deadlock, order, timeout, cleanup, layouts, drafts and no scoring passed')
