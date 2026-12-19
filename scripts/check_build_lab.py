"""Test the build stages and independent predictions offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=940),has_touch=w<500)
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def press(name):
            page.get_by_role('button',name=name,exact=True).click()
        press('构建 10')
        demo=page.locator('.buildLab')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        def button(name):
            return demo.get_by_role('button',name=name,exact=True)
        for filename,snippet in [('pin.h','int read_pin(void);'),('main.c','return read_pin() != 7;'),('pin.c','#if MODE == 1')]:
            button(filename).click()
            expect(demo.locator('.sourcePanel pre')).to_contain_text(snippet)
        outcomes=['链接失败','构建成功','编译失败','预处理失败']
        for mode,answer in enumerate(outcomes):
            button(str(mode)).click()
            expect(demo.locator('samp')).to_have_text(f'gcc -DMODE={mode} -c pin.c')
            expect(demo.locator('.buildTrace')).to_have_count(0)
            button(outcomes[(mode+1)%4]).click()
            expect(demo).to_contain_text('再看流程 · '+answer)
            button('重新预测').click()
            button(answer).press('Enter')
            expect(demo).to_contain_text('预测正确 · '+answer)
            trace=demo.locator('.buildTrace pre')
            expect(trace.nth(0)).to_contain_text(['pin.c\nint read_pin(void);','return 7;','int read_pin(int n)','#error bad_mode'][mode])
            expect(trace.nth(1)).to_contain_text(['无 read_pin','T read_pin','未生成','未生成'][mode])
            expect(trace.nth(2)).to_contain_text(['undefined reference','返回 0','未执行','未执行'][mode])
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.scrollWidth<=b.clientWidth && b.offsetHeight>=44)')
            if dest and w in (390,1440) and mode in (0,1):
                page.set_viewport_size(dict(width=w,height=2900 if w==390 else 3650))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(260)
                if mode==0:
                    page.screenshot(path=Path(dest)/f'EL027-03-{w}.png')
                if w==390:
                    name='link' if mode==0 else 'success'
                    demo.screenshot(path=Path(dest)/f'EL027-03-{name}.png')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Four modes, file views, diagnostics, predictions and history passed at four widths')
