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
    tap('中断实验 →')
    def state(title,current,line):
        expect(page.locator('.irqNote h2')).to_have_text(title)
        expect(page.locator('.irqStatus b')).to_have_text('当前 · '+current)
        expect(page.locator('.listing [aria-current]')).to_contain_text(line)
    state('主程序运行','主程序','main')
    tap('播放')
    state('A 发出请求','主程序','request(A)')
    tap('暂停')
    for _ in range(3):tap('下一步')
    state('B 抢占 A','B','run(B)')
    expect(page.locator('.irqStatus span')).to_have_text(['A 暂停','B 执行'])
    for w,h in [(360,740),(390,1020),(430,932),(844,390),(851,900),(1440,1100)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(400)
            page.screenshot(path=Path(capture)/f'EL016-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('下一步')
    state('恢复 A','A','resume(A)')
    tap('上一步')
    for n in (2,3):
        tap(f'B = {n}')
        state('B 等待 A','A','continue(A)')
        tap('下一步')
        state('A 结束，进入 B','B','finish(A)')
        tap('上一步')
    tap('下一步')
    tap('下一步')
    state('返回主程序','主程序','return')
    tap('重播')
    tap('暂停')
    tap('复位')
    expect(page.get_by_role('button',name='B = 1')).to_have_attribute('aria-pressed','true')
    page.locator('.irq .topics button').nth(2).tap()
    page.locator('.choice').first.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入中断实验 →')
    page.reload()
    expect(page.get_by_role('button',name='B = 2')).to_have_attribute('aria-pressed','true')
    tap('回到对应练习 →')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('历史 0')
    assert not errors,errors
    browser.close()
    print('IRQ priority, playback, return, drafts and no scoring passed')
