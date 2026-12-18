"""Check the EL-023 expression trace, optional comparison and offline history."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
capture = os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for width in (390,1440,360,430):
        page=browser.new_page(viewport={'width':width,'height':1050},offline=True,has_touch=width<500)
        errors=[]
        page.set_default_timeout(6000)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def tap(name):
            page.get_by_role('button',name=name,exact=True).click()
        tap('表达式 10')
        picker=page.get_by_label('选题',exact=True)
        expect(picker.locator('option')).to_have_count(10)
        expect(picker).to_have_value('c.expr.or')
        expect(page.locator('.circuit')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(picker.locator('option')).to_have_count(10)
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        tap('再看')
        expect(page.locator('.walk output').first).to_have_text('跳过 ++reads')
        values=page.locator('.circuit .values')
        expect(values).to_contain_text('跳过右侧reads = 0ok = 1')
        tap('按位或 |')
        expect(values).to_contain_text('执行右侧reads = 1ok = 3')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('.scopeTabs button,.circuit button').evaluate_all(
            'xs=>xs.every(b=>b.offsetHeight>=44 && b.offsetWidth>=44 && b.scrollWidth<=b.clientWidth)')
        if capture and width in (390,1440):
            page.set_viewport_size({'width':width,'height':1510 if width<500 else 1410})
            page.evaluate('scrollTo(0,0)')
            page.wait_for_timeout(350)
            page.screenshot(path=Path(capture)/f'EL023-{width}.png')
            if width==390:
                page.locator('.circuit').screenshot(path=Path(capture)/'EL023-compare.png')
        tap('cached = 0')
        expect(values).to_contain_text('执行右侧reads = 1ok = 1')
        tap('逻辑或 ||')
        expect(values).to_contain_text('执行右侧reads = 1ok = 1')
        page.get_by_text('面试追问',exact=True).click()
        answer=page.get_by_text('按位或要计算两侧',exact=False)
        expect(answer).to_be_hidden()
        page.get_by_text('查看参考思路',exact=True).click()
        expect(answer).to_be_visible()
        picker.select_option('c.expr.conflict')
        page.locator('.choice').nth(2).click()
        page.locator('.answers .go').click()
        tap('看结论')
        expect(page.locator('.walk output')).to_have_text('停止推导')
        tap('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 2')
        assert not errors,errors
        page.close()
    browser.close()
    print('expression comparison, sequencing, history, layouts and oral prompts passed')
