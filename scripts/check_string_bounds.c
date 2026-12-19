/* C11 host checks. Never call a string function on unterminated data. */
#include <assert.h>
#include <stdio.h>
#include <string.h>

static void receive(char *buf, size_t cap) {
    memset(buf, '#', cap);
    memcpy(buf, "UART", 4);
    assert(!memchr(buf, 0, cap));
    if (4 < cap) {
        buf[4] = 0;
        assert(strlen(buf) == 4);
        if (cap == 6) assert(buf[5] == '#');
    }
}

int main(void) {
    char rx[4] = "UART", fit[5], extra[6];
    assert(sizeof rx == 4 && !memchr(rx, 0, sizeof rx));
    receive(rx, sizeof rx);
    receive(fit, sizeof fit);
    receive(extra, sizeof extra);
    char a[6] = "OK";
    assert(a[5] == 0 && strlen(a) == 2);
    a[1] = 0;
    assert(strlen(a) == 1 && sizeof a == 6);
    char d[5] = "AB";
    strncat(d, "CDE", 2);
    assert(strcmp(d, "ABCD") == 0);
    char t[5] = "####";
    strncpy(t, "OK", 4);
    assert(t[2] == 0 && t[3] == 0);
    char full[3];
    strncpy(full, "SPI", 3);
    assert(!memchr(full, 0, 3));
    char out[4];
    assert(snprintf(out, sizeof out, "%s", "UART") == 4);
    assert(strcmp(out, "UAR") == 0);
    char raw[4] = {'A','B','C','D'};
    assert(snprintf(out, sizeof out, "%.3s", raw) == 3);
    assert(strcmp(out, "ABC") == 0);
    char packet[6] = {'O','K','!','X',0,0};
    assert(!memchr(packet, 0, 3) && strlen(packet) == 4);
}
