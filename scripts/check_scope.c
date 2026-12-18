/* C11 examples. Do not read an uninitialized automatic object. */
#include <assert.h>
int tick(void) {
    int a=0;
    static int b=0;
    ++a; ++b;
    return a+b;
}
int plain(void) {
    int a=0,b=0;
    ++a; ++b;
    return a+b;
}
int mode=3;
void set(int mode) { ++mode; }
int f(int n) {
    int saved=n;
    static int visits;
    ++visits;
    if(n>0) f(n-1);
    else assert(visits==3);
    return saved;
}
int *slot(void) {
    static int value=7;
    return &value;
}
int main(void) {
    assert(tick()==2);
    assert(tick()==3);
    assert(plain()==2);
    assert(plain()==2);
    int x=8;
    { int x=2; x+=3; assert(x==5); }
    assert(x==8);
    x=4;
    int *p=&x;
    { int x=9; ++*p; assert(x==9); }
    assert(x==5);
    set(9);
    assert(mode==3);
    static int b;
    assert(b==0);
    x=7;
    { assert(x==7); int x=2; assert(x==2); }
    int i=8, sum=0;
    for(int i=0;i<3;++i) { int n=0; sum+=++n; }
    assert(i==8 && sum==3);
    assert(f(2)==2);
    *slot()=12;
    assert(*slot()==12);
}
