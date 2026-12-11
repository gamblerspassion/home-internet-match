/** Home Internet Match search copy: shopping intent, truthful offers, exact geography. Build-only. */
import {readFileSync,readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {getRouteRecord} from './geographic-routes.mjs';
import {getTemplateMarket,listTemplatePaths} from './template-market.mjs';
import {listRecoveredNeighborhoodPaths} from './recovered-neighborhood-shopping.mjs';
import {getNationalAdvertisedMarket,getStateMarket} from './commercial-market.mjs';
import {supplementalLocalContext,getSupplementalExpansionFamily,expansionStateDirectory} from './supplemental-local.mjs';
import {historicalEditorialGuide} from './historical-editorial-guides.mjs';
import {historicalLocationGuide} from './historical-location-guides.mjs';
import {getSeoDisposition,normalizePath} from './seo-publication.mjs';
import {editorialMigrationActive,readSuccessorMetadata} from './him-article-migration.mjs';
import {reviewedCommercialMetadata} from './him-reviewed-commerce.mjs';
import {supplementalOffers} from './supplemental-catalog.mjs';
import {getSupplementalMarket} from './supplemental-market.mjs';
import {partnerPromotion} from './partner-promotion-refresh.mjs';
import {guideCommercialOptions} from './guide-commercial-options.mjs';
import {dollars,speed,offerRows,strongest,shoppingDescription,priceTitle} from './him-search-hooks.mjs';
const wired=getNationalAdvertisedMarket();
const providers=new Map([...wired,...supplementalOffers()].map(x=>[x.slug,x]));
const label=s=>s.split('-').map(w=>w? w[0].toUpperCase()+w.slice(1):'').join(' ');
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
// Keep full city/state identity. For an overlong neighborhood title, omit the
// parent city only when that neighborhood name is unique within its state.
const neighborhoodNames=new Map();
for(const path of new Set([...listTemplatePaths('neighborhood'),...listRecoveredNeighborhoodPaths()])){
 const r=getRouteRecord(path);if(!r?.name)continue;
 const key=r.name.toLowerCase()+'|'+r.state;neighborhoodNames.set(key,(neighborhoodNames.get(key)??0)+1);
}
function localMeta(f,place,rows,{provider,zip,area,neighborhood,state}={}){
 const h=strongest(provider?[provider]:rows,{local:true}),brand=provider?.name;
 const location=zip?`${place} (${zip})`:place;
 const providerName=brand&&`${brand}${/internet|fiber|fios|starlink/i.test(brand)?'':' Internet'}`;
 const base=provider?`${providerName} in ${place}`:zip?`${zip} Internet Providers | ${place}`:area?`${place} Internet`:`${place} Internet Providers`;
 const conciseBrand=brand==='T-Mobile Home Internet'?'T-Mobile Home Internet':brand;
 const compact=provider?`${conciseBrand} in ${place}`:zip?`${zip} Internet`:`${place} Internet`;
 const alternatives=[];
 if(area&&neighborhood&&state&&neighborhoodNames.get(neighborhood.toLowerCase()+'|'+state)===1)alternatives.push(`${neighborhood}, ${state} Internet`);
 if(brand==='T-Mobile Home Internet')alternatives.push(`T-Mobile 5G in ${place}`);
 const lead=provider?`Shop ${providerName} in ${location}`:`Shop the best internet deals in ${location}`;
 return meta(priceTitle(base,h,{compact,alternatives}),shoppingDescription(lead,h));
}
function providerMeta(p,deals=false){
 const h=strongest([p]),brand=`${p.name}${/internet|fiber|fios|starlink/i.test(p.name)?'':' Internet'}`;
 const base=brand+(deals?' Deals':' Plans');
 const title=priceTitle(base,{...h,text:h.entry?`From ${dollars(h.entry.monthlyPrice)}`:'Plans & Pricing'});
 const promo=partnerPromotion(p.slug),today=new Date().toISOString().slice(0,10);
 const twoMonths=promo&&promo.reviewBy>=today&&p.promotions?.some(o=>o.headline===promo.headline)&&/two months of service on us/i.test(promo.headline);
 if(twoMonths&&h.max){
  const offer=deals?`Eligible new customers can get two months of ${brand} service on us. Shop speeds up to ${speed(h.max)} and order online in minutes.`:`Shop ${brand} with speeds up to ${speed(h.max)} and two months of service on us for eligible new customers. Order online in minutes.`;
  return meta(title,offer);
 }
 const wirelessCopy={
  'starlink':deals?'Explore Starlink residential satellite internet offers. Compare speed tiers, monthly rates and equipment costs for your home.':'Shop Starlink satellite internet for homes beyond the cable or fiber network. Compare residential plans, monthly rates and equipment.',
  'viasat':deals?'Explore Viasat introductory rates for new customers, unlimited high-speed data options and professional installation. Order online in minutes.':'Get connected beyond the cable network with Viasat satellite internet. Explore unlimited high-speed data options and professional installation.',
  'att-air':deals?'Shop AT&T Internet Air with unlimited data, an included All-Fi Hub and simple self-setup. Order online in minutes.':'Get home internet without a cable or fiber line. Shop AT&T Internet Air with unlimited data and an included All-Fi Hub.',
  'tmobile-5g':deals?'Shop T-Mobile Home Internet with unlimited data options, included gateway equipment and eligible mobile-line savings. Order online in minutes.':'Shop T-Mobile Home Internet with unlimited data options and an included gateway. Enjoy simple home setup and order online in minutes.'
 };
 if(wirelessCopy[p.slug])return meta(title,wirelessCopy[p.slug]);
 const order=p.slug!=='starlink';
 const lead=deals?`Shop ${brand} deals`:`Shop ${brand}`;
 return meta(title,shoppingDescription(lead,h,{order,comma:false}));
}
function comparisonMeta(names,path){
 const a=names[0],b=names[1];
 const pair=names.join(' vs. ');const title=pair+' | Plans, Prices & Speeds';return meta(title.length<=65?title:pair+' | Plans & Prices',`Choosing between ${a} and ${b}? Compare monthly prices, download speeds and plan benefits before you switch.`);
}
const nationalOffers=offerRows(wired), low=nationalOffers[0], max=Math.max(...nationalOffers.filter(o=>!o.speedEvidence).map(o=>o.downloadMbps||0));
const noContract=offerRows(wired.filter(p=>/no annual contract/i.test(p.contract||'')))[0];

Object.assign(staticPages,reviewedCommercialMetadata,{
  "/providers": [
    "Compare Internet Providers | Plans, Prices & Speeds",
    "Compare leading internet providers in one place. Explore the latest advertised rates, speeds and special offers before you order."
  ],
  "/internet-providers": [
    "Internet Providers by City, State & ZIP Code",
    "Find internet providers where you live. Explore local prices, available speeds and new-customer deals across thousands of cities and ZIP codes."
  ],
  "/check-availability": [
    "Internet Availability by ZIP Code | Find Providers",
    "Enter your ZIP code to discover local internet providers, compare advertised prices and speeds, and shop offers for your home."
  ],
  "/get-connected": [
    "Order Home Internet Online | Get Connected",
    "Choose your provider and internet plan, enter your service address and request your preferred installation date. Submit your order online."
  ],
  "/compare": [
    "Compare Internet Plans | Prices, Speeds & Offers",
    "See how leading providers stack up at matching speeds. Compare monthly rates, service benefits and new-customer deals in one place."
  ],
  "/affordable-internet": [
    "Affordable Home Internet | Lower Your Monthly Bill",
    "Explore lower-cost internet, payment discounts and assistance programs. Find options that fit your household budget."
  ],
  "/best-internet": [
    "Best Home Internet Plans | Find the Right Speed",
    "Find internet for streaming, gaming, remote work and busy households. Compare speeds, prices and service benefits before you order."
  ],
  "/high-speed-internet": [
    "High-Speed Internet Plans | Shop Gigabit & Multi-Gig",
    "Upgrade your home internet for smoother streaming, faster downloads and connected devices. Explore gigabit speeds and new-customer deals."
  ],
  "/home-internet": [
    "Home Internet Plans | Shop New-Customer Deals",
    "Setting up service or ready to switch? Shop home internet offers, explore faster speeds and choose a plan for your household."
  ],
  "/broadband-internet": [
    "Broadband Internet Providers | Plans & Pricing",
    "Explore broadband internet options, from wired networks to wireless service. Compare monthly rates, download speeds and installation options."
  ],
  "/internet-types": [
    "Internet Types Compared | Fiber, Cable, 5G & More",
    "See how fiber, cable, DSL, 5G and satellite compare on speed, reliability, cost and installation. Choose the right connection for your home."
  ],
  "/internet-for": [
    "Internet Plans for Every Household | Find Your Fit",
    "Shop internet for gamers, students, remote workers, seniors and busy families. Find speeds and monthly rates suited to your household."
  ],
  "/low-income-internet": [
    "Low-Income Internet | Affordable Plans & Assistance",
    "Explore affordable internet options, Lifeline and provider assistance programs. See how qualifying households may lower their monthly bill."
  ],
  "/quiz": [
    "How Much Internet Speed Do I Need? Take the Quiz",
    "Answer a few questions about your devices, streaming, gaming and work habits. Find a recommended speed and explore matching internet plans."
  ],
  "/coverage-map": [
    "Internet Coverage Map | Explore Provider Service Areas",
    "Explore reported broadband coverage across the country. See which providers serve different markets and find internet options in your ZIP."
  ],
  "/disconnected-internet": [
    "Need Internet at Home? Explore Your Options",
    "Find out why some homes lack broadband and explore wired, wireless and satellite connections that may serve your area."
  ],
  "/internet-affordability-index": [
    "Internet Affordability Index | Compare Regional Prices",
    "Explore how published internet prices and provider choices differ across the country. See how location influences the cost of home internet."
  ],
  "/internet-monopoly-report": [
    "Internet Provider Competition | Local Broadband Report",
    "Explore where households have more broadband choices and where competition is limited. See how provider availability differs across markets."
  ],
  "/bill-shock": [
    "Internet Bill Went Up? Find Out Why & Compare Rates",
    "Understand expiring promotions, equipment charges and recurring fees. Compare your current internet bill with advertised rates before switching."
  ],
  "/resources": [
    "Internet Shopping Tools & Guides | Compare, Save & Switch",
    "Test your internet speed, compare your monthly bill and explore installation guides. Get the information you need before ordering service."
  ],
  "/blog": [
    "Internet Buying Guides | Prices, Speeds & Savings",
    "Explore practical advice on internet providers, monthly costs, switching service, speed needs and installation. Make your next order count."
  ],
  "/switch": [
    "Switch Internet Providers | Shop Better Deals",
    "Ready for faster internet or a lower bill? Shop new-customer offers and request installation before canceling your current service."
  ],
  "/bill-analyzer": [
    "Internet Bill Analyzer | Compare Your Monthly Rate",
    "See how your current internet bill compares with advertised local offers at similar speeds. Discover where you could save before you switch."
  ],
  "/speed-test": [
    "Free Internet Speed Test | Download, Upload & Ping",
    "Test your internet speed in seconds. Measure download, upload, latency and jitter to see how your connection performs."
  ],
  "/internet-types/dsl": [
    "DSL Internet Alternatives | Upgrade Your Connection",
    "Ready to replace slow DSL? Explore fiber, cable, 5G and satellite alternatives, with faster speeds and new-customer offers."
  ],
  "/internet-types/fixed-wireless": [
    "Fixed Wireless Internet | Connect Without Cable",
    "Explore home internet that does not require a new cable or fiber line. Compare monthly prices, gateway equipment and setup options."
  ],
  "/internet-for/seniors": [
    "Internet for Seniors | Shop Affordable Home Plans",
    "Stay connected with family, stream your favorite shows and browse online. Explore affordable internet, equipment and installation options."
  ],
  "/internet-for/low-income": [
    "Affordable Internet for Low-Income Households",
    "Shop lower-cost home internet and learn whether you qualify for Lifeline or provider assistance. Find options that fit a tight monthly budget."
  ],
  "/internet-for/rural": [
    "Rural Internet Providers | Shop 5G & Satellite",
    "Live outside the cable or fiber network? Explore satellite, 5G home internet and available wired service. Compare prices and installation options."
  ],
  "/internet-for/gaming": [
    "Best Internet for Gaming | Fast Downloads & Low Lag",
    "Shop fiber and cable internet for online gaming, large downloads and live streaming. Compare speeds, upload capacity and monthly prices."
  ],
  "/internet-for/streaming": [
    "Best Internet for Streaming | Shop Fast Home Plans",
    "Stream movies, sports and TV across multiple devices. Find the speed your household needs and compare monthly prices before ordering."
  ],
  "/internet-for/apartments": [
    "Internet for Apartments | Shop Move-In Deals",
    "Set up internet for your apartment or switch to a better offer. Compare providers, monthly rates and installation options for your unit."
  ],
  "/internet-for/students": [
    "Internet for Students | Affordable Home Plans",
    "Stay connected for online classes, assignments and shared housing. Shop affordable internet and compare monthly costs and equipment."
  ],
  "/internet-for/work-from-home": [
    "Best Internet for Working From Home | Shop Fast Plans",
    "Shop internet for video meetings, cloud apps and large file uploads. Compare fiber and cable speeds and monthly rates for your home office."
  ],
  "/internet-for/large-households": [
    "Internet for Large Households | Shop Gigabit Plans",
    "Keep the whole household connected while everyone streams, games or works online. Compare higher-speed internet and monthly prices."
  ],
  "/internet-for/smart-home": [
    "Internet for Smart Homes | Shop Fast Connections",
    "Keep cameras, doorbells, smart devices and everyday Wi-Fi connected. Compare upload speeds, internet prices and equipment options."
  ],
  "/switch/spectrum-alternatives": [
    "Spectrum Internet Alternatives | Shop New-Customer Deals",
    "Ready to switch from Spectrum? Explore fiber, cable and 5G alternatives for a lower monthly bill, faster uploads or a different connection."
  ],
  "/switch/xfinity-alternatives": [
    "Xfinity Internet Alternatives | Find a Better Deal",
    "Shop alternatives to Xfinity for faster uploads, a lower bill or a different network. Compare replacement plans before you cancel service."
  ],
  "/switch/att-alternatives": [
    "AT&T Internet Alternatives | Shop Replacement Plans",
    "Explore alternatives to AT&T Fiber, older wired service and Internet Air. Compare monthly prices, speeds and new-customer offers."
  ],
  "/switch/cox-alternatives": [
    "Cox Internet Alternatives | Shop Better Internet Deals",
    "Explore fiber, cable and wireless alternatives to Cox. Compare advertised rates, speeds and new-customer offers before you switch."
  ],
  "/switch/frontier-alternatives": [
    "Frontier Internet Alternatives | Compare & Switch",
    "Ready to replace DSL or switch fiber providers? Shop competing internet offers and compare monthly costs, speeds and service benefits."
  ]
});
// Dynamic commercial prices are derived from the same offers shown on each destination.
const national=strongest([...wired,...supplementalOffers()]);
const catalog=JSON.parse(readFileSync(resolve('src/data/providers.json'),'utf8')).providers;
const budget=strongest(catalog.map(p=>({...p,plans:p.plans.filter(o=>typeof o.promoPrice==='number'&&o.promoPrice>0&&o.promoPrice<=50)})));
const guideHook=slug=>strongest(guideCommercialOptions(slug).options.map(p=>({...p,offers:p.offers.filter(o=>p.startingPrice!==null&&o.monthlyPrice>=p.startingPrice)})));
const fiber=guideHook('fiber'),cable=guideHook('cable'),wireless=guideHook('5g'),satellite=guideHook('satellite');
const marketTitle=(base,h)=>priceTitle(base,{...h,text:h.entry?'From '+dollars(h.entry.monthlyPrice):'Plans & Pricing'});
Object.assign(staticPages,{
 '/':[priceTitle('Internet Providers in Your Area',national),shoppingDescription('Shop the best home internet deals',national)],
 '/deals':[marketTitle('Best Internet Deals & Promotions',national),'Discover special offers for new internet customers, introductory discounts and service credits from leading providers. Order online in minutes.'],
 '/cheap-internet':[budget.entry?'Cheap Internet Plans | Starting at '+dollars(budget.entry.monthlyPrice):'Cheap Internet Plans | Shop Affordable Offers',`Lower your monthly internet bill with affordable plans${budget.max?', speeds up to '+speed(budget.max):''}${budget.savings?' and new-customer savings':''}. Order online in minutes.`],
 '/movers':[marketTitle('Internet Service for Your New Home',national),'Shop new-customer internet deals for your new home. Choose your speed, order online and request installation before move-in day.'],
 '/internet-types/fiber':[priceTitle('Fiber Internet Providers',fiber),`Upgrade to fiber internet${fiber.max?' with speeds up to '+speed(fiber.max):''}. Enjoy fast uploads and explore new-customer offers. Order online in minutes.`],
 '/internet-types/cable':[marketTitle('Cable Internet Providers',cable),'Shop cable internet from Spectrum, Xfinity and Optimum. Compare advertised speeds and monthly rates, then explore special offers for new customers.'],
 '/internet-types/5g':[marketTitle('5G Home Internet Plans',wireless),'Shop T-Mobile Home Internet and AT&T Internet Air. Explore unlimited data options, included gateway equipment and simple home setup.'],
 '/internet-types/satellite':[marketTitle('Satellite Internet Plans',satellite),'Shop satellite internet from Viasat and Starlink. Explore service beyond traditional wired networks, monthly prices and installation options.'],
 '/wireless-internet':['Wireless Internet Plans | Shop 5G & Satellite','Explore home internet without a new cable line. Compare 5G and satellite monthly rates, data options, equipment and new-customer offers.'],
 '/fastest-internet':[`Fastest Internet Plans | Speeds Up to ${speed(max)}`,'Shop gigabit and multi-gig internet for gaming, streaming, large downloads and connected homes. Compare prices and new-customer offers.'],
 '/no-contract-internet':[`No-Contract Internet | Plans From ${dollars(noContract.monthlyPrice)}`,'Shop home internet without an annual service commitment. Compare monthly rates, speeds and cancellation terms before you order.'],
 '/provider/metronet':[`MetroNet Internet | Legacy Plans & T-Mobile Fiber`,`Explore MetroNet’s legacy fiber rates and current T-Mobile Fiber offers. Compare speeds and monthly prices before choosing your next plan.`]
});
// Keep inherited title mappings intact; independent articles supply their own titles.
if(editorialMigrationActive){for(const p of readSuccessorMetadata())blog.set(p.path,meta(p.title,p.description));}
// Shorten only metadata; preserve the reviewed article content and URL.
for(const [path,title] of Object.entries({'/blog/earthlink-network-and-billing':'EarthLink Internet | Compare Fiber & Wireless Alternatives','/blog/internet-assistance-eligibility':'Low-Income Internet: Who Qualifies for Assistance?','/blog/switch-spectrum-to-verizon-fios':'Switch From Spectrum to Verizon Fios | Plans From $30/mo'})){if(blog.has(path))blog.set(path,{...blog.get(path),title});}
export function internet4AllMetadata(input,fallback={}){
 const path=normalizePath(input), family=getSeoDisposition(path)?.family, slug=path.split('/').at(-1);
 if(staticPages[path])return meta(...staticPages[path]);if(blog.has(path))return blog.get(path);if(path.startsWith('/blog/category/')&&categories[slug])return meta(...categories[slug]);
 if(getSupplementalExpansionFamily(path)){
  const c=supplementalLocalContext(path),p=c.provider;
  if(c.location)return localMeta(c.family,c.family==='provider-state'||c.family==='state'?c.location:`${c.name}, ${c.st}`,p?[p]:[...c.wired,...c.options],{provider:p});
  if(c.family==='comparison')return comparisonMeta(c.options.map(o=>o.name),path);
  if(p)return providerMeta(p,c.family==='deals-provider');
 }
 if(family==='cheap-state'){const state=expansionStateDirectory().find(x=>x.state===slug.toUpperCase()||x.name.toLowerCase().replace(/\s+/g,'-')===slug);const st=state?.name||label(slug),market=state?getStateMarket(state.state):null;const h=strongest((market?.providers??[]).map(p=>({...p,offers:p.offers.filter(o=>o.monthlyPrice>0&&o.monthlyPrice<=55)})),{local:true});return meta(priceTitle(`Cheap Internet in ${st}`,h),shoppingDescription(`Shop affordable internet deals in ${st}`,h));}
 const r=getRouteRecord(path);if(r&&['city','neighborhood','zip','state','provider-city','provider-state'].includes(family)){
  const m=getTemplateMarket(path);if(m){const p=family.startsWith('provider-')?m.providers[0]:null;const place=family.endsWith('state')?label(slug):family==='neighborhood'?`${m.name}, ${getRouteRecord(r.parent)?.name||m.name}, ${r.state}`:`${m.name}, ${r.state}`;return localMeta(family,place,!family.startsWith('provider-')&&['city','neighborhood','zip'].includes(family)?[...m.providers,...getSupplementalMarket(m.zipCodes)]:m.providers,{provider:p,zip:family==='zip'?r.market:null,area:family==='neighborhood',neighborhood:m.name,state:r.state});}
 }
 if((family==='provider'||family==='deals-provider')&&providers.has(slug)){const p=providers.get(slug);return providerMeta(p,family==='deals-provider');}
 if(family==='comparison'||family==='historical-comparison'){const h=historicalEditorialGuide(path),names=h?h.options.map(o=>o.name):r.identity.split('|').map(x=>providers.get(x==='verizon'?'verizon-fios':x==='t-mobile-fiber'?'tmobile-fiber':x)?.name||label(x));return comparisonMeta(names,path);}
 if(family==='historical-provider'){const h=historicalEditorialGuide(path);if(h){const n=h.options[0].name;const specific={
 'altafiber':['altafiber Internet | Fioptics Plans & Alternatives','Explore altafiber Fioptics, upload speeds and equipment costs. Compare fiber service with other internet options for your home.'],
 'consolidated-communications':['Consolidated Communications | Fidium Brand Transition','Learn how Consolidated Communications is transitioning to Fidium. Review your existing service, account terms and home internet alternatives.'],
 'fidium':['Fidium Fiber Internet | Plans & Alternatives','Explore Fidium fiber, symmetrical speeds and equipment costs. Compare monthly rates and other fiber options before switching.'],
 'geolinks':['GeoLinks Internet | Fixed Wireless & Alternatives','Explore GeoLinks fixed wireless service, antenna installation and equipment requirements. Compare other internet options for your home.'],
 'lumen':['Lumen Internet | Consumer Service Changes','Learn what Lumen’s consumer fiber sale means for existing customers. Explore the provider transition and residential internet alternatives.'],
 'mediacom':['Mediacom Internet | Xtream & Bolt Alternatives','Explore Mediacom Xtream wired internet and Bolt fixed wireless. Compare data terms, equipment and other connections before switching.'],
 'verizon':['Verizon Home Internet | Fios vs. 5G Home','Explore the differences between Verizon Fios and cellular home internet. Compare connection types, coverage and available Fios offers.']
 };return specific[slug]?meta(...specific[slug]):meta(n+' | Internet Options & Alternatives','Explore '+n+' service, connection types and installation requirements. Compare internet options for your home.');}}
 if(family==='historical-location'){const h=historicalLocationGuide(path);if(h)return meta(`Find Home Internet in ${h.name}, ${h.state}`,`Shopping for internet near ${h.name}, ${h.state}? Use your service ZIP to explore local connections and compare plan choices for your household.`);}
 return meta(String(fallback.title||label(slug)||'Home Internet Match'),String(fallback.description||`Explore ${label(slug).toLowerCase()} and home internet shopping information from Home Internet Match.`));
}
