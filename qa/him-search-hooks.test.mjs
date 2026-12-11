import test from 'node:test';import assert from 'node:assert/strict';
import {strongest,benefits,priceTitle,shoppingDescription} from '../src/lib/him-search-hooks.mjs';
import {providerCardMetrics} from '../src/lib/offer-speed.mjs';
const plan=(monthlyPrice,downloadMbps,extra={})=>({monthlyPrice,downloadMbps,technology:'fiber',...extra});
const rows=(...offers)=>[{name:'Test Provider',slug:'test',offers}];
test('same lowest rate as card at all price points, independent maximum speed',()=>{
 for(const price of [24.99,29.99,30,35,55,79.99]){
 const r=rows(plan(price,100),plan(price+100,8000));const h=strongest(r);
 assert.equal(h.entry.monthlyPrice,providerCardMetrics(r[0]).price);assert.equal(h.text,'Plans From $'+price+'/mo');assert.equal(h.max,8000);
 }});
test('expired, historical, unpriced and invalid speeds excluded',()=>{
 const h=strongest(rows(plan(1,8000,{historicalPrice:true}),plan(2,8000,{offerExpiration:'2000-01-01'}),plan(null,8000),plan(50,300,{technology:'5g',speedEvidence:{kind:'typical-range',maxMbps:498}}),plan(39.99,200,{technology:'satellite',speedEvidence:{kind:'network-baseline',burstMbps:200}}),plan(40,100,{technology:'dsl'})));
 assert.equal(h.text,'Plans From $39.99/mo');assert.equal(h.max,0);
});
test('select-market offers stay distinct from regional examples',()=>{
 const h=strongest(rows(plan(20,8000,{priceScope:'regional-example'}),plan(29.99,200,{priceScope:'select-market'})),{local:true});
 assert.equal(h.text,'Plans From $29.99/mo');assert.deepEqual(benefits(h),['Plans from $29.99/mo in select areas.','Compare speeds up to 200 Mbps.']);
});
test('approved city copy when benefits are present',()=>{
 const h=strongest(rows(plan(29.99,200,{features:['Unlimited data'],priceNote:'New-customer promotional rate'}),plan(120,8000)));
 assert.equal(priceTitle('Dallas, TX Internet Providers',h),'Dallas, TX Internet Providers | Plans From $29.99/mo');
 assert.equal(shoppingDescription('Shop the best internet deals in Dallas',h),'Shop the best internet deals in Dallas, with speeds up to 8 Gig, unlimited data and special savings for new customers. Order online in minutes.');
});
test('never invent benefits or price when no evidence exists',()=>{
 const h=strongest(rows());assert.equal(h.text,'Plans & Deals');assert.equal(h.max,0);assert.equal(h.unlimited,false);assert.equal(h.savings,false);assert.equal(shoppingDescription('Shop internet',h,{order:false}),'Shop internet.');
});
test('price remains primary in long geographic titles',()=>{
 const h=strongest(rows(plan(55,5000)));assert.match(priceTitle('A Very Long Geographic Place Name, TX Internet Providers',h,{compact:'A Very Long Geographic Place Name, TX Internet'}),/\$55\/mo$/);
});

test('single benefit flows without an unnecessary comma',()=>{const h=strongest(rows(plan(55,5000)));assert.equal(shoppingDescription('Shop fiber internet',h),'Shop fiber internet with speeds up to 5 Gig. Order online in minutes.');});

test('provider copy omits the unnecessary introductory comma',()=>{const h=strongest(rows(plan(35,5000,{priceNote:'New-customer offer'})));assert.equal(shoppingDescription('Shop AT&T Fiber',h,{comma:false}),'Shop AT&T Fiber with speeds up to 5 Gig and special savings for new customers. Order online in minutes.');});

test('compact title preserves the complete name where possible',()=>{const h=strongest(rows(plan(29.99,5000)));assert.equal(priceTitle('Brookfield Manor Mobile Home Park, Huntington Beach, CA Internet',h,{alternatives:['Brookfield Manor Mobile Home Park, CA Internet']}),'Brookfield Manor Mobile Home Park, CA Internet | From $29.99/mo');});
test('long descriptions drop optional hooks rather than truncate place names',()=>{const h=strongest(rows(plan(29.99,200,{features:['Unlimited data'],priceNote:'New-customer promotional rate'})));const lead='Shop the best internet deals in Capitol City Recreational Vehicle and Mobile Home Park, Sacramento, CA';const d=shoppingDescription(lead,h);assert.equal(d.startsWith(lead),true);assert.equal(d.length<=155,true);});
