/* C11 checks on the host. Do not evaluate undefined or implementation-defined cases. */
#include <limits.h>
#include <assert.h>

int main(void) {
    int a = -1;
    unsigned int b = 1;
    assert(!(a < b));
    assert(a == UINT_MAX);
    assert(UINT_MAX + 1u == 0u);
    assert(1u - (UINT_MAX - 1u) == 3u);
#if UCHAR_MAX == 255
    unsigned char x = 250;
    _Static_assert(_Generic(+x, int: 1, default: 0), "promotion to int");
    assert((unsigned char)300 == 44);
#endif
#if USHRT_MAX > INT_MAX
    unsigned short n = 1;
    _Static_assert(_Generic(+n, unsigned int: 1, default: 0), "promotion to unsigned int");
    assert(+n == 1u);
#endif
#if UINT_MAX == 4294967295u
    assert((1u << 0) == 1u && (1u << 31) == 2147483648u);
#endif
}
