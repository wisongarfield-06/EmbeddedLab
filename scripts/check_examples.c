#include <assert.h>
#include <string.h>
#include <stddef.h>
static int step(void){static int n=0;return ++n;}
int main(void){
 int a[]={8,13,21}, b[]={3,6,9},*p=b+1, c[8],d[5];
 assert(a[2]==21 && p[1]==9 && &c[6]-&c[2]==4 && sizeof d/sizeof d[0]==5);
 char s[]="A\0B", t[]="ABCD";
 assert(strlen("SPI")==3 && sizeof "SPI"==4 && strlen(s)==1 && sizeof s==4 && s[2]=='B');
 memmove(t+1,t,3);
 assert(!strcmp(t,"AABC"));
 struct Frame {char tag;int len;};
 union U {char raw[8];int n;};
 assert(offsetof(struct Frame,tag)==0 && offsetof(struct Frame,len)>0 && sizeof(union U)>=8);
 assert(step()==1 && step()==2);
 int ready=0,count=0,i=7;
 (void)(ready && ++count);
 (void)sizeof(i++);
 assert(count==0 && i==7);
}
