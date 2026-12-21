"""Offline diagnostics, repaired examples and grading isolation."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
cases=json.loads((root/'content/resource-cases.json').read_text())
items=[q for q in json.loads((root/'content/c-foundations.json').read_text()) if q['id'] in cases]
assert len(items)==10
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=890),has_touch=w<500)
        page.set_default_timeout(12000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        page.get_by_role('button',name='释放 10').click()
        lab=page.locator('.resourceLab')
        indices=range(10) if w==390 else [0,3,4,8]
        for k in indices:
            q=items[k]
            c=cases[q['id']]
            page.get_by_label('选题',exact=True).select_option(q['id'])
            expect(lab).to_have_count(0)
            page.locator('.choice').nth(ord(q['correctIds'][0])-65).click()
            expect(page.locator('.save-state')).to_have_text('草稿已保存')
            if not k:page.reload()
            page.locator('.answers .go').click()
            expect(page.locator('#feedback')).to_contain_text('答对')
            expect(lab.locator('[role=status]')).to_contain_text(c['trigger'])
            expect(lab.locator('[aria-current=step] span')).to_have_text(str(c['line']))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if dest and k==3 and w==390:
                lab.screenshot(path=Path(dest)/'EL029-02-before.png')
            lab.get_by_text('验证修复',exact=True).press('Enter')
            expect(lab.locator('[aria-current=step] samp')).to_have_text(c['replacement'])
            if 'extra' in c:
                expect(lab.locator('.flowCode samp').nth(c['extra']['line']-1)).to_have_text(c['extra']['replacement'])
            for t in c['tests']:
                lab.get_by_role('button',name=t['label'],exact=True).click()
                expect(lab.locator('[role=status] b')).to_have_text(f"返回 {t['result']} · 未释放 0 块")
                labels=dict(P='申请 p',Q='申请 q',p='释放 p',q='释放 q',X='p 申请失败',Y='q 申请失败')
                expect(lab.locator('li')).to_have_text([labels[e] for e in t['events']])
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if dest and w==390 and k==3 and t['fail']==2:
                    lab.screenshot(path=Path(dest)/'EL029-02-failure.png')
            assert lab.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            if dest and k==3 and w in (390,1440):
                page.screenshot(path=Path(dest)/f'EL029-02-{w}.png',full_page=True)
                if w==390:lab.screenshot(path=Path(dest)/'EL029-02-after.png')
            lab.get_by_text('定位缺陷',exact=True).click()
            expect(lab.locator('.flowCode samp')).to_have_text(q['expression'].splitlines())
            page.get_by_text('面试追问',exact=True).click()
            page.get_by_text('查看参考思路',exact=True).click()
            expect(page.get_by_text(q['followUpAnswer'],exact=True)).to_be_visible()
        page.get_by_role('button',name='复习',exact=True).click()
        expect(page.locator('.reviewTabs')).to_contain_text(f'历史 {len(indices)}')
        assert not errors
        page.close()
        print(w,'passed',flush=True)
    page=browser.new_page(viewport={'width':360,'height':800},offline=True)
    page.set_default_timeout(6000)
    page.goto((root/'dist/EmbeddedLab.html').as_uri())
    def click(name):page.get_by_role('button',name=name,exact=True).click()
    click('释放 10')
    for index in [0,1]:
        page.locator('.choice').nth(index).click()
        click('提交答案 →')
        expect(page.locator('.save-state')).to_have_text('作答已保存')
        click('验证修复')
        click('中途退出')
        click('复习')
        if index==0:
            expect(page.locator('article')).to_have_count(1)
            click('重新练习 →')
            expect(page.locator('.resourceLab')).to_have_count(0)
        else:
            click('历史 2')
            expect(page.locator('article').first).to_contain_text('重练 1')
    click('统计')
    expect(page.locator('.totals dd')).to_have_text(['2 次','1 次','1 / 340'])
    print('retry OK')
    browser.close()
