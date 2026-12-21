"""Offline writing, overlap, storage, grading isolation and JSON recovery."""
import os,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
url=(root/'dist/EmbeddedLab.html').as_uri()
tasks=json.loads((root/'content/writing.json').read_text())
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    def fresh(w=390,limited=False):
        x=browser.new_page(viewport={'width':w,'height':860},offline=True,has_touch=w<500)
        x.set_default_timeout(12000)
        if limited:x.add_init_script('Object.defineProperty(window,"indexedDB",{value:undefined})')
        x.goto(url)
        return x
    def tap(name):x.get_by_role('button',name=name,exact=True).click()
    def saved():expect(x.locator('.writing .row [role=status]')).to_have_text('已保存')
    def fit():
        assert x.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert x.locator('.writing button').evaluate_all('bs=>bs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44)')
    def export():
        with x.expect_download() as d:tap('导出备份')
        return json.loads(d.value.path().read_text())
    def upload(data):
        x.locator('input[type=file]').set_input_files({'name':'study.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
    for w in [390,1440,360,430]:
        x=fresh(w)
        tap('手写 30')
        expect(x.locator('textarea')).to_have_value('')
        expect(x.get_by_role('button',name='基本掌握')).to_be_disabled()
        fit()
        if dest and w in (390,1440):x.screenshot(path=Path(dest)/f'EL030-01-{w}.png',full_page=True)
        x.locator('textarea').fill('/* 先核对范围 */')
        tap('查看方向提示')
        x.get_by_role('button',name='查看边界提示').press('Enter')
        for mode,steps,expected in [(0,4,'AABCD'),(1,4,'BCDEE'),(2,3,'ABCDE'),(3,2,'ABCAB'),(4,0,'ABCDE')]:
            x.get_by_label('移动场景').select_option(str(mode))
            for i in range(steps):tap('下一步')
            assert ''.join(x.locator('.memoryCells strong').all_text_contents())==expected
            expect(x.get_by_role('button',name='下一步')).to_be_disabled()
            if steps:
                tap('上一步')
                if dest and w==390 and mode==0:x.locator('.moveDemo').screenshot(path=Path(dest)/'EL030-01-move.png')
                tap('重置')
        tap('查看参考实现')
        expect(x.locator('.writing pre').last).to_have_text(tasks[0]['solution'])
        x.get_by_text('核对返回值和边界样例').click()
        tap('基本掌握')
        saved();fit()
        if dest and w==390:x.locator('aside.writing').screenshot(path=Path(dest)/'EL030-01-rating.png')
        x.reload()
        expect(x.locator('textarea')).to_have_value('/* 先核对范围 */')
        expect(x.get_by_text('我的自评 · 基本掌握')).to_be_visible()
        expect(x.locator('.writing pre')).to_have_count(1)
        if w!=390:
            x.close()
            continue
        for i in range(1,10):
            x.get_by_label('手写选题').select_option(index=i)
            expect(x.locator('textarea')).to_have_value('')
            x.get_by_text('我已在线下手写').click()
            for name in ['查看方向提示','查看边界提示','查看参考实现']:tap(name)
            expect(x.locator('.writing pre').last).to_have_text(tasks[i]['solution'])
            tap('再练一次');saved();fit()
        tap('统计')
        expect(x.locator('.totals dd')).to_have_text(['0 次','0 次','0 / 350'])
        expect(x.locator('.writingSummary')).to_contain_text('10 / 30')
        x.locator('.backupLink').click()
        data=export()
        assert len(data['writing'])==10 and not data['entries']
        x.close()
    x=fresh()
    tap('统计');x.locator('.backupLink').click()
    upload({**data,'writing':[dict(data['writing'][0],checks=100)]})
    expect(x.locator('.backup [role=status]')).to_contain_text('无效')
    assert not export().get('writing')
    upload(data)
    with x.expect_navigation(wait_until='load'):tap('确认恢复')
    x.locator('.backupLink').click()
    restored=export()
    assert restored['writing']==data['writing']
    data['writing'][0]['code']='conflict'
    upload(data)
    expect(x.locator('.preview')).to_contain_text(data['writing'][0]['key'])
    tap('取消');assert export()['writing']==restored['writing']
    x.close()
    x=fresh(limited=True)
    tap('手写 30')
    x.locator('textarea').fill('temporary')
    expect(x.locator('.writing .row [role=status]')).to_have_text('仅本次有效')
    tap('下一道手写题 →')
    expect(x.locator('textarea')).to_have_value('')
    x.get_by_label('手写选题').select_option(index=0)
    expect(x.locator('textarea')).to_have_value('temporary')
    browser.close()
    print('writing passed')
