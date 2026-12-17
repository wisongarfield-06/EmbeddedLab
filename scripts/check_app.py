"""Run after npm run build. CAPTURE_DIR is optional."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

dist = Path(__file__).resolve().parents[1] / 'dist'
capture = os.getenv('CAPTURE_DIR')
origin = 'http://localhost:4173/'
portable = (dist / 'EmbeddedLab.html').as_uri()


def serve(route):
    # Serve only the built assets in memory, without opening a listening socket.
    name = route.request.url[len(origin):].split('#')[0] or 'index.html'
    path = (dist / name).resolve()
    if dist in path.parents and path.is_file():
        route.fulfill(path=path)
    else:
        route.abort()


def check(page, width, name):
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, name)
    assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'), (width, name)
    if capture:
        page.screenshot(path=Path(capture) / f'{name}-{width}.png', full_page=True)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w,h in [(360,800),(390,844),(430,932),(1440,960)]:
        page = browser.new_page(viewport=dict(width=w,height=h),has_touch=w<500)
        errors = []
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('**/*',serve)
        page.goto(origin)
        page.set_default_timeout(3000)
        expect(page.locator('#theme')).to_contain_text('星环夜航')
        expect(page.locator('.art')).to_have_js_property('complete', True)
        assert page.locator('.art').evaluate('img=>img.naturalWidth>0')
        check(page,w,'practice')
        page.locator('.go').click()
        expect(page.locator('#feedback')).to_contain_text('请先')
        page.locator('.choice').first.click()
        page.locator('#theme').click()
        expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
        page.locator('.choice').nth(1).click()
        page.locator('.go').press('Enter')
        expect(page.locator('#feedback')).to_contain_text('答对')
        page.locator('.go').click()
        page.wait_for_url('**/#/lab')
        bit = page.get_by_label('bit 2',exact=True)
        if w<500:
            bit.tap()
        else:
            bit.press('Space')
        expect(page.locator('output')).to_have_text('0x12 | 0x00 = 0x12')
        page.get_by_text('复位',exact=True).click()
        expect(page.locator('output')).to_have_text('0x12 | 0x04 = 0x16')
        check(page,w,'lab')
        page.go_back()
        page.locator('.item').last.click()
        page.wait_for_url('**/#/learn/3')
        page.reload()
        expect(page.locator('h1')).to_have_text('用掩码置位')
        expect(page.locator('#theme')).to_contain_text('夏日浅湾')
        check(page,w,'learn')
        page.evaluate("location.hash='/unknown'")
        page.wait_for_url('**/#/practice')
        expect(page.locator('.choice')).to_have_count(3)
        assert not errors,errors
        page.close()
        print(w,'passed')

    for blocked in [False,True]:
        page=browser.new_page(viewport=dict(width=390,height=844))
        page.set_default_timeout(3000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        if blocked:
            page.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}})")
        page.goto(portable)
        expect(page.locator('#theme')).to_contain_text('星环夜航')
        if blocked:
            expect(page.locator('.notice')).to_be_visible()
            check(page,390,'fallback')
        page.locator('#theme').click()
        page.locator('nav button').last.click()
        expect(page.locator('output')).to_contain_text('0x16')
        if not blocked:
            page.reload()
            expect(page.locator('#theme')).to_contain_text('夏日浅湾')
        assert not errors, errors
        page.close()
        print('portable', 'blocked' if blocked else 'normal', 'passed')
    browser.close()
