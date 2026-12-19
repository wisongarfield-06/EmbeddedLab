"""Run the offline single file in persistent, isolated Chromium profiles."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import expect, sync_playwright

current = Path(__file__).resolve().parents[1]/'dist/EmbeddedLab.html'
previous = Path(os.getenv('PREVIOUS_HTML', str(current))).resolve()
capture = os.getenv('CAPTURE_DIR')
sizes = [(360,740),(390,844),(430,932),(844,390),(1440,1100)]

with TemporaryDirectory() as temp, sync_playwright() as p:
    root = Path(temp)
    errors = []
    def launch(name, file=current):
        ctx = p.chromium.launch_persistent_context(str(root/name),
            executable_path=os.getenv('CHROME_PATH'), is_mobile=True, has_touch=True,
            offline=True, accept_downloads=True, viewport={'width':390,'height':844})
        page = ctx.new_page()
        ctx.set_offline(True)
        ctx.route("http://**/*",lambda r:r.abort())
        ctx.route("https://**/*",lambda r:r.abort())
        page.set_default_timeout(5000)
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('request',lambda r: errors.append(r.url) if r.url.startswith('http') else None)
        page.goto(file.as_uri())
        expect(page.locator('.choice').first).to_be_visible()
        assert page.evaluate('navigator.maxTouchPoints>0')
        return page

    def tap(name):
        page.get_by_role('button',name=name,exact=True).tap()

    def bounds():
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.evaluate("""()=>Array.from(document.querySelectorAll('button,summary,select,a'))
          .filter(b=>b.getClientRects().length).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)""")

    def backup():
        tap('统计')
        page.locator('.backupLink').tap()
        expect(page.locator('.transfer button').first).to_be_enabled()

    path=root/'progress.json'
    page=launch('original',previous)
    tap('收藏本题')
    page.locator('.choice').first.tap()
    tap('提交答案 →')
    expect(page.locator('.save-state')).to_have_text('作答已保存')
    backup()
    with page.expect_download() as download:
        tap('导出备份')
    download.value.save_as(path)
    page.context.close()

    page=launch('target')
    for w,h in sizes:
        page.set_viewport_size({'width':w,'height':h})
        bounds()
        go=page.locator('.go')
        before=go.bounding_box()
        initial_y=go.evaluate('b=>b.getBoundingClientRect().top+scrollY')
        if w in (360,390,430):
            assert before['y']+before['height']<=h,(w,before)
        page.locator('.choice').nth(1).tap()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        assert abs(go.evaluate('b=>b.getBoundingClientRect().top+scrollY')-initial_y)<1,(w,before,go.bounding_box())
        if capture and w in (360,390,1440):
            page.mouse.move(0,0)
            page.wait_for_timeout(350)  # Let Chromium finish its tap highlight before capture.
            page.screenshot(path=Path(capture)/f'EL011-{w}.png')
        tap('重新练习')
        expect(page.locator('.save-state')).to_have_text('')
        page.evaluate('scrollTo(0,0)')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('.choice').nth(1).tap()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    page.context.close()
    page=launch('target')
    expect(page.locator('.choice').nth(1)).to_have_attribute('aria-pressed','true')
    tap('提交答案 →')
    expect(page.locator('.save-state')).to_have_text('作答已保存')
    page.context.close()
    page=launch('target')
    expect(page.locator('#feedback')).to_contain_text('答对')
    page.get_by_text('依据与前置知识',exact=True).tap()
    bounds()
    tap('学习路线')
    page.locator('.item').last.tap()
    bounds()
    tap('实验室')
    page.locator('[aria-label="bit 2"]').tap()
    expect(page.locator('output')).to_contain_text('= 0x12')
    tap('统计')
    expect(page.locator('.totals dd')).to_have_text(['1 次','1 次','1 / 180'])
    page.context.close()
    print('offline touch, layout and cold restarts passed')

    page=launch('migration')
    backup()
    with page.expect_file_chooser() as chooser:
        tap('导入备份')
    chooser.value.set_files(path)
    expect(page.locator('.preview dd')).to_have_text(['1','0','0','1','0'])
    tap('确认恢复')
    expect(page.locator('.totals dd')).to_have_text(['1 次','0 次','1 / 180'])
    page.context.close()
    page=launch('migration')
    tap('复习')
    expect(page.locator('.reviewTabs')).to_contain_text('收藏 1')
    expect(page.locator('.reviewTabs')).to_contain_text('错题本 1')
    bounds()
    page.context.close()
    assert not errors,errors
    print('offline download, file chooser and isolated restore after restart passed')
