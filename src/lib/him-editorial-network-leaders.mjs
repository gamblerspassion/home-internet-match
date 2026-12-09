/** Presentation-only selection. Each displayed row is one exact reporting record. */
export function editorialNetworkLeaders(records){
 const valid=records.filter(r=>Array.isArray(r)&&Number.isFinite(r[4])&&r[4]>=0&&r[4]<=100);
 const ranked=[...valid].sort((a,b)=>b[4]-a[4]||String(a[0]).localeCompare(String(b[0])));
 return ['fiber','cable','fixed_wireless','satellite','dsl'].map(t=>ranked.find(r=>r[3]===t)).filter(Boolean);
}
