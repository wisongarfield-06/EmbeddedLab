"""Offline checks for EL-023 batch 2."""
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
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def press(name):
            page.get_by_role('button',name=name,exact=True).click()
        press('作用域 10')
        picker=page.get_by_label('选题',exact=True)
        expect(picker).to_have_value('c.scope.calls')
        expect(picker.locator('option')).to_have_count(10)
        expect(page.locator('.lifetime')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(picker.locator('option')).to_have_count(10)
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        chart=page.locator('.lifeChart')
        current=chart.locator('[aria-current=step]')
        expect(current).to_have_text(['–','1'])
        expect(chart).to_contain_text('返回 2')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('.scopeTabs button,.lifetime button').evaluate_all(
          'xs=>xs.every(x=>x.clientHeight>=44 && x.clientWidth>=44 && x.scrollWidth<=x.clientWidth)')
        if dest and w in (390,1440):
            page.set_viewport_size(dict(width=w,height=1700 if w<500 else 1550))
            page.evaluate('scrollTo(0,0)')
            page.wait_for_timeout(300)
            page.screenshot(path=Path(dest)/f'EL023-02-{w}.png')
            if w==390:
                page.locator('.lifetime').screenshot(path=Path(dest)/'EL023-02-life.png')
        press('复位')
        expect(page.get_by_role('button',name='上一步',exact=True)).to_be_disabled()
        for a,b in zip('–01–01–','0011122'):
            expect(current).to_have_text([a,b])
            if page.get_by_role('button',name='下一步',exact=True).is_enabled():
                press('下一步')
        expect(chart).to_contain_text('返回 3')
        press('对比 · 普通 b')
        expect(chart).to_contain_text('返回 2')
        expect(current).to_have_text(['–','–'])
        press('上一步')
        expect(current).to_have_text(['1','1'])
        press('原题 · static b')
        expect(current).to_have_text(['1','2'])
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Scope filtering, draft reload, 7 snapshots, mode switching, controls and scoring passed')
