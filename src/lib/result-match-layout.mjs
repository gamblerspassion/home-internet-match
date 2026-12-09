// Choose balanced rows without changing any provider identities or order.
export function matchColumns(n){
 if(n<=1)return 1;if(n<=3)return n;
 if(n===5||n===6||n===9)return 3;
 return 4;
}

/** Distribute the real matches as evenly as possible, retaining source order. */
export function matchRowSizes(n,capacity){if(!Number.isInteger(n)||n<0||!Number.isInteger(capacity)||capacity<1)throw Error('Invalid match layout');if(!n)return [];const rows=Math.ceil(n/capacity),small=Math.floor(n/rows),extra=n%rows;return Array.from({length:rows},(_,i)=>small+(i<extra?1:0));}
