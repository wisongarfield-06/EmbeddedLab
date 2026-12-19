/* Use GCC -m32/-m64 -ffreestanding -c with EXPECT_PTR=4/8.
   The sizeof-array-argument warning is expected and is the lesson. */
#ifndef EXPECT_PTR
#define EXPECT_PTR sizeof(int *)
#endif
_Static_assert(sizeof(int)==4, "exercise assumes four-byte int");
static int bytes(int a[4]) {
    _Static_assert(sizeof a == EXPECT_PTR, "adjusted parameter");
    return sizeof a;
}
static int count(int a[]) { return sizeof a / sizeof a[0]; }
static void edit(int a[]) { ++a; *a=7; }
static void set(int a[const 4]) { a[0]=9; }
static int row(int m[][3]) {
    _Static_assert(sizeof m == EXPECT_PTR, "row pointer");
    _Static_assert(sizeof *m == 12, "row stride");
    int (*next)[3]=m+1;
    return next-m==1 && (*next)[0]==12;
}
static int whole(int (*p)[4]) { return sizeof *p; }
static int use(int a[static 4]) { return a[3]; }
static void clear_n(int *p, unsigned n) {
    for(unsigned i=0;i<n;++i) p[i]=0;
}
int main(void){
    int v[4]={3,6,9,12}, m[2][3]={{3,6,9},{12,15,18}}, ten[10]={0};
    _Static_assert(sizeof v == 16 && sizeof m == 24, "caller sizes");
    if(bytes(v)!=EXPECT_PTR || count(ten)!=EXPECT_PTR/4 || !row(m)) return 1;
    edit(v);
    if(v[0]!=3 || v[1]!=7 || whole(&v)!=16 || use(v)!=12) return 2;
    set(v);
    if(v[0]!=9) return 3;
    int buffer[5]={1,2,3,4,5};
    clear_n(buffer+2,3);
    return buffer[1]!=2 || buffer[2]!=0 || buffer[4]!=0;
}
