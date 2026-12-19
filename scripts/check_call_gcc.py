"""Compile the independent call examples exactly as shown in the bank."""
import json, subprocess, tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]
bank=json.loads((root/'content/c-foundations.json').read_text())
expected={'nested':11,'names':36,'swap':27,'record':45,'chain':10,
          'guard':6,'repeat':8,'take':37,'alias':10,'redirect':29}
examples={q['id'].split('.')[-1]:q['expression'] for q in bank if q['id'].startswith('c.callread.')}
assert examples.keys()==expected.keys()
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        for key,code in examples.items():
            program='#include <stdio.h>\n'+code+'\nint main(void){printf("%d\\n",run());return 0;}\n'
            subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror',opt,'-x','c','-','-o','call'],input=program,cwd=tmp,text=True,check=True)
            result=subprocess.check_output(['./call'],cwd=tmp,text=True)
            assert int(result)==expected[key],(key,result)
        print(opt,'10 return values verified')
