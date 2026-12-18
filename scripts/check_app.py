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
    assert page.evaluate('Array.from(document.querySelectorAll("button")).filter(b=>b.getClientRects().length).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'), (width, name)
    if capture:
        page.screenshot(path=Path(capture) / f'{name}-{width}.png', full_page=True)


def attempts(page):
    return page.evaluate("""async () => new Promise((resolve,reject)=>{
      const open = indexedDB.open('embeddedlab-study')
      open.onerror = ()=>reject(open.error)
      open.onsuccess = ()=>{
        const db=open.result
        const req=db.transaction('attempts').objectStore('attempts').getAll()
        req.onsuccess=()=>{db.close();resolve(req.result)}
        req.onerror=()=>reject(req.error)
      }
    })""")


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
        assert attempts(page)==[]
        page.locator('.choice').first.click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
        assert attempts(page)==[]
        page.locator('.go').evaluate('(b)=>{b.click();b.click()}')
        expect(page.locator('.save-state')).to_have_text('作答已保存')
        assert len(attempts(page))==1
        page.reload()
        expect(page.locator('#feedback')).to_contain_text('bit 1')
        expect(page.locator('.choice:disabled')).to_have_count(3)
        assert page.locator('.binary strong').first.evaluate('el=>getComputedStyle(el).color')!='rgb(255, 255, 255)'
        check(page,w,'wrong')
        page.get_by_text('依据与前置知识').click()
        expect(page.locator('.analysis a')).to_have_attribute('href','https://www.open-std.org/jtc1/sc22/wg14/www/docs/n1570.pdf#page=113')
        page.get_by_text('重新练习').click()
        expect(page.locator('.row label')).to_contain_text('第 2 次')
        page.locator('.choice').first.click()
        page.locator('#theme').click()
        expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
        page.locator('.choice').nth(1).click()
        page.locator('.go').press('Enter')
        expect(page.locator('#feedback')).to_contain_text('答对')
        expect(page.locator('.save-state')).to_have_text('作答已保存')
        records=attempts(page)
        assert [(a['selectedIds'],a['correct']) for a in records]==[(['A'],False),(['B'],True)]
        assert records[0]['id']!=records[1]['id']
        check(page,w,'correct')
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
        page.locator('.choice').last.click()
        page.locator('.go').click()
        expect(page.locator('#feedback')).to_contain_text('右数第三格')
        if blocked:
            expect(page.locator('.save-state')).to_contain_text('无法保存')
        else:
            expect(page.locator('.save-state')).to_have_text('作答已保存')
            page.reload()
            expect(page.locator('#feedback')).to_contain_text('右数第三格')
        page.locator('nav button').last.click()
        expect(page.locator('output')).to_contain_text('0x16')
        if not blocked:
            page.reload()
            expect(page.locator('#theme')).to_contain_text('夏日浅湾')
        assert not errors, errors
        page.close()
        print('portable', 'blocked' if blocked else 'normal', 'passed')
    ctx=browser.new_context()
    ctx.route('**/*',serve)
    tabs=[ctx.new_page(),ctx.new_page()]
    for tab in tabs:
        tab.goto(origin)
        expect(tab.locator('.choice').first).to_be_enabled()
    tabs[0].locator('.choice').first.click()
    expect(tabs[0].locator('.save-state')).to_have_text('草稿已保存')
    tabs[1].reload()
    expect(tabs[1].locator('.choice').first).to_have_attribute('aria-pressed','true')
    tabs[0].locator('.go').click()
    expect(tabs[0].locator('.save-state')).to_have_text('作答已保存')
    tabs[1].locator('.go').click()
    expect(tabs[1].locator('.save-state')).to_contain_text('另一页面')
    assert len(attempts(tabs[1]))==1
    ctx.close()
    print('two tabs passed')
    import json
    bank = [json.loads((dist.parent/'content/bit-set.json').read_text())]
    bank += json.loads((dist.parent/'content/c-foundations.json').read_text())
    page=browser.new_page(viewport=dict(width=360,height=800))
    page.set_default_timeout(3000)
    page.goto(portable)
    picker=page.get_by_label('选题',exact=True)
    page.get_by_label('知识点',exact=True).select_option(label='位运算')
    page.get_by_label('难度',exact=True).select_option(label='进阶')
    expect(picker).to_have_value('c.flags')
    expect(picker.locator('option')).to_have_count(sum(item.get('group')=='位运算' and item['difficulty']=='进阶' for item in bank))
    page.locator('.choice').last.click()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    page.reload()
    expect(picker).to_have_value('c.flags')
    expect(page.locator('.choice').last).to_have_attribute('aria-pressed','true')
    page.locator('.go').click()
    expect(page.locator('.save-state')).to_have_text('作答已保存')
    expect(page.locator('.choice').first).to_contain_text('漏选')
    check(page,360,'partial')
    page.get_by_text('重新练习').click()
    for i,item in enumerate(bank):
        picker.select_option(item['id'])
        expect(picker).to_have_value(item['id'])
        expect(page.locator('.quiz h1')).to_have_text(item['prompt'])
        expect(page.locator('.choice').first).to_be_enabled()
        for answer in reversed(item['correctIds']):
            page.locator('.choice').nth(ord(answer)-65).click()
        page.locator('.go').click()
        expect(page.locator('.save-state')).to_have_text('作答已保存')
        expect(page.locator('#feedback')).to_contain_text('答对')
        check(page,360,'question-'+str(i+1))
    assert len(attempts(page))==len(bank)+1
    picker.select_option('c.flags')
    expect(page.locator('.row label')).to_contain_text('第 2 次')
    page.reload()
    expect(page.locator('#feedback')).to_contain_text('答对')
    for w in [390,1440]:
        page.set_viewport_size(dict(width=w,height=900))
        check(page,w,'multi')
    page.close()
    print(len(bank),'questions, filters, multi-select, isolation and recovery passed')
    browser.close()
