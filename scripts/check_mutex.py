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
    tap('互斥锁 →')
    def state(cpu,owner,priority):
        expect(page.locator('.cpuStrip [aria-current] b')).to_have_text(cpu)
        expect(page.locator('.lockBar span').first).to_have_text(owner)
        expect(page.locator('.taskRow small').last).to_have_text(priority)
    state('L','L 持锁','1')
    tap('播放')
    state('H','L 持锁','1')
    tap('暂停')
    tap('下一步')
    state('L','L 持锁','1 → 3')
    tap('下一步')
    state('L','L 持锁','1 → 3')
    expect(page.locator('.listing [aria-current]')).to_contain_text('wake(M)')
    expect(page.locator('.taskRow span')).to_have_text(['等锁','就绪','运行'])
    for w,h in [(360,740),(390,1040),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL018-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('下一步')
    state('H','锁可用','1')
    tap('上一步')
    tap('无继承对照')
    state('M','L 持锁','1')
    expect(page.locator('.taskRow span')).to_have_text(['等锁','运行','就绪'])
    for cpu,owner in [('L','L 持锁'),('H','锁可用'),('H','H 持锁'),('L','锁可用')]:
        tap('下一步')
        state(cpu,owner,'1')
    tap('重播')
    tap('暂停')
    tap('复位')
    expect(page.get_by_role('button',name='优先级继承')).to_have_attribute('aria-pressed','true')
    page.locator('.mutex .topics button').nth(3).tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入互斥锁实验 →')
    page.reload()
    expect(page.get_by_role('button',name='无继承对照')).to_have_attribute('aria-pressed','true')
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('mutex, priority inheritance, release, layouts, drafts and no scoring passed')
