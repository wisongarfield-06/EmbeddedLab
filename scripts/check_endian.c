/* Assemble explicit protocol bytes, without unaligned integer loads. */
#include <assert.h>
#include <limits.h>
#include <stdint.h>
#include <stdio.h>
#include <string.h>
_Static_assert(CHAR_BIT == 8, "8-bit bytes required");

static uint32_t decode(const unsigned char *p, unsigned width, int little) {
    uint32_t n = 0;
    for (unsigned i=0; i<width; i++)
        n = (n << 8) | p[little ? width-1-i : i];
    return n;
}
static void roundtrip(uint32_t x, unsigned width) {
    unsigned char data[5] = {0};
    for (int little=0; little<=1; little++) {
        for (unsigned i=0; i<width; i++)
            data[1+(little ? i : width-1-i)] = (unsigned char)(x >> (8*i));
        assert(decode(data+1,width,little) == x);
    }
}
int main(void) {
    const unsigned char packet[] = {0x78,0x56,0x34,0x12};
    assert(decode(packet,4,1)==0x12345678u);
    assert(decode(packet,4,0)==0x78563412u);
    for (uint32_t i=0; i<=UINT16_MAX; i++) roundtrip(i,2);
    const uint32_t cases[]={0,0x80000000u,0x12345678u,0x80000001u,UINT32_MAX};
    for (unsigned i=0; i<sizeof cases/sizeof cases[0]; i++) roundtrip(cases[i],4);
    uint32_t native;
    memcpy(&native,packet,sizeof native);
    printf("Native copy %08lx, both protocol orders passed\n",(unsigned long)native);
}
