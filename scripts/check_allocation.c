/* C11 host checks. Inject failures instead of exhausting memory. */
#include <assert.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>

#ifdef TRACK_BLOCKS
/* Link with -Wl,--wrap=malloc,--wrap=calloc,--wrap=realloc,--wrap=free
   and -fno-builtin. Nonzero sizes only. */
static size_t blocks;
void *__real_malloc(size_t);
void *__real_calloc(size_t, size_t);
void *__real_realloc(void *, size_t);
void __real_free(void *);
void *__wrap_malloc(size_t size) {
    void *p = __real_malloc(size);
    if (p) ++blocks;
    return p;
}
void *__wrap_calloc(size_t n, size_t size) {
    void *p = __real_calloc(n, size);
    if (p) ++blocks;
    return p;
}
void *__wrap_realloc(void *p, size_t size) {
    assert(size > 0);
    int fresh = !p;
    void *tmp = __real_realloc(p, size);
    if (tmp && fresh) ++blocks;
    return tmp;
}
void __wrap_free(void *p) {
    if (p) {
        assert(blocks > 0);
        --blocks;
    }
    __real_free(p);
}
#endif

enum path { SUCCESS, GROW_FAIL, FIRST_FAIL };
static unsigned run(enum path path) {
    unsigned char *p = path == FIRST_FAIL ? NULL : malloc(4);
    if (!p) {
        assert(path == FIRST_FAIL);
        return 0;
    }
#ifdef TRACK_BLOCKS
    assert(blocks == 1);
#endif
    memcpy(p, "UART", 4);
    unsigned char *tmp = path == GROW_FAIL ? NULL : realloc(p, 6);
    unsigned capacity = 4;
    if (tmp) {
        p = tmp;
        capacity = 6;
        p[4] = 0;
        p[5] = 0;
    } else {
        assert(path == GROW_FAIL);
    }
    assert(memcmp(p, "UART", 4) == 0);
    free(p);
    p = NULL;
    free(p);
    return capacity;
}

static void check_balance(void) {
#ifdef TRACK_BLOCKS
    assert(blocks == 0);
#endif
}

int main(void) {
    assert(run(SUCCESS) == 6);
    check_balance();
    assert(run(GROW_FAIL) == 4);
    check_balance();
    assert(run(FIRST_FAIL) == 0);
    check_balance();
    unsigned char *bytes = calloc(4, sizeof *bytes);
    assert(bytes);
    for (size_t i = 0; i < 4; ++i) assert(bytes[i] == 0);
    free(bytes);
    int *a = NULL;
    size_t count = 3;
    assert(count <= SIZE_MAX / sizeof *a);
    a = malloc(count * sizeof *a);
    assert(a);
    a[2] = 7;
    assert(a[2] == 7);
    free(a);
    check_balance();
}
