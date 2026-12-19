"""Offline playback and reversal checks against the ten C11 examples."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
items=[q for q in json.loads((root/'content/c-foundations.json').read_text()) if q['id'].startswith('c.callread.')]
outputs=[11,36,27,45,10,6,8,37,10,29]
assert len(items)==len(outputs)
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=910),has_touch=w<500)
        page.set_default_timeout(7000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        page.get_by_role('button',name='调用 10').click()
        demo=page.locator('.callLab')
        def button(name):
            return demo.get_by_role('button',name=name,exact=True)
        def state():
            return demo.evaluate("""e=>[e.querySelector('[aria-current=step] span').textContent,
              e.querySelector('.callNote').textContent, ...Array.from(e.querySelectorAll('.callFrames samp'),s=>s.textContent)]""")
        indexes=range(10) if w==390 else [0,5,7,9]
        for k in indexes:
            q=items[k]
            page.get_by_label('选题',exact=True).select_option(q['id'])
            expect(demo).to_have_count(0)
            for a in q['correctIds']:
                page.locator('.choice').nth(ord(a)-65).click()
            expect(page.locator('.save-state')).to_have_text('草稿已保存')
            if not k:page.reload()
            page.locator('.answers .go').click()
            expect(page.locator('#feedback')).to_contain_text('答对')
            expect(button('上一步')).to_be_disabled()
            expect(demo.locator('.flowCode samp')).to_have_text(q['expression'].splitlines())
            snapshots=[state()]
            while button('下一步').count():
                button('下一步').press('Enter')
                frame=state()
                snapshots.append(frame)
                assert len(snapshots)<24
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if dest and w in (390,1440) and ((k==0 and len(snapshots)==4) or (w==390 and k in (7,9) and frame[0]=='3')):
                    page.set_viewport_size(dict(width=w,height=2900 if w==390 else 3730))
                    page.evaluate('scrollTo(0,0)')
                    page.wait_for_timeout(230)
                    if k==0:
                        page.screenshot(path=Path(dest)/f'EL028-02-{w}.png')
                    if w==390:
                        name=q['id'].split('.')[-1]
                        demo.screenshot(path=Path(dest)/f'EL028-02-{name}.png')
            assert snapshots[-1][-1]=='返回 '+str(outputs[k]),snapshots
            if k==0:assert snapshots[3][2:]==['x=3','x=3','返回 4']
            if k==7:assert snapshots[3][2:]==['x=7','p→x, old=3']
            if k==9:assert snapshots[4][2:]==['x=2, y=9, r→x','p→y, q→y']
            assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.offsetHeight>=44 && b.scrollWidth<=b.clientWidth)')
            for previous in snapshots[-2::-1]:
                button('上一步').click()
                assert state()==previous
            for following in snapshots[1:]:
                button('下一步').click()
                assert state()==following
            button('重新推演').click()
            assert state()==snapshots[0]
            button('下一步').click()
            button('重置').click()
            assert state()==snapshots[0]
        page.get_by_role('button',name='复习',exact=True).click()
        expect(page.locator('.reviewTabs')).to_contain_text(f'历史 {len(indexes)}')
        assert not errors
        page.close()
        print('Playback passed',w,flush=True)
    browser.close()
