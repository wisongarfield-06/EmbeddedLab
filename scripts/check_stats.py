"""Generate statistics via ordinary submissions, never by seeding the database."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

file = Path(__file__).resolve().parents[1]/'dist/EmbeddedLab.html'
capture = os.getenv('CAPTURE_DIR')
old = os.getenv('PREVIOUS_HTML')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    page = browser.new_page(viewport={'width':390,'height':844},has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror',lambda e:errors.append(str(e)))
    def click(label):
        page.get_by_role('button',name=label,exact=True).click()
    def submit(answer):
        page.locator('.choice').nth(ord(answer)-65).click()
        click('提交答案 →')
        expect(page.locator('.save-state')).to_have_text('作答已保存')
    def totals(rate,count,correct,covered):
        expect(page.locator('.ring b')).to_have_text(rate)
        expect(page.locator('.totals dd')).to_have_text([f'{count} 次',f'{correct} 次',f'{covered} / 200'])
    if old:
        page.route('**/*',lambda route:route.fulfill(path=old))
        page.goto('http://localhost:4173/')
        submit('A')
        page.unroute('**/*')
        page.route('**/*',lambda route:route.fulfill(path=file))
        page.reload()
        click('统计')
        totals('0%',1,0,1)
        print('previous version same-origin upgrade passed')
        page.close()
        page=browser.new_page(viewport={'width':390,'height':844},has_touch=True)
        page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(file.as_uri())
    click('收藏本题')
    page.locator('.choice').first.click()
    click('统计')
    totals('—',0,0,0)
    expect(page.locator('.topicScore')).to_have_count(22)
    click('开始练习 →')
    click('提交答案 →')
    click('统计')
    totals('0%',1,0,1)
    click('查看错题 →')
    click('重新练习')
    submit('B')
    click('统计')
    totals('50%',2,1,1)
    click('练一道新题 →')
    for qid,answer in [('c.mask','A'),('c.index','C'),('c.offset','A'),('c.nul','B'),
                       ('c.move','A'),('c.layout','A'),('c.static','B'),('c.const','A')]:
        page.get_by_label('选题',exact=True).select_option(qid)
        page.wait_for_url('**#/practice/'+qid)
        submit(answer)
    click('统计')
    page.wait_for_url('**#/stats')
    page.reload()
    totals('70%',10,7,9)
    expect(page.locator('.topicScore').last).to_contain_text('未练习')
    for w in (360,390,430,851,1440):
        page.set_viewport_size({'width':w,'height':900})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.screenshot(path=Path(capture)/f'EL009-{w}.png',full_page=True)
    click('作答历史 ›')
    expect(page.locator('article')).to_have_count(10)
    assert not errors,errors
    page.close()
    page=browser.new_page()
    page.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}})")
    page.goto(file.as_uri())
    page.locator('.choice').first.click()
    click('提交答案 →')
    click('统计')
    totals('0%',1,0,1)
    expect(page.locator('.stats .notice')).to_be_visible()
    browser.close()
    print('empty, favorite, draft, retry, coverage, history, layouts and memory passed')
