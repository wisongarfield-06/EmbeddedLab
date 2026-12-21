"""Offline list exercises, reversal and backup migration."""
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
    previous=os.getenv('PREVIOUS_HTML')
    if previous:
        x=fresh()
        x.goto(Path(previous).resolve().as_uri())
        tap('手写 20');tap('字符串 10')
        x.locator('textarea').fill('/* string draft */')
        tap('查看方向提示');tap('基本掌握');saved()
        tap('统计');x.locator('.backupLink').click()
        old=export()
        x.close()
    for w in [390,1440,360,430]:
        x=fresh(w)
        if previous and w==390:
            tap('统计');x.locator('.backupLink').click()
            upload(old)
            with x.expect_navigation(wait_until='load'):tap('确认恢复')
            tap('随手练')
        tap('手写 30');tap('字符串 10')
        if previous and w==390:
            expect(x.locator('textarea')).to_have_value('/* string draft */')
            expect(x.get_by_text('我的自评 · 基本掌握')).to_be_visible()
        tap('链表 10')
        expect(x.locator('textarea')).to_have_value('')
        expect(x.locator('.writing h1')).to_have_text('单链表反转')
        assert "struct Node" in x.locator(".writing pre").first.inner_text()
        fit()
        if dest and w in (390,1440):x.screenshot(path=Path(dest)/f'EL031-01-{w}.png',full_page=True)
        x.locator('textarea').fill('/* reverse draft */')
        tap('查看方向提示')
        x.get_by_role('button',name='查看边界提示').press('Enter')
        demo=x.locator('.reverseDemo')
        for count in [3,1,0]:
            x.get_by_label('链表场景').select_option(str(count))
            expect(demo.locator('.active b')).to_have_text(' → '.join(list('ABC'[:count])+['NULL']))
            for step in range(1,count*3+1):
                tap('下一步')
                if count==3 and step==5:
                    assert "B → A" in demo.locator(".active b").inner_text()
                    expect(demo.locator('.pending b')).to_have_text('C → NULL')
                    expect(demo.locator('.active b')).to_have_text('B → A → NULL')
                    if dest and w==390:demo.screenshot(path=Path(dest)/'EL031-01-step.png')
            expect(demo.locator('.listTrack b').first).to_have_text(' → '.join(list('ABC'[:count][::-1])+['NULL']))
            expect(demo.locator('.active b')).to_have_text('NULL')
            expect(x.get_by_role('button',name='下一步')).to_be_disabled()
            fit()
            if count:
                tap('上一步');tap('重置')
                expect(x.get_by_role('button',name='上一步')).to_be_disabled()
        tap('查看参考实现')
        expect(x.locator('.writing pre').last).to_have_text(tasks[20]['solution'])
        tap('独立完成');saved();x.reload()
        expect(x.locator('textarea')).to_have_value('/* reverse draft */')
        expect(x.get_by_text('我的自评 · 独立完成')).to_be_visible()
        if w!=390:
            x.close()
            continue
        for i in range(1,10):
            x.get_by_label('手写选题').select_option(index=i)
            expect(x.locator('textarea')).to_have_value('')
            x.get_by_text('我已在线下手写').click()
            for name in ['查看方向提示','查看边界提示','查看参考实现']:tap(name)
            expect(x.locator('.writing pre').last).to_have_text(tasks[i+20]['solution'])
            tap('再练一次');saved();fit()
        tap('下一道手写题 →')
        expect(x.locator('.writing h1')).to_have_text('重叠区域移动')
        tap('统计')
        expect(x.locator('.totals dd')).to_have_text(['0 次','0 次','0 / 350'])
        expect(x.locator('.writingSummary')).to_contain_text('11 / 30' if previous else '10 / 30')
        x.locator('.backupLink').click()
        data=export()
        assert len(data['writing'])==(11 if previous else 10)
        x.close()
    x=fresh()
    tap('统计');x.locator('.backupLink').click()
    upload(data)
    with x.expect_navigation(wait_until='load'):tap('确认恢复')
    x.locator('.backupLink').click()
    assert export()['writing']==data['writing']
    browser.close()
    print('list writing, reversal and backup passed')
