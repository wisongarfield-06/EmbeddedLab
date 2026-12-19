"""Verify real JSON downloads and restores in isolated offline Chromium contexts."""
import json
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

file = Path(__file__).resolve().parents[1]/'dist/EmbeddedLab.html'
old = os.getenv('PREVIOUS_HTML')
capture = os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    errors=[]
    def fresh():
        page=browser.new_context(viewport={'width':390,'height':844},has_touch=True,timezone_id='Asia/Shanghai').new_page()
        page.set_default_timeout(4200)
        page.on('pageerror',lambda e:errors.append(str(e)))
        return page
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    def backup():
        click('统计')
        page.locator('.backupLink').click()
    def export():
        with page.expect_download() as download:
            click('导出备份')
        return json.loads(download.value.path().read_text())
    def upload(data):
        content=data if isinstance(data,bytes) else json.dumps(data).encode()
        page.locator('input[type=file]').set_input_files({'name':'records.json','mimeType':'application/json','buffer':content})
    def submit(i):
        page.locator('.choice').nth(i).click()
        click('提交答案 →')
        expect(page.locator('.save-state')).to_have_text('作答已保存')
    page=fresh()
    if old:
        page.route('**/*',lambda route:route.fulfill(path=old))
        page.goto('http://localhost:4173/')
    else:
        page.goto(file.as_uri())
    click('收藏本题')
    submit(0)
    click('复习')
    click('标记已掌握')
    expect(page.locator('.reviewTabs')).to_contain_text('已掌握 1')
    click('随手练')
    click('下一题')
    submit(1)
    click('下一题')
    submit(2)
    click('下一题')
    page.locator('.choice').first.click()
    expect(page.locator('.save-state')).to_have_text('草稿已保存')
    if old:
        page.unroute('**/*')
        page.route('**/*',lambda route:route.fulfill(path=file))
        page.reload()
    backup()
    data=export()
    assert len(data['entries'])==4
    page.close()
    page=fresh()
    page.goto(file.as_uri())
    backup()
    empty=export()
    assert not empty['entries']
    upload(empty)
    expect(page.locator('.preview')).to_contain_text('没有可新增')
    upload(data)
    expect(page.locator('.preview dd')).to_have_text(['3','0','1','2','0'])
    for w in [360,390,430,851,1440]:
        page.set_viewport_size({'width':w,'height':920})
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),w
        assert page.evaluate('Array.from(document.querySelectorAll("button")).every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)'),w
        if capture and w in (390,1440):
            page.screenshot(path=Path(capture)/f'EL010-{w}.png',full_page=True)
    click('取消')
    assert not export()['entries']
    upload(data)
    with page.expect_navigation(wait_until='load'):
        click('确认恢复')
    expect(page.locator('.totals dd')).to_have_text(['3 次','1 次','3 / 320'])
    click('复习')
    for text in ['错题本 1','历史 3','收藏 1','已掌握 1']:
        expect(page.locator('.reviewTabs')).to_contain_text(text)
    click('随手练')
    page.get_by_label('选题',exact=True).select_option('c.flags')
    expect(page.locator('.choice').first).to_have_attribute('aria-pressed','true')
    backup()
    assert export()['entries']==data['entries']
    upload(data)
    expect(page.locator('.preview dd')).to_have_text(['0','3','0','0','0'])
    upload(b'{')
    expect(page.locator('.backup [role=status]')).to_contain_text('无法解析')
    upload({**data,'entries':data['entries']*2})
    expect(page.locator('.backup [role=status]')).to_contain_text('损坏')
    assert export()['entries']==data['entries']
    print('download, empty, preview, cancel, restore, draft, marks, repeat and damage passed')
    page.close()
    page=fresh()
    page.goto(file.as_uri())
    submit(1)
    backup()
    upload(data)
    expect(page.locator('.preview dd')).to_have_text(['2','0','1','0','1'])
    click('确认恢复')
    expect(page.locator('.totals dd')).to_have_text(['3 次','2 次','3 / 320'])
    page.close()
    page=fresh()
    page.goto(file.as_uri())
    backup()
    upload(data)
    expect(page.locator('.preview')).to_be_visible()
    other=page.context.new_page()
    other.goto(file.as_uri())
    other.locator('.choice').first.click()
    expect(other.locator('.save-state')).to_have_text('草稿已保存')
    other.close()
    click('确认恢复')
    expect(page.locator('.backup [role=status]')).to_contain_text('记录已变化')
    before=export()
    assert before['entries'][0]['draft']=='A'
    upload(data)
    expect(page.locator('.preview')).to_be_visible()
    page.evaluate("""() => {
        const original=IDBObjectStore.prototype.add
        IDBObjectStore.prototype.add=function(...args){
          const r=original.apply(this,args)
          if(this.name==='attempts') r.onsuccess=()=>this.transaction.abort()
          return r
        }
    }""")
    click('确认恢复')
    expect(page.locator('.backup [role=status]')).to_contain_text('写入未完成')
    assert before['entries']==export()['entries']
    print('stale preview and transaction abort passed')
    page.close()
    page=fresh()
    page.add_init_script("Object.defineProperty(window,'indexedDB',{get(){throw new Error('blocked')}})")
    page.goto(file.as_uri())
    backup()
    expect(page.locator('.transfer button').first).to_be_disabled()
    expect(page.locator('.backup [role=status]')).to_contain_text('存储不可用')
    assert not errors,errors
    print('conflict protection and blocked storage passed')
    browser.close()
