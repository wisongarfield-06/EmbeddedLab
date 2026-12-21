"""Compile only the site's model solutions, never a learner draft."""
import json,subprocess,tempfile
from pathlib import Path
tasks=json.loads((Path(__file__).resolve().parents[1]/'content/writing.json').read_text())
assert len(tasks)==10
code='#include <stddef.h>\n#include <assert.h>\n#include <string.h>\n'
for t in tasks:
    code+=t['signature']+' {\n'+t['solution']+'\n}\n'
code+="""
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
  return 0;
}
"""
with tempfile.TemporaryDirectory() as tmp:
    for opt in ['-O0','-O2']:
        subprocess.run(['gcc','-std=c11','-pedantic-errors','-Wall','-Wextra','-Werror','-fsanitize=undefined','-fno-sanitize-recover=all',opt,'-x','c','-','-o','check'],input=code,cwd=tmp,text=True,check=True)
        subprocess.run(['./check'],cwd=tmp,check=True)
        print(opt,'10 reference functions and 2058 movement combinations passed')
