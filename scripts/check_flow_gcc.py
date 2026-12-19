"""Compile and run the ten exact function bodies from the practice bank."""
from pathlib import Path
import json, subprocess, tempfile

root=Path(__file__).resolve().parents[1]
questions=json.loads((root/'content/c-foundations.json').read_text())
expected={'sum':6,'ladder':2,'twice':5,'switch':7,'zero':9,'once':3,
          'stride':6,'skip':4,'stop':3,'early':-1}
bodies={q['id'][7:]:q['expression'] for q in questions if q['id'].startswith('c.flow.')}
assert bodies.keys()==expected.keys()
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        code='#include <stdio.h>\n'
        for name,body in bodies.items():
            code+=f'int run_{name}(void) {{\n{body}\n}}\n'
        code+='int main(void){\n'
        for name in bodies:
            code+=f'printf("%d\\n",run_{name}());\n'
        code+='return 0;}\n'
        subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror',opt,'-x','c','-','-o','flow'],input=code,cwd=tmp,text=True,check=True)
        results=subprocess.check_output(['./flow'],cwd=tmp,text=True).splitlines()
        assert dict(zip(bodies,map(int,results)))==expected
        print(opt,results)
