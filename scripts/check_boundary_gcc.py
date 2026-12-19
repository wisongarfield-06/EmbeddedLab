"""Compile only repaired examples. Never execute the defective versions."""
import json, tempfile, subprocess
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'content'
cases=json.loads((root/'boundary-cases.json').read_text())
bank={q['id']:q['expression'] for q in json.loads((root/'c-foundations.json').read_text())}
assert len(cases)==10
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        for key,c in cases.items():
            lines=bank[key].splitlines()
            assert lines[c['line']-1]!=c['replacement']
            lines[c['line']-1]=c['replacement']
            code='\n'.join(lines)
            checks=[f'run({n}) != ({expected})' for n,expected in c['tests']]
            if key.endswith('.scan'):
                code+='\n'+code.replace('run(', 'zero(').replace("'B'",'0')
                checks+=['zero(1)!=-1','zero(2)!=1']
            program=code+'\nint main(void){return '+' || '.join(checks)+';}\n'
            subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror','-fsanitize=undefined,bounds','-fno-sanitize-recover=all',opt,'-x','c','-','-o','fixed'],input=program,cwd=tmp,text=True,check=True)
            subprocess.run(['./fixed'],cwd=tmp,check=True)
        print(opt,'10 repaired examples, 42 checks passed')
