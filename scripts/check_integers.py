"""Offline C bank selection, draft restoration, derivation and interview checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
capture = os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page = browser.new_page(offline=True, viewport={'width':w,'height':1050},has_touch=w<500)
        page.set_default_timeout(5000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def tap(name):
            page.get_by_role('button',name=name,exact=True).click()
        picker=page.get_by_label('选题',exact=True)
        def count(n):
            expect(picker.locator('option')).to_have_count(n)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        count(320)
        tap('C 专项 250')
        count(250)
        tap('整型 10')
        count(10)
        level=page.get_by_label('难度',exact=True)
        level.select_option('进阶')
        count(6)
        level.select_option('入门')
        count(4)
        level.select_option('')
        expect(picker).to_have_value('c.int.compare')
        expect(page.locator('.quiz .walk')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.locator('.principle').first.click()
        page.locator('.cPage .go').click()
        page.reload()
        count(10)
        expect(page.locator('.choice').nth(1)).to_have_attribute('aria-pressed','true')
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        tap('推一步')
        expect(page.locator('.walk output')).to_contain_text('UINT_MAX')
        page.get_by_text('面试追问',exact=True).click()
        answer=page.get_by_text('先比较 USHRT_MAX',exact=False)
        expect(answer).to_be_hidden()
        page.get_by_text('查看参考思路',exact=True).click()
        expect(answer).to_be_visible()
        if capture and w in (390,1440):
            page.evaluate('window.scrollTo(0,0)')
            page.wait_for_timeout(350)
            page.set_viewport_size({'width':w,'height':1500 if w<500 else 1370})
            page.screenshot(path=Path(capture)/f'EL022-{w}.png')
        tap('看结论')
        expect(page.locator('.walk output')).to_contain_text('→ 0')
        tap('全部 320')
        count(320)
        tap('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors,errors
        page.close()
    browser.close()
    print('C scope, filters, drafts, walkthrough, hidden answers and scoring passed')
