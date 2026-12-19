/* Build with -std=c11 -pedantic-errors -Wall -Wextra -Werror.
   Each INVALID case must be rejected separately. No hardware accesses. */
#include <assert.h>
static unsigned read_status(const volatile unsigned *p) { return *p; }
int main(void) {
    unsigned x=3, y=9;
    const unsigned *p=&x;
    assert(*p==3);
    p=&y;
    assert(*p==9);
    unsigned *const fixed=&x;
    *fixed=7;
    assert(x==7);
    const unsigned *const both=&x;
    assert(*both==7);
    volatile unsigned status=3;
    const volatile unsigned *view=&status;
    unsigned snapshot=read_status(view);
    status=9;
    assert(snapshot==3 && *view==9);
    unsigned *volatile slot=&x;
    slot=&y;
    assert(*slot==9);
    typedef unsigned *Handle;
    const Handle h=&x;
    *h=5;
    assert(x==5);
#if INVALID == 1
    *p=7;
#elif INVALID == 2
    fixed=&y;
#elif INVALID == 3
    *both=7;
#elif INVALID == 4
    both=&y;
#elif INVALID == 5
    *view=7;
#elif INVALID == 6
    const unsigned *lost=&status;
    (void)lost;
#elif INVALID == 7
    unsigned *q=&x;
    const unsigned **out=&q;
    (void)out;
#endif
}
