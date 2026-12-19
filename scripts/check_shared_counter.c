/* Sequential C11 reference for the teaching model. No actual ISR or racing threads. */
#include <assert.h>
#include <stdbool.h>
#include <stdatomic.h>

enum arrival { BEFORE, BETWEEN, AFTER };

static unsigned run(enum arrival at, bool guard) {
    unsigned n = 4;
    if (at == BEFORE) n++;
    unsigned saved = n;
    if (at == BETWEEN && !guard) n++;
    n = saved + 1;
    if (at == AFTER || (at == BETWEEN && guard)) n++;
    return n;
}

int main(void) {
    for (enum arrival at = BEFORE; at <= AFTER; at++) {
        assert(run(at, false) == (at == BETWEEN ? 5u : 6u));
        assert(run(at, true) == 6u);
    }

    atomic_uint n = 4;
    unsigned saved = atomic_load(&n);
    atomic_fetch_add(&n, 1u);
    atomic_store(&n, saved + 1);
    assert(atomic_load(&n) == 5);

    atomic_store(&n, 4);
    unsigned a = atomic_fetch_add(&n, 1u);
    unsigned b = atomic_fetch_add(&n, 1u);
    assert(a == 4 && b == 5 && atomic_load(&n) == 6);
}
