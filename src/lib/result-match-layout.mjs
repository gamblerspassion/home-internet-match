// Choose balanced rows without changing any provider identities or order.
export function matchColumns(n){
 if(n<=1)return 1;if(n<=3)return n;
 if(n===5||n===6||n===9)return 3;
 return 4;
}
