"""Test the byte order and independent predictions offline."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=940),has_touch=w<500)
        page.set_default_timeout(6000)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def press(name):
            page.get_by_role('button',name=name,exact=True).click()
        press('字节序 10')
        demo=page.locator('.endianLab')
        expect(demo).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        def button(name):
            return demo.get_by_role('button',name=name,exact=True)
        for sample in ('12345678','1234','80000001'):
            button(sample).click()
            data=bytes.fromhex(sample)
            for mem in ('小端内存','大端内存'):
                button(mem).click()
                raw=data[::-1] if mem=='小端内存' else data
                for wire in ('高字节先发','低字节先发'):
                    button(wire).click()
                    expected=data if wire=='高字节先发' else data[::-1]
                    expect(demo.locator('.byteLane strong')).to_have_text([f'{b:02X}' for b in raw+expected])
                    received=sample if raw==expected else data[::-1].hex().upper()
                    wrong=sample if raw!=expected else data[::-1].hex().upper()
                    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                    assert demo.locator('button').evaluate_all('xs=>xs.every(b=>b.offsetWidth>=44 && b.scrollWidth<=b.clientWidth && b.offsetHeight>=44)')
                    button('0x'+wrong).click()
                    expect(demo).to_contain_text('再看顺序 · 0x'+received)
                    button('重新预测').click()
                    button('0x'+received).press('Enter')
                    expect(demo).to_contain_text('预测正确 · 0x'+received)
                    if dest and w in (390,1440) and sample=='12345678' and mem=='小端内存':
                        page.set_viewport_size(dict(width=w,height=2420 if w==390 else 3490))
                        page.evaluate('scrollTo(0,0)')
                        page.wait_for_timeout(260)
                        if wire=='高字节先发':
                            page.screenshot(path=Path(dest)/f'EL027-02-{w}.png')
                        if w==390:
                            name='match' if raw==expected else 'reversed'
                            demo.screenshot(path=Path(dest)/f'EL027-02-{name}.png')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('12 byte-order cases, both predictions, keyboard, reset and history passed at four widths')
