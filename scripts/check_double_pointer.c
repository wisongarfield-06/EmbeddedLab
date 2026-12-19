/* C11 host checks. Never dereference a null or expired pointer. */
#include <assert.h>
#include <stddef.h>

static int x = 3, y = 9;
static void copy(int *q) { q = &y; assert(*q == 9); }
static void redirect(int **pp) { *pp = &y; }
static void write_value(int **pp) { **pp = 7; }
static int valid(int **pp) { return pp && *pp && **pp > 0; }
static int *choose(void) { return &y; }
static int select_if(int **out, int ok) {
    if (!out || !ok) return 0;
    *out = &y;
    return 1;
}
int main(void) {
    int *p = &x, **pp = &p;
    copy(p);
    assert(p == &x && *p == 3);
    redirect(&p);
    assert(p == &y && x == 3 && y == 9);
    p = &x;
    write_value(&p);
    assert(p == &x && x == 7 && y == 9);
    assert(valid(pp) && !valid(NULL));
    p = NULL;
    assert(!valid(&p));
    redirect(&p);
    assert(p == &y);
    p = &x;
    (void)choose();
    assert(p == &x);
    p = choose();
    assert(p == &y);
    p = &x;
    assert(!select_if(&p, 0) && p == &x);
    assert(!select_if(NULL, 1));
    assert(select_if(&p, 1) && p == &y);
}
