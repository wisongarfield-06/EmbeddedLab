/* C11: test valid accesses only. Never evaluate an expired pointer. */
#include <assert.h>
typedef struct { int data[2]; } Frame;
static Frame read_frame(void) { return (Frame){{3, 6}}; }
static const int *config = (const int[]){3, 6};
static int *borrow(int *p) { return p; }
static const int *sample(int x) {
    static int slot;
    slot = x;
    return &slot;
}
static int first(const int *a) { return a[0]; }
int main(void) {
    int out = 0;
    {
        int local = 3;
        int *view = &local;
        out = *view;
    }
    assert(out == 3);
    int *p;
    { p = borrow(&out); }
    assert(*p == 3);
    const int *q = sample(3);
    int copy = *q;
    sample(9);
    assert(*q == 9 && copy == 3);
    int *pair = (int[]){3, 6};
    pair[1] = 9;
    assert(pair[1] == 9 && config[1] == 6);
    Frame a = read_frame(), b = a;
    a.data[0] = 9;
    assert(b.data[0] == 3 && first(read_frame().data) == 3);
    struct View { int *data; } v = {&out}, w = v;
    out = 9;
    assert(*w.data == 9);
}
