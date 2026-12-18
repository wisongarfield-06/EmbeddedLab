/* Evaluate only well-defined C11 examples. Never run the two conflicting updates. */
#include <assert.h>
#include <limits.h>

static void send(int first, int second) {
    assert(first == 2 && second == 9);
}

int main(void) {
    for (int cached = 0; cached <= 2; cached += 2) {
        int reads = 0;
        int ok = cached || ++reads;
        assert(ok == 1 && reads == (cached == 0));
        reads = 0;
        ok = cached | ++reads;
        assert(ok == (cached ? 3 : 1) && reads == 1);
    }
    int i = 1;
    int r = i++ && i == 2;
    assert(r == 1 && i == 2);
    int flag = 0, a = 3, b = 5;
    int v = flag ? ++a : b++;
    assert(v == 5 && a == 3 && b == 6);
    flag = 1;
    _Static_assert(_Generic((flag ? -1 : 1u), unsigned int: 1, default: 0), "conditional type");
    assert((flag ? -1 : 1u) == UINT_MAX);
    int n = 2;
    r = (n += 3, n * 2);
    assert(r == 10 && n == 5);
    int x = 1;
    send((x++, x), 9);
    int y = 4;
    int s = x++ + y++;
    assert(s == 6 && x == 3 && y == 5);
    int d = 0;
    int valid = d != 0 && 12 / d > 1;
    assert(valid == 0);
}
