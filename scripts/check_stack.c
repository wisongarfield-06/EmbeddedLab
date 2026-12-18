#include <assert.h>
static int depth, peak;
static int inc(int v) { return v + 1; }
static int calc(int x) { int y=inc(x); return y*2; }
static int sum(int n) {
    ++depth;
    if(depth>peak) peak=depth;
    if(n==1) { --depth; return 1; }
    int rest=sum(n-1);
    --depth;
    return n+rest;
}
static int bump(int v) { return ++v; }
static void set(int *p) { *p=7; }
static int inner(void) { return 1; }
static int outer(void) { int x=5; return x+inner(); }
static int limit(int v) { if(v<0) return 0; return v+1; }
static int sample(void) { int v=12; return v; }
static int diff(int x,int y) { return x-y; }
int main(void) {
    for(int i=1;i<=3;i++){
        peak=0;
        assert(calc(i)==2*(i+1));
        assert(sum(i)==i*(i+1)/2);
        assert(peak==i && depth==0);
    }
    int a=3,b=bump(a);
    assert(a==3 && b==4);
    set(&a);
    assert(a==7 && outer()==6 && limit(-2)==0 && limit(0)==1);
    assert(sample()==12 && diff(5,2)==3);
}
