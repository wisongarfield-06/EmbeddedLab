"""Compile repaired functions only. Track successful allocations by identity."""
import json, os, subprocess, tempfile
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'content'
cases=json.loads((root/'resource-cases.json').read_text())
bank={q['id']:q['expression'] for q in json.loads((root/'c-foundations.json').read_text())}
assert len(cases)==10
harness=r'''
#include <stdlib.h>
#include <assert.h>
#include <string.h>
static int calls, fail, pos;
static void *live[2];
static char logbuf[12];
static void event(char c) {
    assert(pos < 11);
    logbuf[pos++] = c;
}
static void *acquire(size_t n) {
    int i = calls++;
    assert(i<2);
    if (calls==fail) { event("XY"[i]); return NULL; }
    live[i]=malloc(n);
    assert(live[i]);
    event("PQ"[i]);
    return live[i];
}
static void release(void *p) {
    if (!p) return;
    int i = p==live[0] ? 0 : 1;
    assert(p==live[i]);
    live[i]=NULL;
    event("pq"[i]);
    free(p);
}
#define malloc acquire
#define free release
'''
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        count=0
        for key,c in cases.items():
            lines=bank[key].splitlines()
            for patch in [c]+([c['extra']] if 'extra' in c else []):
                lines[patch['line']-1]=patch['replacement']
            code=harness+'\n'.join(lines)+'\nint main(void){\n'
            for test in c['tests']:
                arg=str(test['stop']) if 'int stop' in lines[0] else ''
                code+=f"""calls=pos=0; memset(logbuf,0,sizeof logbuf); fail={test['fail']};
                assert(run({arg})==({test['result']}));
                assert(!live[0] && !live[1]);
                assert(strcmp(logbuf,"{test['events']}")==0);
                """
                count+=1
            code+='return 0;}'
            subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror','-no-pie','-fsanitize=address,undefined','-fno-sanitize-recover=all',opt,'-x','c','-','-o','fixed'],input=code,cwd=tmp,text=True,check=True)
            # LeakSanitizer cannot inspect threads under ptrace. Assert every live slot above.
            subprocess.run(['./fixed'],env={**os.environ,'ASAN_OPTIONS':'detect_leaks=0'},cwd=tmp,check=True)
        print(opt,count,'paths passed')
