import os
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1] / 'prototype'
capture = os.getenv('CAPTURE')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH') or shutil.which('chromium'))
    for w,h in [(360,800),(390,844),(430,900),(1440,960)]:
        page = browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
        errors = []
        page.on('pageerror',lambda err: errors.append(str(err)))
        page.set_default_timeout(2000)

        def check(name):
            assert not errors, errors
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,name)
            assert page.evaluate("""[...document.querySelectorAll('button')].every(
                b=>b.hidden || (b.offsetWidth>=44 && b.offsetHeight>=44))"""),(w,name)
            if capture:
                page.screenshot(path=f'/tmp/{name}{w}.png',full_page=True)

        page.goto((root/'index.html').as_uri())
        choices = page.locator('.choice')
        assert choices.count()==3
        check('B')
        assert page.get_attribute('body','data-theme')=='3'
        choices.first.click()
        for theme in '4123':
            page.locator('#theme').click()
            assert page.get_attribute('body','data-theme')==theme
            assert choices.first.get_attribute('aria-pressed')=='true'
        page.reload()
        page.locator('#submit').click()
        assert '请先' in page.inner_text('#feedback')
        assert not page.is_visible('#verify')
        for i in [0,2,1]:
            choices.nth((i+1)%3).click()
            choices.nth(i).click()
            assert '0x16' not in page.inner_text('#feedback')
            page.locator('#submit').press('Enter')
            assert ('答对' in page.inner_text('#feedback'))==(i==1)
            assert '0x16' in page.inner_text('#feedback')
            assert page.locator('.choice:disabled').count()==3
            if i!=1:
                check('wrong')
                page.get_by_text('重新练习').click()
        page.locator('#verify').click()
        check('C')
        bit = page.get_by_label('bit 2',exact=True)
        if w<500:
            bit.tap()
        else:
            bit.press('Space')
        assert page.inner_text('output').endswith('0x12')
        page.get_by_text('复位',exact=True).click()
        assert page.inner_text('output').endswith('0x16')
        assert page.evaluate("""Array.from({length:256},(_,i)=>{
            mask=i;draw();return el('out').innerText.split(' = ')[1]})""")==[f'0x{i|18:02X}' for i in range(256)]
        page.get_by_text('回到练习').click()
        for i in range(3):
            page.locator('.item').nth(i).click()
            assert page.locator('h1').inner_text() in page.locator('.item').nth(i).inner_text()
        check('A')
        page.locator('.go').click()
        assert choices.count()==3
        page.goto((root/'original.html').as_uri())
        assert page.locator('h1').inner_text()=='从一个 bit 开始'
        if capture:
            page.screenshot(path=f'/tmp/old{w}.png',full_page=True)
        assert not errors,errors
        print(w,'pass')
        page.close()
    browser.close()
