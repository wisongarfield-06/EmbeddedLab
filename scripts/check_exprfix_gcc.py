"""Compare defined original cases and all fixes. Skip all undefined evaluations."""
import json, subprocess, tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'content'
cases=json.loads((root/'expression-fixes.json').read_text())
bank={q['id']:q['expression'] for q in json.loads((root/'c-foundations.json').read_text())}
assert len(cases)==10
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        for fixed in (False,True):
            count=0
            for key,c in cases.items():
                lines=bank[key].splitlines()
                if fixed:
                    lines[c['line']-1]=c['replacement']
                checks=[]
                for n,old,new in c['tests']:
                    if not fixed and (key=='c.exprfix.order' or (key=='c.exprfix.guard' and n==0)):
                        assert old is None
                        continue
                    expected=new if fixed else old
                    assert expected is not None
                    checks.append(f'run({n}) != ({expected})')
                if not checks:continue
                count+=len(checks)
                program='#include <limits.h>\n_Static_assert(CHAR_BIT==8,"8-bit byte required");\n'+'\n'.join(lines)+'\nint main(void){return '+' || '.join(checks)+';}\n'
                flags=['-Wall','-Wextra','-Werror'] if fixed else []
                subprocess.run(['gcc','-std=c11','-pedantic-errors',*flags,'-fsanitize=undefined','-fno-sanitize-recover=all',opt,'-x','c','-','-o','test'],input=program,cwd=tmp,text=True,check=True)
                subprocess.run(['./test'],cwd=tmp,check=True)
            print(opt,'fixed' if fixed else 'defined originals',count)
