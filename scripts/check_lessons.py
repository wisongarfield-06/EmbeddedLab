"""Offline round trips between practice, review and bit lessons."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

url = (Path(__file__).resolve().parents[1]/'dist/EmbeddedLab.html').as_uri()
capture = os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    page = browser.new_page(has_touch=True)
    page.set_default_timeout(4000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(url)
    for index, (qid, value) in enumerate([('c.bit.set.001','0x16'),('c.mask','0x0B'),
                                          ('c.toggle','0x04'),('c.flags','0x08'),
        ('c.bits.clear','0xB2'),('c.bits.multiSet','0x25'),('c.bits.idempotent','0x93'),
        ('c.bits.clearField','0xC5'),('c.bits.flip','0x2B'),('c.bits.diff','0x08'),
        ('c.bits.high','0xA0'),('c.bits.any','0x02'),('c.bits.all','0x42'),('c.bits.zero','0x00')]):
        page.locator('select[aria-label="选题"]').select_option(qid)
        choice = page.locator('.choice').first
        choice.click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.locator('.principle').click()
        page.wait_for_url('**#/learn/bits/'+qid)
        page.reload()
        expect(page.locator('.binary strong').last).to_have_text(value)
        if index == 0:
            for width in [360,390,430,851,1440]:
                page.set_viewport_size({'width':width,'height':900})
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)')
                if capture and width in [390,1440]:
                    page.screenshot(path=Path(capture)/f'EL007-{width}.png',full_page=True)
        for i in range(8):
            page.locator('.positions button').nth(i).press('Enter')
            expect(page.locator('.calculation')).to_contain_text('bit '+str(7-i))
        page.locator('.bitPage .go').click()
        expect(page.locator('[aria-label="选题"]')).to_have_value(qid)
        expect(choice).to_have_attribute('aria-pressed','true')
        page.locator('.answers .go').click()
        expect(page.locator('.save-state')).to_have_text('作答已保存')
    page.get_by_role('button', name='复习', exact=True).click()
    card = page.locator('article').filter(has_text='unsigned flags')
    card.locator('.principle').click()
    expect(page.locator('h1')).to_have_text('判断标志位')
    page.locator('.bitPage .go').click()
    expect(page.locator('.save-state')).to_have_text('作答已保存')
    expect(page.locator('[aria-label="选题"]')).to_have_value('c.flags')
    page.get_by_role('button', name='复习', exact=True).click()
    expect(page.locator('.reviewTabs')).to_contain_text('历史 14')
    assert not errors, errors
    browser.close()
    print('14 lessons, drafts, reloads, bit selection, review and history passed')
