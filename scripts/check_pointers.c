#include <assert.h>
#include <stddef.h>

int main(void) {
    for (int i=0; i<4; ++i) {
        int a[] = {3,6,9,12};
        int *p = a+i;
        int x = *p++;
        assert(x==3*(i+1) && p-a==i+1);
        if (p != a+4) x=*p;
        assert(x==(i==3 ? 12 : 3*(i+2)));
        p=a+4;
        x=p-(a+i);
        assert(x==4-i);
        p--;
        x=*p;
        assert(x==12);
        p=a+i;
        x=(*p)++;
        assert(x==3*(i+1) && p-a==i && *p==x+1);
        if (p != a+4) x=*p;
        assert(x==3*(i+1)+1);
    }
    int a[]={3,6,9,12};
    int *p=a+1,*end=a+4;
    assert(end-p==3 && end[-1]==12 && *(a+3)==12);
    p++;
    assert(*p==9 && p[-1]==6);
    assert((a+1)-(a+3)==-2);
    int m[2][2]={{3,6},{9,12}};
    int (*row)[2]=m;
    assert(row[1][0]==9 && (*(row+1))[0]==9);
}
