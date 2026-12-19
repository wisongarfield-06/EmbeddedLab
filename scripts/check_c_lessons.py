"""Exercise each C guide in the portable build, including saved rounds."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

root = Path(__file__).resolve().parents[1]
items = [q for q in json.loads((root/'content/c-foundations.json').read_text()) if q['group'] != '位运算']
capture = os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    page = browser.new_page(has_touch=True, viewport={'width':360,'height':820})
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto((root/'dist/EmbeddedLab.html').as_uri())
    page.locator('.cDirectory summary').first.click()
    page.locator('.cDirectory button').first.click()
    expect(page.locator('h1')).to_have_text('从下标找到采样值')
    page.locator('.cPage .go').click()
    for q in items:
        qid = q['id']
        picker = page.get_by_label('选题',exact=True)
        picker.select_option(qid)
        page.wait_for_url('**#/practice/'+qid)
        wrong = next(o['id'] for o in q['options'] if [o['id']]!=q['correctIds'])
        choice = page.locator('.choice').filter(has=page.locator('span',has_text=wrong))
        choice.click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.locator('.principle').filter(has_text='查看原理').click()
        page.wait_for_url('**#/learn/c/'+qid)
        page.reload()
        expect(page.locator('.cPage code')).to_have_text(q['expression'])
        links=page.locator('.cPage a')
        expect(links).to_have_count(len(q['sources']))
        for i,source in enumerate(q['sources']):
            expect(links.nth(i)).to_have_attribute('href',source['url'])
        for i in range(3):
            page.locator('.segments button').nth(i).press('Enter')
            expect(page.locator('.walk small')).to_have_text(f'第 {i+1} / 3 步')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if i==2 and qid=='c.move':
                for w in [390,430,851,1440,360]:
                    page.set_viewport_size({'width':w,'height':900})
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                    assert page.evaluate('Array.from(document.querySelectorAll("button,summary")).filter(b=>b.getClientRects().length).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)')
                    if capture and w in (390,1440):
                        page.screenshot(path=Path(capture)/f'EL008-{w}.png',full_page=True)
        page.locator('.cPage .go').click()
        expect(picker).to_have_value(qid)
        expect(choice).to_have_attribute('aria-pressed','true')
        page.locator('.answers .go').click()
        expect(page.locator('.save-state')).to_have_text('作答已保存')
        page.get_by_role('button',name='复习',exact=True).click()
        page.locator('article').filter(has=page.get_by_role('heading',name=q['prompt'],exact=True)).filter(has=page.get_by_text(q['expression'],exact=True)).locator('.principle').click()
        page.wait_for_url('**#/learn/c/'+qid)
        page.locator('.cPage .go').click()
        expect(picker).to_have_value(qid)
        expect(page.locator('.save-state')).to_have_text('作答已保存')
    page.get_by_role('button',name='复习',exact=True).click()
    expect(page.locator('.reviewTabs')).to_contain_text(f'历史 {len(items)}')
    assert not errors, errors
    print(len(items),'C guides passed, including wrong answers and draft restoration')
    browser.close()
