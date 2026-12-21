"""Offline string exercises, bounded scans and backup migration."""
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
        tap('手写 10')
        x.locator('textarea').fill('/* memory draft */')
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
        tap('手写 20')
        if previous and w==390:
            expect(x.locator('textarea')).to_have_value('/* memory draft */')
            expect(x.get_by_text('我的自评 · 基本掌握')).to_be_visible()
        tap('字符串 10')
        expect(x.locator('textarea')).to_have_value('')
        expect(x.locator('.writing h1')).to_have_text('定长字段扫描')
        fit()
        if dest and w in (390,1440):x.screenshot(path=Path(dest)/f'EL030-02-{w}.png',full_page=True)
        x.locator('textarea').fill('/* cap 内扫描 */')
        tap('查看方向提示')
        x.get_by_role('button',name='查看边界提示').press('Enter')
        for mode,steps,length in [(0,3,2),(1,4,3),(2,4,4),(3,1,0),(4,0,0)]:
            x.get_by_label('扫描场景').select_option(str(mode))
            for i in range(steps):tap('下一步')
            expect(x.locator('.scanDemo [role=status]')).to_contain_text(f'返回 {length}')
            expect(x.get_by_role('button',name='下一步')).to_be_disabled()
            fit()
            if dest and w==390 and mode in (0,2):
                x.locator('.scanDemo').screenshot(path=Path(dest)/f'EL030-02-scan{mode}.png')
            if steps:
                tap('上一步')
                if steps>1:tap('重置')
                else:expect(x.get_by_role('button',name='重置')).to_be_disabled()
                expect(x.locator('.scanDemo .reading')).to_have_count(0)
        tap('查看参考实现')
        expect(x.locator('.writing pre').last).to_have_text(tasks[10]['solution'])
        tap('独立完成');saved();x.reload()
        expect(x.locator('textarea')).to_have_value('/* cap 内扫描 */')
        expect(x.get_by_text('我的自评 · 独立完成')).to_be_visible()
        if w!=390:
            x.close()
            continue
        for i in range(1,10):
            x.get_by_label('手写选题').select_option(index=i)
            expect(x.locator('textarea')).to_have_value('')
            x.get_by_text('我已在线下手写').click()
            for name in ['查看方向提示','查看边界提示','查看参考实现']:tap(name)
            expect(x.locator('.writing pre').last).to_have_text(tasks[i+10]['solution'])
            tap('再练一次');saved();fit()
        tap('下一道手写题 →')
        expect(x.locator('.writing h1')).to_have_text('重叠区域移动')
        tap('统计')
        expect(x.locator('.totals dd')).to_have_text(['0 次','0 次','0 / 350'])
        expect(x.locator('.writingSummary')).to_contain_text('11 / 20' if previous else '10 / 20')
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
    print('string writing, scanning and backup passed')
