"""Reproduce the four teaching cases and verify their stages with GCC and GNU nm."""
from pathlib import Path
import os, subprocess, tempfile

with tempfile.TemporaryDirectory() as tmp:
    def run(*args,fail=None):
        result=subprocess.run(args,cwd=tmp,text=True,capture_output=True,
                              env={**os.environ,'LC_ALL':'C'})
        if fail:
            assert result.returncode and fail in result.stderr,result.stderr
        else:
            assert result.returncode==0,result.stderr
        return result.stdout

    def write(name,src):
        Path(tmp,name).write_text(src)

    cc=['gcc','-std=c11','-pedantic-errors','-O0','-Wall','-Wextra','-Werror']
    write('pin.h','int read_pin(void);\n')
    write('main.c','#include "pin.h"\nint main(void) { return read_pin() != 7; }\n')
    write('pin.c','''#include "pin.h"
#if MODE == 1
int read_pin(void) { return 7; }
#elif MODE == 2
int read_pin(int n) { return n; }
#elif MODE == 3
#error bad_mode
#endif
''')
    run(*cc,'-c','main.c')
    assert 'U read_pin' in run('nm','main.o')
    for mode in range(4):
        flags=[*cc,f'-DMODE={mode}']
        Path(tmp,'pin.o').unlink(missing_ok=True)
        src=run(*flags,'-E','-P','pin.c',fail='bad_mode' if mode==3 else None)
        if mode==3:
            continue
        assert 'int read_pin(void);' in src
        assert ('return 7;' in src)==(mode==1)
        run(*flags,'-c','pin.c',fail='conflicting types' if mode==2 else None)
        if mode==2:
            assert not Path(tmp,'pin.o').exists()
            continue
        assert ('T read_pin' in run('nm','pin.o'))==(mode==1)
        run(*cc,'main.o','pin.o','-o','app',fail='undefined reference' if mode==0 else None)
        if mode==1:
            run('./app')
            run(*cc,'main.o','-o','missing',fail='undefined reference')
            run(*cc,'main.o','pin.o','pin.o','-o','duplicate',fail='multiple definition')
    print('All build stages, missing object and duplicate definition verified')

    # Extra fixtures for macro scope, include order and compile-time diagnostics.
    write('a.c','#define MODE 1\nint main(void) {return 0;}\n')
    write('b.c','#if MODE == 1\nint fast;\n#else\nint slow;\n#endif\n')
    assert run(*cc,'-E','-P','a.c','b.c').strip().endswith('int slow;')
    write('config.h','#if MODE\nint enabled;\n#endif\n')
    write('config.c','#define MODE 0\n#include "config.h"\n#undef MODE\n#define MODE 1\nint now = MODE;\n')
    assert run(*cc,'-E','-P','config.c').strip()=='int now = 1;'
    write('check.c','#define N 2\n_Static_assert(sizeof(int) == N, "width");\n')
    assert 'sizeof(int) == 2' in run(*cc,'-E','-P','check.c')
    run(*cc,'-c','check.c',fail='static assertion failed')
    print('Independent translation units, macro order and static assertion verified')
