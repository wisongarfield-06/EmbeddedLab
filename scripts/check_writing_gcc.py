"""Compile only the site's model solutions, never a learner draft."""
import json,subprocess,tempfile
from pathlib import Path
tasks=json.loads((Path(__file__).resolve().parents[1]/'content/writing.json').read_text())
assert len(tasks)==30
code='#include <stddef.h>\n#include <assert.h>\n#include <string.h>\n'
code+='typedef struct Node { int value; struct Node *next; } Node;\n'
for t in tasks:
    code+=t['signature']+' {\n'+t['solution']+'\n}\n'
code+=r"""
int main(void) {
  unsigned char a[6],b[6],c[6];
  size_t count=0;
  for (size_t cap=0;cap<=5;cap++)
    for (size_t n=0;n<=6;n++)
      for (size_t src=0;src<=6;src++)
        for (size_t dst=0;dst<=6;dst++) {
          memcpy(a,"ABCDE",6); memcpy(b,a,6);
          int ok=src+n<=cap && dst+n<=cap;
          if(ok) memmove(b+dst,b+src,n);
          assert(move_region(a,cap,dst,src,n)==ok);
          assert(!memcmp(a,b,6));
          count++;
        }
  assert(count==2058);
  assert(!move_region(a,5,(size_t)-1,0,1));
  for(size_t n=0;n<=5;n++){
    memcpy(a,"ABACA",6); memcpy(b,"12345",6); memcpy(c,b,6);
    assert(copy_bytes(b,5,a,n)); memcpy(c,a,n); assert(!memcmp(b,c,6));
    assert(fill_bytes(b,5,-1,n)); memset(c,-1,n); assert(!memcmp(b,c,6));
    assert(compare_bytes(a,a,n)==0);
    if(n)assert(compare_bytes(a,b,n)<0 && compare_bytes(b,a,n)>0);
    assert(first_byte(a,n,'A')==0 && first_byte(a,n,'Z')==n);
    assert(last_byte(a,n,'A')==(n==5?4:n>=3?2:0));
    assert(last_byte(a,n,'Z')==n);
    reverse_bytes(a,n);
    for(size_t j=0;j<n;++j)assert(a[j]=="ABACA"[n-1-j]);
    reverse_bytes(a,n);assert(!memcmp(a,"ABACA",6));
    assert(remove_byte(a,n,'A')==n/2 && !memcmp(a,"BC",n/2));
    memcpy(a,"ABACA",6);memcpy(b,"12345",6);
    assert(append_bytes(b,5,5-n,a,n));assert(!memcmp(b+5-n,a,n));
    memcpy(b,"12345",6);swap_bytes(a,b,n);
    assert(!memcmp(a,"12345",n)&&!memcmp(b,"ABACA",n));
  }
  memcpy(a,"ABCDE",6);
  assert(!copy_bytes(a,4,b,5)&&!fill_bytes(a,4,9,5));
  assert(!append_bytes(a,5,6,b,0)&&!append_bytes(a,5,4,b,2));
  assert(!memcmp(a,"ABCDE",6));
  char raw[3]={'A','B','C'},d[8];
  const char *src="ABC";
  assert(field_len(raw,3)==3 && field_len(raw,0)==0);
  assert(field_len("AB",3)==2 && field_len("",1)==0);
  assert(text_len("A\0B")==1 && text_len("")==0);
  assert(find_char(src,'B')==src+1 && find_char(src,0)==src+3);
  assert(find_char(src,'Z')==NULL && find_char("ABA",'A')[1]=='B');
  assert(text_cmp("\xff","\x01")==1 && text_cmp("AB","ABC")==-1);
  assert(text_cmp("","")==0 && text_cmp("a","a")==0);
  assert(prefix_cmp("AB","AC",1)==0 && prefix_cmp("AB","AC",2)==-1);
  assert(prefix_cmp("A","B",0)==0 && prefix_cmp("a","a",6)==0);
  assert(prefix_cmp("\xff","\x01",1)==1);
  for(size_t cap=0;cap<=6;cap++){
    memset(d,'X',sizeof d);
    assert(text_copy(d,cap,src)==(cap>=4));
    if(cap>=4)assert(!strcmp(d,src));else assert(!memcmp(d,"XXXXXXXX",8));
    assert(d[cap]=='X');
    memset(d,'X',sizeof d);
    assert(text_clip(d,cap,src)==3);
    if(cap){size_t k=cap>3?3:cap-1;assert(!memcmp(d,src,k) && d[k]==0);}
    assert(d[cap]=='X');
    memcpy(d,"AB\0XXXXX",8);
    assert(text_join(d,cap,"CD")== (cap>=5));
    if(cap>=5)assert(!strcmp(d,"ABCD"));else assert(!memcmp(d,"AB\0XXXXX",8));
  }
  assert(!text_join(raw,3,"")&&!memcmp(raw,"ABC",3));
  assert(text_copy(d,1,"") && !d[0] && text_join(d,1,""));
  text_reverse(d); assert(!d[0]); strcpy(d,"A"); text_reverse(d);assert(!strcmp(d,"A"));
  strcpy(d,"ABCD");text_reverse(d);assert(!strcmp(d,"DCBA"));
  strcpy(d,"A\nB\r\n");assert(strip_eol(d)==3&&!strcmp(d,"A\nB"));
  strcpy(d,"\r\n");assert(strip_eol(d)==0&&!d[0]);
  strcpy(d,"A ");assert(strip_eol(d)==2&&!strcmp(d,"A "));
  for (size_t n=0;n<=12;++n) {
    Node a[13]={0};
    for(size_t i=0;i<n;i++) a[i]=(Node){(int)(i%3), i+1<n?a+i+1:NULL};
    Node *p=n?a:NULL;
    assert(node_count(p)==n && middle(p)==(n?a+n/2:NULL));
    assert(!has_cycle(p)&&!from_end(p,0)&&!from_end(p,n+1));
    for(size_t k=1;k<=n;k++) assert(from_end(p,k)==a+n-k);
    assert(find_node(p,2)==(n>2?a+2:NULL)&&!find_node(p,-1));
    Node *r=reverse(p);
    for(size_t i=n;i;i--){assert(r==a+i-1); r=r->next;}
    assert(!r && reverse(n?a+n-1:NULL)==p);
    Node *q=push_front(p,a+n);
    assert(q==a+n && pop_front(&q)==a+n && !a[n].next && q==p);
    assert(!detach(&q,-1)&&q==p);
    for(size_t i=0;i<n;i++){
      assert(a[i].next==(i+1<n?a+i+1:NULL)&&a[i].value==(int)(i%3));
      a[n-1].next=a+i; assert(has_cycle(p)); a[n-1].next=NULL;
    }
    if(n>=2)assert(detach(&q,1)==a+1&&!a[1].next&&a->next==(n>2?a+2:NULL));
    if(n)assert(detach(&q,0)==a&&!a->next&&q==(n>2?a+2:NULL));
    if(!n)assert(!pop_front(&q));
  }
  Node a3={3,NULL},a1={1,&a3},b2={2,NULL},b1={1,&b2};
  assert(!merge_sorted(NULL,NULL)&&merge_sorted(NULL,&b1)==&b1);
  assert(merge_sorted(&a1,&b1)==&a1&&a1.next==&b1&&b1.next==&b2&&b2.next==&a3&&!a3.next);
  /* All pairs of nondecreasing lists of length 0..4 over {0,1,2}.
     Build the expected pointer order by value, then input, then index. */
  int pairs=0;
  for(int left=0;left<125;left++) for(int right=0;right<125;right++){
    Node lists[2][4]={0};
    int sizes[2]={0};
    int valid=1;
    for(int side=0;side<2;side++){
      int mask=side?right:left;
      for(int value=0;value<3;value++,mask/=5){
        int copies=mask%5;
        if(sizes[side]+copies>4){ valid=0;break; }
        while(copies--){
          int i=sizes[side]++;
          lists[side][i].value=value;
          if(i)lists[side][i-1].next=&lists[side][i];
        }
      }
    }
    if(!valid)continue;
    Node *ordered=merge_sorted(sizes[0]?lists[0]:NULL,sizes[1]?lists[1]:NULL);
    for(int v=0;v<3;v++)for(int side=0;side<2;side++)for(int j=0;j<sizes[side];j++){
      if(lists[side][j].value!=v)continue;
      assert(ordered==&lists[side][j]);
      ordered=ordered->next;
    }
    assert(!ordered);
    ++pairs;
  }
  assert(pairs==1225);
  return 0;
}
"""
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror','-fsanitize=undefined','-fno-sanitize-recover=all',opt,'-x','c','-','-o','check'],input=code,cwd=tmp,text=True,check=True)
        subprocess.run(['./check'],cwd=tmp,check=True)
        print(opt,'30 reference functions, 1225 stable merges and 2058 movement combinations passed')
