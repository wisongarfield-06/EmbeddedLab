"""Compare the three visible SQR expansions with GCC. Never run TWICE(i++)."""
import os, json, subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')
def preprocess(source):
    return subprocess.check_output(['gcc','-std=c11','-E','-P','-x','c','-'],input=source,text=True).strip()

def execute(source):
    with TemporaryDirectory() as tmp:
        exe=Path(tmp)/'sample'
        subprocess.run(['gcc','-std=c11','-pedantic-errors','-fsanitize=undefined',
                        '-fno-sanitize-recover=all','-x','c','-','-o',exe],
                       input=source,text=True,check=True)
        return subprocess.run([exe]).returncode

bank={q['id'].split('.')[-1]:q['expression'] for q in
      json.loads((root/'content/c-foundations.json').read_text()) if q['group']=='预处理与宏'}
assert len(bank)==10
assert '((i++) + (i++))' in preprocess(bank['twice'])
assert 'int log_on = 1;' == preprocess(bank['ifdef'])
assert 'int pins = 4;' == preprocess(bank['unknown'])
assert preprocess(bank['guard']+'\n'+bank['guard']).count('struct Port')==1
assert 'const char *s = "7";' == preprocess(bank['string'])
assert 'int r = 12;' == preprocess(bank['paste'])
assert preprocess(bank['undef']).splitlines()==['int a = 4;','int b = 8;']
assert execute(bank['object']+'\nint main(void){return sizeof buf / sizeof *buf;}')==8
assert execute('int main(void){\n'+bank['max']+'\nreturn m==4 && i==5 ? 0 : 1;}')==0
assert execute(bank['square']+'\nint main(void){return r;}')==40
print('10 examples checked')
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
        press('宏 10')
        picker=page.get_by_label('选题',exact=True)
        expect(picker).to_have_value('c.macro.square')
        expect(picker.locator('option')).to_have_count(10)
        expect(page.locator('.macroWalk')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(picker.locator('option')).to_have_count(10)
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for case,answer in [('无括号',40),('只包参数',36),('两层括号',4)]:
            press(case)
            press('看原式')
            lines=page.locator('.macroBoard samp')
            expect(lines).to_have_count(2)
            define,call=lines.all_text_contents()
            press('宏展开')
            expect(lines).to_have_count(3)
            assert preprocess(define+'\n'+call)==lines.last.inner_text()
            if w==390:
                assert execute(define+'\nint main(void){return '+call+';}')==answer
            press('算结果')
            assert page.locator('.macroBoard output').inner_text().endswith('= '+str(answer))
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('.scopeTabs button,.macroWalk button').evaluate_all(
                'xs=>xs.every(x=>x.clientHeight>=44 && x.clientWidth>=44 && x.scrollWidth<=x.clientWidth)')
            if dest and w in (390,1440) and case=='无括号':
                page.set_viewport_size(dict(width=w,height=1640 if w<500 else 1530))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(300)
                page.screenshot(path=Path(dest)/f'EL023-04-{w}.png')
                if w==390:
                    page.locator('.macroWalk').screenshot(path=Path(dest)/'EL023-04-macro.png')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('GCC comparison, macro trace, restoration and score isolation passed')
