"""EL-024: verify both parameter models without adding attempts."""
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
        press('形参 10')
        picker=page.get_by_label('选题',exact=True)
        expect(picker).to_have_value('c.param.size')
        expect(picker.locator('option')).to_have_count(10)
        expect(page.locator('.arrayParams')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(picker.locator('option')).to_have_count(10)
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        cells=page.locator('.arrayParams .cells button')
        facts=page.locator('.arrayFacts b')
        result=page.locator('.arrayRead')
        for matrix in (False,True):
            press('二维数组' if matrix else '一维数组')
            count=2 if matrix else 4
            stride=12 if matrix else 4
            expect(cells).to_have_count(count+1)
            for pointer in (4,8):
                press(f'指针 {pointer} B')
                expect(facts).to_have_text([f'sizeof v = {count*stride} B',f'sizeof a = {pointer} B'])
                for i in range(count+1):
                    cells.nth(i).click()
                    expect(result).to_contain_text(f'偏移 {i*stride} B')
                    expect(result).to_contain_text(f'剩余 {count-i}')
                    if i==count:
                        expect(result).to_contain_text('不可解引用')
                    else:
                        expect(result).to_contain_text('当前行' if matrix else '当前值')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert page.locator('.arrayParams button,.arrayFacts samp,.arrayFacts b').evaluate_all(
                  'xs=>xs.every(x=>x.scrollWidth<=x.clientWidth && (x.tagName!=="BUTTON"||x.offsetWidth>=44 && x.offsetHeight>=44))')
            cells.nth(1).click()
            if dest and w in (390,1440):
                page.set_viewport_size(dict(width=w,height=2100 if w<500 else 2650))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(300)
                if not matrix:
                    page.screenshot(path=Path(dest)/f'EL024-01-{w}.png')
                if w==390:
                    page.locator('.arrayParams').screenshot(path=Path(dest)/('EL024-01-row.png' if matrix else 'EL024-01-array.png'))
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Array/row widths, tail boundary, reload, mobile, keyboard-sized controls and history passed')
