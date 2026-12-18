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
    tap('任务调度 →')
    def state(cpu,a,b,idle='就绪'):
        expect(page.locator('.cpuStrip [aria-current] b')).to_have_text(cpu)
        expect(page.locator('.taskRow span')).to_have_text([a,b,idle])
    state('A','运行','阻塞')
    tap('播放')
    expect(page.locator('.irqNote h2')).to_have_text('等待采样通知')
    tap('暂停')
    tap('下一步')
    state('B','就绪','运行')
    expect(page.locator('.listing [aria-current]')).to_contain_text('notify(B)')
    tap('B = 1')
    state('A','运行','就绪')
    tap('B = 2')
    state('A','运行','就绪')
    tap('下一步')
    state('B','就绪','运行')
    toggle=page.get_by_role('switch')
    toggle.tap()
    state('A','运行','就绪')
    toggle.tap()
    state('B','就绪','运行')
    for w,h in [(360,740),(390,1030),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL017-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('下一步')
    state('A','运行','阻塞')
    tap('下一步')
    state('Idle','阻塞','阻塞','运行')
    tap('下一步')
    state('A','运行','阻塞')
    tap('上一步')
    state('Idle','阻塞','阻塞','运行')
    tap('复位')
    expect(page.get_by_role('button',name='B = 3')).to_have_attribute('aria-pressed','true')
    page.locator('.scheduler .topics button').nth(6).tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入任务调度 →')
    page.reload()
    expect(toggle).to_have_attribute('aria-checked','false')
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('scheduling, time slicing, idle, draft, layouts and no scoring passed')
