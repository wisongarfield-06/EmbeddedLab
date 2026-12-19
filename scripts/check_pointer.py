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
    tap('指针实验 →')
    state(1,6,'—')
    tap('下一步')
    state(2,9,6)
    expect(page.locator('.listing [aria-current]')).to_contain_text('*p++')
    for w,h in [(360,740),(390,844),(430,932),(844,390),(1440,1050)]:
        page.set_viewport_size({'width':w,'height':h})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.wait_for_timeout(350)
            page.screenshot(path=Path(capture)/f'EL012-{w}.png')
    page.set_viewport_size({'width':390,'height':844})
    tap('修改元素')
    tap('下一步')
    state(1,7,6)
    tap('上一步')
    state(1,6,'—')
    tap('移动指针')
    tap('起点 3')
    tap('下一步')
    state(4,'不可读',12)
    tap('下一步')
    state(4,'不可读',12)
    tap('复位')
    state(1,6,'—')
    tap('尾后边界')
    tap('播放')
    state(4,'不可读','—')
    tap('暂停')
    page.wait_for_timeout(1900)
    state(4,'不可读','—')
    tap('下一步')
    state(4,'不可读',3)
    tap('下一步')
    tap('下一步')
    state(3,12,12)
    tap('统计')
    expect(page.locator('.totals dd')).to_have_text(['0 次','0 次','0 / 290'])
    tap('随手练')
    page.get_by_label('选题',exact=True).select_option('c.ptr.value')
    page.locator('.choice').last.tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    tap('进入指针实验 →')
    page.wait_for_url('**#/pointer/c.ptr.value')
    page.reload()
    tap('下一步')
    state(1,7,6)
    tap('返回原题 →')
    expect(page.locator('.choice').last).to_have_attribute('aria-pressed','true')
    tap('提交答案 →')
    expect(page.locator('#feedback')).to_contain_text('答对')
    assert not errors,errors
    print('pointer playback, actions, bounds, lesson state and no scoring passed')
    browser.close()
