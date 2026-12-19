/* C11 host model. Exercise compatible calls with live contexts only. */
#include <assert.h>
typedef int (*Handler)(int);
static int bias(int x) { return x + 2; }
static int twice(int x) { return x * 2; }
static Handler slot;
static void bind(Handler f) { slot = f; }
static int emit(int x) { return slot ? slot(x) : x; }
static int apply(int f(int), int x) { return f(x); }
static int read_ctx(void *ctx) { return *(int *)ctx; }
int main(void) {
    int (*cb)(int) = bias;
    assert(cb(6) == 8 && (*cb)(6) == 8 && cb == &bias);
    assert(emit(6) == 6);
    bind(bias);
    assert(emit(6) == 8);
    Handler saved = slot;
    bind(twice);
    assert(emit(6) == 12 && saved(6) == 8);
    Handler table[] = {bias, twice};
    assert(table[1](6) == 12 && apply(twice, 6) == 12);
    bind(0);
    assert(emit(6) == 6);
    int n = 3;
    void *ctx = &n;
    n = 7;
    assert(read_ctx(ctx) == 7);
}
