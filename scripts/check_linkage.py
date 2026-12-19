"""Compare the displayed C snippets with host GCC in disposable directories."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os, subprocess
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
dest=os.getenv('CAPTURE_DIR')

def check_gcc(snippets,expected):
    with TemporaryDirectory() as tmp:
        def run(*args,check=True):
            return subprocess.run(args,cwd=tmp,check=check,capture_output=True,text=True,
                                  env={**os.environ,'LC_ALL':'C'})
        Path(tmp,'a.c').write_text(snippets[0]+'\n')
        Path(tmp,'b.c').write_text(snippets[1]+'''
int read_level(void) { return level; }
int main(void) { return read_level(); }
''')
        for f in ('a','b'):
            run('gcc','-std=c11','-pedantic-errors','-O0','-fno-common','-c',f+'.c')
        link=run('gcc','a.o','b.o','-o','reader',check=False)
        if isinstance(expected,int):
            assert link.returncode==0,link.stderr
            assert run('./reader',check=False).returncode==expected
        else:
            assert link.returncode and 'level' in link.stderr and expected in link.stderr,link.stderr
        print(snippets,expected)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.getenv('CHROME_PATH'))
    for w in (390,1440,360,430):
        page=browser.new_page(offline=True,viewport=dict(width=w,height=940),has_touch=w<500)
        page.set_default_timeout(6500)
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.goto((root/'dist/EmbeddedLab.html').as_uri())
        def press(name):
            page.get_by_role('button',name=name,exact=True).click()
        press('链接 10')
        picker=page.get_by_label('选题',exact=True)
        expect(picker).to_have_value('c.link.share')
        expect(picker.locator('option')).to_have_count(10)
        expect(page.locator('.linkage')).to_have_count(0)
        page.locator('.choice').nth(1).click()
        expect(page.locator('.save-state')).to_have_text('草稿已保存')
        page.reload()
        expect(picker.locator('option')).to_have_count(10)
        page.locator('.answers .go').click()
        expect(page.locator('#feedback')).to_contain_text('答对')
        press('看结论')
        for label,summary,expected in [('共享','返回 7',7),('缺定义','缺少外部定义','undefined reference'),
                                       ('重复','外部定义重复','multiple definition'),('独立','返回 9',9)]:
            press(label)
            press('源文件')
            expect(page.locator('.objects')).to_have_count(0)
            press('编译')
            expect(page.locator('.objects span')).to_have_count(2)
            expect(page.locator('.linkBoard output')).to_have_count(0)
            press('链接')
            expect(page.locator('.linkBoard output')).to_contain_text(summary)
            if w==390:
                check_gcc(page.locator('.linkBoard samp').all_text_contents(),expected)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert page.locator('.scopeTabs button,.linkage button').evaluate_all(
              'xs=>xs.every(x=>x.clientHeight>=44 && x.clientWidth>=44 && x.scrollWidth<=x.clientWidth)')
            if dest and w in (390,1440) and label=='缺定义':
                page.set_viewport_size(dict(width=w,height=1720 if w<500 else 1670))
                page.evaluate('scrollTo(0,0)')
                page.wait_for_timeout(350)
                page.screenshot(path=Path(dest)/f'EL023-03-{w}.png')
                if w==390:
                    page.locator('.linkage').screenshot(path=Path(dest)/'EL023-03-link.png')
        press('复习')
        expect(page.locator('.reviewTabs')).to_contain_text('历史 1')
        assert not errors
        page.close()
    browser.close()
    print('Linkage stages, four GCC scenarios, draft recovery and scoring passed')
