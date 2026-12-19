/* Reference checks for the explicitly stated teaching ABI only. */
#include <stdint.h>
#include <stddef.h>
#include <stdio.h>
struct A { uint8_t tag; uint32_t id; uint16_t len; };
struct B { uint32_t id; uint16_t len; uint8_t tag; };
struct C { uint8_t tag; uint16_t len; uint32_t id; };
struct D { uint8_t a[3]; uint16_t b; };
struct E { uint16_t a; uint8_t b; };
struct F { uint8_t a; struct E e; uint8_t c; };
_Static_assert(_Alignof(uint32_t)==4 && _Alignof(uint16_t)==2,"different ABI");
_Static_assert(sizeof(struct A)==12 && offsetof(struct A,id)==4 && offsetof(struct A,len)==8,"A");
_Static_assert(sizeof(struct B)==8 && offsetof(struct B,tag)==6,"B");
_Static_assert(sizeof(struct C)==8 && offsetof(struct C,len)==2 && offsetof(struct C,id)==4,"C");
_Static_assert(sizeof(struct D)==6 && offsetof(struct D,b)==4,"D");
_Static_assert(sizeof(struct E)==4 && sizeof(struct F)==8 && offsetof(struct F,c)==6,"nested");
_Static_assert(sizeof(struct A[3])==36 && sizeof(struct A)+offsetof(struct A,id)==16,"stride");
int main(void){puts("host layout matches sample ABI");}
