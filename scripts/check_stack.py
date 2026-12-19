"""Walk the offline call stack on a simulated touch screen."""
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
    page.set_default_timeout(5000)
    page.goto(file.as_uri())
    def tap(name):
        page.get_by_role('button',name=name,exact=True).tap()
    tap('实验室')
    tap('调用栈实验 →')
    frames=page.locator('.frame')
    line=page.locator('.listing [aria-current]')
    for _ in range(4):
        tap('下一步')
    expect(frames.locator('b')).to_have_text(['inc()','calc()','main()'])
    expect(line).to_contain_text('return v + 1')
    for w,h in [(360,740),(390,844),(430,932),(844,390),(1440,1050)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button,select")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.wait_for_timeout(350)
            page.screenshot(path=Path(capture)/f'EL013-{w}.png',full_page=True)
    page.set_viewport_size({'width':390,'height':844})
    tap('下一步')
    expect(frames.first).to_contain_text('y = 4')
    tap('上一步')
    expect(frames.first).to_contain_text('inc()')
    tap('递归求和')
    for _ in range(6):
        tap('下一步')
    expect(frames.locator('code')).to_have_text(['n = 1','n = 2','n = 3','a = 3'])
    tap('下一步')
    expect(frames.first).to_contain_text('rest = 1')
    for _ in range(4):
        tap('下一步')
    expect(frames.first).to_contain_text('out = 6')
    tap('下一步')
    expect(frames).to_have_count(0)
    tap('重播')
    expect(line).to_contain_text('out = sum')
    tap('暂停')
    page.wait_for_timeout(1900)
    expect(line).to_contain_text('out = sum')
    page.get_by_label('输入 a').select_option('1')
    expect(frames.first).to_contain_text('a = 1')
    tap('复位')
    expect(frames.first).to_contain_text('a = 3')
    tap('统计')
    expect(page.locator('.totals dd')).to_have_text(['0 次','0 次','0 / 300'])
    tap('随手练')
    page.get_by_label('选题',exact=True).select_option('c.call.recDepth')
    page.locator('.choice').nth(1).tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入调用栈实验 →')
    page.wait_for_url('**#/stack/c.call.recDepth')
    page.reload()
    expect(page.locator('.segments [aria-pressed=true]')).to_have_text('递归求和')
    tap('返回原题 →')
    expect(page.locator('.choice').nth(1)).to_have_attribute('aria-pressed','true')
    tap('提交答案 →')
    expect(page.locator('#feedback')).to_contain_text('答对')
    assert not errors,errors
    print('nested calls, recursion, playback, draft and no scoring passed')
    browser.close()
