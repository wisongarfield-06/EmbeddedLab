"""Compile the independent array examples exactly as shown in the bank."""
import json, subprocess, tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]
bank=json.loads((root/'content/c-foundations.json').read_text())
expected=dict(sum=11,stride=10,offset=9,last=5,forward=2,backward=5,saved=4,empty=-1,one=6,reject=-1)
examples={q['id'].split('.')[-1]:q['expression'] for q in bank if q['id'].startswith('c.memread.')}
assert examples.keys()==expected.keys()
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        for key,code in examples.items():
            program='#include <stdio.h>\n'+code+'\nint main(void){printf("%d\\n",run());return 0;}\n'
            subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror',opt,'-x','c','-','-o','call'],input=program,cwd=tmp,text=True,check=True)
            result=subprocess.check_output(['./call'],cwd=tmp,text=True)
            assert int(result)==expected[key],(key,result)
        print(opt,'10 return values verified')
