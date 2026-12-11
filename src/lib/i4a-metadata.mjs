/** Home Internet Match search copy: shopping intent, truthful offers, exact geography. Build-only. */
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {getRouteRecord} from './geographic-routes.mjs';
import {getTemplateMarket,listTemplatePaths} from './template-market.mjs';
import {listRecoveredCityPaths} from './recovered-city-shopping.mjs';
import {getNationalAdvertisedMarket,getStateMarket} from './commercial-market.mjs';
import {supplementalLocalContext,getSupplementalExpansionFamily,expansionStateDirectory} from './supplemental-local.mjs';
import {historicalEditorialGuide} from './historical-editorial-guides.mjs';
import {historicalLocationGuide} from './historical-location-guides.mjs';
import {getSeoDisposition,normalizePath} from './seo-publication.mjs';
import {editorialMigrationActive,readSuccessorMetadata} from './him-article-migration.mjs';
import {reviewedCommercialMetadata} from './him-reviewed-commerce.mjs';
import {supplementalOffers} from './supplemental-catalog.mjs';
import {getSupplementalMarket} from './supplemental-market.mjs';
import {metroNetLegacyPlans} from './metronet-legacy.mjs';
import {dollars,speed,offerRows,strongest,shoppingDescription,priceTitle} from './him-search-hooks.mjs';
const wired=getNationalAdvertisedMarket();
const providers=new Map([...wired,...supplementalOffers()].map(x=>[x.slug,x]));
const label=s=>s.split('-').map(w=>w? w[0].toUpperCase()+w.slice(1):'').join(' ');
const price=p=>Number.isFinite(p?.startingPrice)&&p.startingPrice>0?'$'+p.startingPrice.toFixed(2).replace(/\.00$/,'')+'/mo':null;
const desc=(...sentences)=>sentences.filter(Boolean).join(' ');
const meta=(title,description)=>({title,description});
const staticPages={
 '/': ['Shop Home Internet Plans Near You | Home Internet Match','Find a better home internet plan. Compare prices and speeds from fiber, cable, 5G and satellite providers, then check your ZIP to get connected.'],
 '/providers':['Compare Internet Providers & Home Internet Plans','Shop plans from our internet provider network. Compare monthly rates, speed tiers and connection types before choosing service for your home.'],
 '/internet-providers':['Internet Providers by City, State & ZIP Code','Find your local internet shopping guide. Browse by state, city or ZIP code to compare provider plans and narrow your choices for your home.'],
 '/check-availability':['Check Internet Availability by ZIP Code','Enter your ZIP to compare home internet options, advertised rates and available connection types. Request help checking service at your address.'],
 '/get-connected':['Get Connected | Request Home Internet Service','Choose your internet provider and plan, enter your service address and submit a request. Get help confirming the offer and installation timing.'],
 '/deals':['Home Internet Deals & Plan Offers','Explore advertised internet offers, monthly rates and plan benefits. Compare participating fiber and cable providers before choosing a package.'],
 '/compare':['Compare Internet Plans Side by Side','Compare home internet providers by price, speed, connection type and service terms. Narrow your choices before checking your address.'],
 '/cheap-internet':['Cheap Internet Plans & Affordable Home Wi-Fi','Shop lower-cost home internet options and compare entry-level speeds, monthly charges and payment terms. Find a package that fits your budget.'],
 '/affordable-internet':['Affordable Home Internet | Shop on a Budget','Explore home internet options for a smaller monthly bill. Compare entry-level plans, payment discounts and eligibility-based assistance.'],
 '/best-internet':['Choose the Right Home Internet Plan','Compare internet options for streaming, working from home and busy households. Check prices and speed tiers before selecting a plan.'],
 '/fastest-internet':['High-Speed Internet Plans | Compare Gigabit Options','Explore gigabit and multi-gig home internet plans. Compare advertised speeds, monthly costs and the connection options for your service address.'],
 '/high-speed-internet':['High-Speed Home Internet | Plans & Speeds','Shop faster internet for streaming, video calls and connected devices. Compare fiber and cable plan options and check service in your ZIP.'],
 '/home-internet':['Home Internet Plans | Shop Fiber, Cable & More','Find internet for your household, whether you are moving, switching providers or upgrading. Compare monthly rates and request service.'],
 '/broadband-internet':['Broadband Internet Plans & Connection Types','Learn how broadband reaches your home and compare fiber, cable and other connection types. Explore speed tiers and monthly plan prices.'],
 '/internet-types':['Internet Types Compared | Fiber, Cable, 5G & More','Learn the differences between home internet connections, including speed, equipment and installation. Compare the right technology for your home.'],
 '/wireless-internet':['Wireless Home Internet | Compare 5G & Satellite','Compare Viasat, AT&T Internet Air, T-Mobile Home Internet and Starlink. Explore wireless and satellite plans, equipment and service terms.'],
 '/internet-for':['Home Internet for Your Household | Find a Plan','Compare internet options for renters, families, students, seniors and people working from home. Choose speeds and costs for your needs.'],
 '/low-income-internet':['Low-Income Internet | Assistance & Affordable Plans','Learn about internet assistance eligibility and affordable home internet options. Compare lower-cost plans and check application requirements.'],
 '/no-contract-internet':['No-Contract Internet Plans | Flexible Home Service','Compare home internet plans without annual commitments. Review monthly prices, cancellation terms and equipment requirements before switching.'],
 '/movers':['Moving? Set Up Internet at Your New Home','Plan internet service before moving day. Compare providers for your new ZIP, request service and coordinate installation with your move.'],
 '/quiz':['What Internet Plan Fits Your Home? Take the Quiz','Answer questions about how you use internet at home and compare suitable speed and plan options for your household.'],
 '/coverage-map':['Internet Coverage Map | Explore Provider Service Areas','Explore reported provider footprints and find local internet options. Use your ZIP to narrow the search and check service at your address.'],
 '/disconnected-internet':['Disconnected Internet | Finding Home Service','Explore the challenges of getting broadband and ways to compare service options when your home lacks an internet connection.'],
 '/internet-monopoly-report':['Internet Provider Choice | Local Broadband Report','Explore differences in broadband provider choice and learn how local network options affect households shopping for internet.'],
 '/resources':['Home Internet Shopping Resources & Guides','Find practical guides for choosing internet, comparing speeds, moving, saving on your monthly bill and setting up your home connection.'],
 '/blog':['Internet Shopping Guides, Tips & Plan Comparisons','Read practical home internet guides about providers, prices, speed needs, switching service and setting up Wi-Fi.'],
 '/about':['About Home Internet Match | Home Internet Shopping','Learn about Home Internet Match, our provider comparison service and how we help households explore plans and request internet service.'],
 '/why-us':['Why Shop with Home Internet Match?','Learn how Home Internet Match helps customers compare partner internet plans, review offer details and request service for their home.'],
 '/contact':['Contact Home Internet Match | Customer Support','Contact our team for help with internet plan questions, service requests and next steps.'],
 '/methodology':['How Home Internet Match Compares Internet Plans','Learn how our site uses reported broadband footprints, advertised offers and partner information to present home internet shopping options.'],
 '/privacy':['Privacy Policy | Home Internet Match','Read how Home Internet Match handles personal information, privacy choices and service request data.'],
 '/terms':['Terms of Service | Home Internet Match','Review the terms governing Home Internet Match, our comparison service and customer service requests.'],
};
const blog=new Map();for(const file of readdirSync(resolve('src/content/blog')).filter(f=>f.endsWith('.md'))){const f=readFileSync(resolve('src/content/blog',file),'utf8').split('---')[1];const val=k=>f.match(new RegExp('^'+k+':\\s*(.+)$','m'))?.[1].trim().replace(/^['"]|['"]$/g,'');const t=val('title'),d=val('description');if(t&&d)blog.set('/blog/'+file.slice(0,-3),meta(t.replace(/\s+(?:in|for) 2027\b/g,'').replace(/2027 buyer's guide/g,'buyer’s guide').replace(/2027 guide/g,'buyer’s guide').replace(/\s{2,}/g,' ').trim(),d));}
const categories={guides:['Internet Buying & Setup Guides','Find practical help choosing a provider, comparing plan prices and getting your home connected.'],comparisons:['Internet Provider & Technology Comparisons','Compare connection types, plan costs and speed needs before choosing your next home internet service.'],deals:['Internet Deals Articles & Savings Guides','Explore plan offers, ways to reduce your internet bill and questions to ask before ordering.'],moving:['Moving & Internet Setup Guides','Get ready for moving day with tips for ordering internet, scheduling setup and testing your new connection.'],technology:['Home Internet Technology Explained','Learn how different internet connections work and compare equipment, speeds and installation needs.'],tips:['Home Internet Tips & Troubleshooting','Get practical tips for Wi-Fi, household speed needs and making better use of your internet plan.'],news:['Internet Industry News & Updates','Read updates about broadband and home internet services.']};
// Identical price-first title structure for every geographic market. Keep full geography when needed for uniqueness.
const cityNames=new Map();
for(const path of new Set([...listTemplatePaths('city'),...listRecoveredCityPaths()])){
 const r=getRouteRecord(path);if(!r?.name)continue;
 const key=r.name.toLowerCase(),states=cityNames.get(key)||new Set();states.add(r.state);cityNames.set(key,states);
}
function localMeta(f,place,rows,{provider,zip,area}={}){
 const h=strongest(provider?[provider]:rows,{local:true}),brand=provider?.name;
 const name=place.replace(/, [A-Z]{2}$/,'');
 const location=zip?`${place} (${zip})`:f==='city'&&cityNames.get(name.toLowerCase())?.size===1?name:place;
 const providerName=brand&&`${brand}${/internet|fiber|fios|starlink/i.test(brand)?'':' Internet'}`;
 const base=provider?`${providerName} in ${place}`:zip?`${zip} Internet Providers | ${place}`:area?`${place} Internet`:`${place} Internet Providers`;
 const compact=provider?`${brand} in ${place}`:zip?`${zip} Internet`: `${place} Internet`;
 const lead=provider?`Shop ${providerName} in ${location}`:`Shop the best internet deals in ${location}`;
 return meta(priceTitle(base,h,{compact}),shoppingDescription(lead,h));
}
function providerMeta(p,deals=false){
 const h=strongest([p]),brand=`${p.name}${/internet|fiber|fios|starlink/i.test(p.name)?'':' Internet'}`;
 const base=brand+(deals?' Deals':' Plans');
 const title=priceTitle(base,{...h,text:h.entry?`From ${dollars(h.entry.monthlyPrice)}`:'Plans & Pricing'});
 const lead=deals?`Shop ${brand} deals for new customers`:`Shop ${brand}`;
 return meta(title,shoppingDescription(lead,h));
}
function comparisonMeta(names,path){return meta(`${names.join(' vs. ')} | Plans, Prices & Speeds`,`Compare ${names.join(' and ')} at matching speeds. See monthly rates, plan benefits and which provider offers more for your money.`);}
const nationalOffers=offerRows(wired), low=nationalOffers[0], max=Math.max(...nationalOffers.filter(o=>!o.speedEvidence).map(o=>o.downloadMbps||0));
const noContract=offerRows(wired.filter(p=>/no annual contract/i.test(p.contract||'')))[0];
Object.assign(staticPages,{
 '/': [`Internet Plans Near You — From ${dollars(low.monthlyPrice)}`,`Find your internet match. Plans from ${dollars(low.monthlyPrice)} and speeds up to ${speed(max)} in qualifying areas. Compare providers and shop by ZIP.`],
 '/providers':['Internet Providers — More Speed for Your Money','Compare home internet providers, real monthly prices and speed tiers. Shop fiber, cable, 5G and satellite plans in one place.'],
 '/internet-providers':['Internet Providers Near You — Find Your City & ZIP','Find internet plans where you live. Compare providers, monthly prices and speeds by city, state or ZIP code.'],
 '/check-availability':['What Internet Can You Get? Check Your ZIP','Enter your ZIP to see reported local internet providers, plan prices and speeds. Find a better fit for your home and budget.'],
 '/deals':['Internet Deals — Get More Speed for Less','Compare internet offers, monthly prices, speed upgrades and plan benefits. Find a deal that makes sense for your home.'],
 '/compare':['Compare Internet Providers — Who Gives You More?','Compare internet providers side by side. See prices, speeds, connection types and plan terms before making your next move.'],
 '/cheap-internet':[`Cheap Internet Plans — From ${dollars(low.monthlyPrice)}`,`Shop low-cost home internet plans from ${dollars(low.monthlyPrice)}. Compare prices and speeds to find a plan that fits your budget.`],
 '/affordable-internet':['Pay Less for Home Internet — Affordable Plans','Find affordable internet without paying for speed you do not need. Compare lower-cost plans, monthly prices and assistance options.'],
 '/best-internet':['Best Internet for Your Home? Find Your Perfect Plan','Find the right home internet speed for streaming, working and gaming. Compare real plan prices and choose what fits your household.'],
 '/fastest-internet':[`Fastest Internet Plans — Up to ${speed(max)} Fiber`,`Compare gigabit and multi-gig fiber internet. Explore plans up to ${speed(max)}, monthly prices and providers before you upgrade.`],
 '/high-speed-internet':['High-Speed Internet — Upgrade Your Speed, Not Your Bill','Compare high-speed fiber and cable internet plans, monthly prices and speed tiers for busy households. Find your next upgrade.'],
 '/home-internet':['Home Internet Plans — More Speed, More Choices','Shop home internet by provider, price and speed. Compare fiber, cable, 5G and satellite options for your household.'],
 '/broadband-internet':['Broadband Internet — Find the Right Connection for Less','Compare broadband technologies, speeds and plan prices. See the difference between fiber, cable and wireless internet.'],
 '/internet-types':['Fiber vs. Cable vs. 5G — Which Internet Is Right for You?','Compare internet connection types, speeds, equipment and installation. Find the technology that works for your home.'],
 '/wireless-internet':['Wireless Home Internet — Go Beyond Cable','Compare T-Mobile Home Internet, AT&T Internet Air and Starlink. See monthly prices, speed ranges and equipment before choosing.'],
 '/internet-for':['Internet for Your Home — Get the Speed You Actually Need','Choose internet for your household, from streaming and gaming to remote work and school. Compare speeds and monthly plans.'],
 '/low-income-internet':['Low-Income Internet — Find Lower-Cost Plans','Explore affordable internet plans and assistance programs. Compare entry-level prices and eligibility requirements to lower your bill.'],
 '/no-contract-internet':[`No-Contract Internet — Plans From ${dollars(noContract.monthlyPrice)}`,'Compare flexible home internet plans without annual contracts. Review prices, speeds and cancellation terms before switching.'],
 '/movers':['Moving? Get Internet Set Up Before Moving Day','Compare internet providers at your new ZIP, choose a plan and request installation. Make your move with one less thing to worry about.'],
 '/quiz':['Stop Paying for Speed You Don’t Need — Internet Quiz','Find your recommended internet speed based on your household, devices and budget. Take the quick quiz and compare matching plans.'],
 '/coverage-map':['Who Offers Internet Near You? See the Coverage Map','Explore reported internet provider coverage by state. Choose a provider, view its footprint and check your ZIP for local plans.'],
 '/bill-analyzer':['Paying Too Much for Internet? Compare Your Bill','Enter your monthly internet bill, speed and ZIP to compare local advertised rates. See what a comparable plan could cost.'],
 '/speed-test':['Free Internet Speed Test — Measure Your Connection','Measure download, upload, ping and jitter. Compare wired and Wi-Fi results, understand the numbers and find a plan that fits your household.'],
 '/internet-affordability-index':['Where Is Internet Cheapest in America?','Explore the Home Internet Match affordability index and compare published internet prices across regions. See how local choices affect cost.'],
 '/internet-monopoly-report':['How Much Internet Choice Do Americans Really Have?','See how internet provider choice differs across local broadband markets. Explore reported network competition and find local plans.'],
 '/bill-shock':['Internet Bill Shock? See How to Compare Your Rate','Understand introductory pricing, recurring charges and plan terms. Compare your current internet bill with advertised rates.'],
 '/resources':['Internet Buying Guide — Get More Speed for Less','Use internet shopping tools, speed tests, bill comparisons and guides to choose your next plan with confidence.'],
 '/blog':['Internet Shopping Guides — Compare Plans, Prices & Providers','Shop smarter with internet buying guides, provider comparisons, monthly cost worksheets, speed advice and installation checklists.'],
 '/provider/metronet':[`MetroNet Internet Plans — Legacy Rates From $${metroNetLegacyPlans[0].monthlyPrice}/mo`,`Compare MetroNet’s legacy fiber plans: ${metroNetLegacyPlans.map(p=>`${speed(p.downloadMbps)} for ${dollars(p.monthlyPrice)}`).join(', ')}. Shop current T-Mobile Fiber offers.`],
 '/internet-types/fiber':[`Fiber Internet Plans — Up to ${speed(max)}`, 'Find the fiber plan that fits your home. Compare entry prices, gigabit and multi-gig speeds, and check service in your ZIP.'],
 '/internet-types/cable':['Cable Internet — Compare Gigabit Plans & Prices','See cable internet speed tiers, monthly rates and how cable compares with fiber. Find an internet plan for your household.'],
 '/internet-types/dsl':['DSL Internet — Is It Still Worth Paying For?','Learn how DSL works, compare its limitations and explore fiber, cable or wireless alternatives for your home.'],
 '/internet-types/5g':['5G Home Internet — Cut the Cord on Cable','Compare fixed wireless home internet, typical speed ranges, monthly rates and equipment. Find a wireless alternative.'],
 '/internet-types/satellite':['Satellite Internet — Get Connected Beyond Cable','Explore satellite internet for homes with limited wired options. Compare speeds, plan rates and equipment considerations.'],
 '/internet-types/fixed-wireless':['Fixed Wireless Internet — Another Way to Get Online','Learn how fixed wireless connects your home and compare published plans, speeds and costs with wired alternatives.']
});
Object.assign(staticPages,reviewedCommercialMetadata,{
 '/deals':['Internet Deals Near You — Shop New Customer Offers','Compare eligible new-customer internet deals, monthly plan prices and promotions. Shop fiber, cable, 5G and satellite offers in your ZIP.'],
 '/compare':['Compare Internet Providers — Plans, Prices & Speeds','Compare home internet providers at matching speed tiers. Review advertised rates and plan terms, then choose an option for your address.'],
 '/wireless-internet':['Wireless Internet Plans — Shop 5G & Satellite','Compare Viasat, T-Mobile Home Internet, AT&T Internet Air and Starlink. Shop monthly prices, equipment, speeds and service terms.'],
 '/movers':['Moving? Shop Internet for Your New Address','Compare fiber, cable, 5G and satellite plans for your new home. Choose a provider and request your preferred installation date.'],
 '/cheap-internet':[`Cheap Internet Under $50 — Plans From ${dollars(low.monthlyPrice)}`,'Compare home internet offers at $50 or less in qualifying markets. Shop advertised speeds, monthly rates and equipment terms by ZIP.'],
 '/resources':['Internet Buying Resources — Compare, Save & Switch','Use plan comparisons, bill analysis, speed tests and installation guides to choose the right internet plan for your home.']
});
// Commercial landing pages use the same price source as their shopping cards.
const national=strongest([...wired,...supplementalOffers()]);
const fiber=strongest(wired.map(p=>({...p,offers:p.offers.filter(o=>o.technology==='fiber')})));
const budget=strongest([...wired,...supplementalOffers()].map(p=>({...p,offers:p.offers.filter(o=>o.monthlyPrice>0&&o.monthlyPrice<50)})));
const marketTitle=(base,h)=>priceTitle(base,{...h,text:h.entry?'From '+dollars(h.entry.monthlyPrice):'Plans & Deals'});
Object.assign(staticPages,{
 '/':[priceTitle('Internet Providers in Your Area',national),shoppingDescription('Shop the best home internet deals',national)],
 '/deals':[marketTitle('Best Internet Deals & Promotions',national),'Discover special offers for new internet customers, introductory discounts and service credits from leading providers. Order online in minutes.'],
 '/cheap-internet':[marketTitle('Cheap Internet Plans Under $50',budget),shoppingDescription('Shop internet deals under $50/mo',budget)],
 '/movers':[marketTitle('Internet Service for Your New Home',national),'Shop new-customer internet deals for your new home. Choose your speed, order online and request installation before move-in day.'],
 '/internet-types/fiber':[priceTitle('Fiber Internet Providers',fiber),shoppingDescription('Shop fiber internet',fiber)]
});
// Keep inherited title mappings intact; independent articles supply their own titles.
if(editorialMigrationActive){for(const p of readSuccessorMetadata())blog.set(p.path,meta(p.title,p.description));}
export function internet4AllMetadata(input,fallback={}){
 const path=normalizePath(input), family=getSeoDisposition(path)?.family, slug=path.split('/').at(-1);
 if(staticPages[path])return meta(...staticPages[path]);if(blog.has(path))return blog.get(path);if(path.startsWith('/blog/category/')&&categories[slug])return meta(...categories[slug]);
 if(getSupplementalExpansionFamily(path)){
  const c=supplementalLocalContext(path),p=c.provider;
  if(c.location)return localMeta(c.family,c.family==='provider-state'||c.family==='state'?c.location:`${c.name}, ${c.st}`,p?[p]:[...c.wired,...c.options],{provider:p});
  if(c.family==='comparison')return comparisonMeta(c.options.map(o=>o.name),path);
  if(p)return providerMeta(p,c.family==='deals-provider');
 }
 if(family==='cheap-state'){const state=expansionStateDirectory().find(x=>x.state===slug.toUpperCase()||x.name.toLowerCase().replace(/\s+/g,'-')===slug);const st=state?.name||label(slug),market=state?getStateMarket(state.state):null;const h=strongest((market?.providers??[]).map(p=>({...p,offers:p.offers.filter(o=>o.monthlyPrice>0&&o.monthlyPrice<50)})),{local:true});return meta(priceTitle(`Cheap Internet in ${st}`,h),shoppingDescription(`Shop affordable internet deals in ${st}`,h));}
 const r=getRouteRecord(path);if(r&&['city','neighborhood','zip','state','provider-city','provider-state'].includes(family)){
  const m=getTemplateMarket(path);if(m){const p=family.startsWith('provider-')?m.providers[0]:null;const place=family.endsWith('state')?label(slug):family==='neighborhood'?`${m.name}, ${getRouteRecord(r.parent)?.name||m.name}, ${r.state}`:`${m.name}, ${r.state}`;return localMeta(family,place,!family.startsWith('provider-')&&['city','neighborhood','zip'].includes(family)?[...m.providers,...getSupplementalMarket(m.zipCodes)]:m.providers,{provider:p,zip:family==='zip'?r.market:null,area:family==='neighborhood'});}
 }
 if((family==='provider'||family==='deals-provider')&&providers.has(slug)){const p=providers.get(slug);return providerMeta(p,family==='deals-provider');}
 if(family==='comparison'||family==='historical-comparison'){const h=historicalEditorialGuide(path),names=h?h.options.map(o=>o.name):r.identity.split('|').map(x=>providers.get(x==='verizon'?'verizon-fios':x==='t-mobile-fiber'?'tmobile-fiber':x)?.name||label(x));return comparisonMeta(names,path);}
 if(family==='historical-provider'){const h=historicalEditorialGuide(path);if(h){const n=h.options[0].name;return meta(`${n}${/internet/i.test(n)?'':' Internet'} — Is It Right for Your Home?`,`Review ${n} connection options and service considerations. Compare the technology and plan terms for your household before checking availability.`);}}
 if(family==='historical-location'){const h=historicalLocationGuide(path);if(h)return meta(`Find Home Internet in ${h.name}, ${h.state}`,`Shopping for internet near ${h.name}, ${h.state}? Use your service ZIP to explore local connections and compare plan choices for your household.`);}
 return meta(String(fallback.title||label(slug)||'Home Internet Match'),String(fallback.description||`Explore ${label(slug).toLowerCase()} and home internet shopping information from Home Internet Match.`));
}
