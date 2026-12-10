import {articleMigration,editorialMigrationActive} from './him-article-migration.mjs';
export const relatedArticleSlugs=Object.freeze({
  "att-fiber-speed-tier-cost": [
    "switch-spectrum-to-att-fiber",
    "check-fiber-at-your-address",
    "prepare-for-fiber-installation"
  ],
  "internet-mobile-bundle-cost": [
    "compare-internet-promotions",
    "reduce-monthly-internet-cost",
    "calculate-first-year-internet-cost"
  ],
  "compare-internet-promotions": [
    "calculate-first-year-internet-cost",
    "internet-cancellation-terms",
    "internet-mobile-bundle-cost"
  ],
  "internet-for-low-lag-gaming": [
    "diagnose-slow-home-wifi",
    "calculate-household-internet-speed",
    "fiber-or-cable-for-your-household"
  ],
  "streaming-bandwidth-budget": [
    "calculate-household-internet-speed",
    "diagnose-slow-home-wifi",
    "internet-plans-under-50"
  ],
  "home-office-internet-reliability": [
    "fiber-or-cable-for-your-household",
    "diagnose-slow-home-wifi",
    "test-fixed-wireless-at-home"
  ],
  "reduce-monthly-internet-cost": [
    "internet-plans-under-50",
    "calculate-first-year-internet-cost",
    "compare-internet-promotions"
  ],
  "internet-plans-under-50": [
    "internet-assistance-eligibility",
    "calculate-first-year-internet-cost",
    "reduce-monthly-internet-cost"
  ],
  "replace-slow-dsl": [
    "check-fiber-at-your-address",
    "rural-internet-address-options",
    "prepare-for-fiber-installation"
  ],
  "earthlink-network-and-billing": [
    "fiber-or-cable-for-your-household",
    "calculate-first-year-internet-cost",
    "internet-shopping-checklist"
  ],
  "prepare-for-fiber-installation": [
    "check-fiber-at-your-address",
    "internet-moving-day-timeline",
    "calculate-household-internet-speed"
  ],
  "check-fiber-at-your-address": [
    "prepare-for-fiber-installation",
    "fiber-or-cable-for-your-household",
    "rural-internet-address-options"
  ],
  "fiber-or-cable-for-your-household": [
    "check-fiber-at-your-address",
    "calculate-household-internet-speed",
    "home-office-internet-reliability"
  ],
  "frontier-fiber-plan-selection": [
    "prepare-for-fiber-installation",
    "check-fiber-at-your-address",
    "compare-internet-promotions"
  ],
  "calculate-household-internet-speed": [
    "streaming-bandwidth-budget",
    "home-office-internet-reliability",
    "internet-for-low-lag-gaming"
  ],
  "internet-shopping-checklist": [
    "calculate-first-year-internet-cost",
    "calculate-household-internet-speed",
    "internet-cancellation-terms"
  ],
  "apartment-internet-address-check": [
    "internet-moving-day-timeline",
    "internet-cancellation-terms",
    "internet-plans-under-50"
  ],
  "rural-internet-address-options": [
    "compare-satellite-home-internet",
    "test-fixed-wireless-at-home",
    "replace-slow-dsl"
  ],
  "internet-assistance-eligibility": [
    "internet-plans-under-50",
    "reduce-monthly-internet-cost",
    "calculate-first-year-internet-cost"
  ],
  "calculate-first-year-internet-cost": [
    "compare-internet-promotions",
    "internet-cancellation-terms",
    "internet-plans-under-50"
  ],
  "internet-moving-day-timeline": [
    "apartment-internet-address-check",
    "prepare-for-fiber-installation",
    "internet-cancellation-terms"
  ],
  "internet-cancellation-terms": [
    "internet-moving-day-timeline",
    "compare-internet-promotions",
    "calculate-first-year-internet-cost"
  ],
  "optimum-fiber-or-cable": [
    "fiber-or-cable-for-your-household",
    "calculate-first-year-internet-cost",
    "prepare-for-fiber-installation"
  ],
  "compare-satellite-home-internet": [
    "rural-internet-address-options",
    "test-fixed-wireless-at-home",
    "internet-cancellation-terms"
  ],
  "spectrum-speed-upgrade-cost": [
    "switch-spectrum-to-att-fiber",
    "switch-spectrum-to-verizon-fios",
    "calculate-household-internet-speed"
  ],
  "switch-spectrum-to-att-fiber": [
    "att-fiber-speed-tier-cost",
    "spectrum-speed-upgrade-cost",
    "prepare-for-fiber-installation"
  ],
  "tmobile-home-internet-plan-selection": [
    "test-fixed-wireless-at-home",
    "internet-mobile-bundle-cost",
    "rural-internet-address-options"
  ],
  "fios-speed-and-equipment": [
    "switch-spectrum-to-verizon-fios",
    "prepare-for-fiber-installation",
    "check-fiber-at-your-address"
  ],
  "switch-spectrum-to-verizon-fios": [
    "fios-speed-and-equipment",
    "spectrum-speed-upgrade-cost",
    "prepare-for-fiber-installation"
  ],
  "diagnose-slow-home-wifi": [
    "calculate-household-internet-speed",
    "internet-for-low-lag-gaming",
    "home-office-internet-reliability"
  ],
  "test-fixed-wireless-at-home": [
    "tmobile-home-internet-plan-selection",
    "rural-internet-address-options",
    "compare-satellite-home-internet"
  ]
});
export const providerArticleSlugs=Object.freeze({
  "att-fiber": [
    "att-fiber-speed-tier-cost",
    "switch-spectrum-to-att-fiber",
    "prepare-for-fiber-installation"
  ],
  "frontier": [
    "frontier-fiber-plan-selection",
    "replace-slow-dsl",
    "prepare-for-fiber-installation"
  ],
  "kinetic": [
    "replace-slow-dsl",
    "internet-plans-under-50",
    "check-fiber-at-your-address"
  ],
  "brightspeed": [
    "rural-internet-address-options",
    "check-fiber-at-your-address",
    "prepare-for-fiber-installation"
  ],
  "verizon-fios": [
    "fios-speed-and-equipment",
    "switch-spectrum-to-verizon-fios",
    "prepare-for-fiber-installation"
  ],
  "spectrum": [
    "spectrum-speed-upgrade-cost",
    "switch-spectrum-to-att-fiber",
    "switch-spectrum-to-verizon-fios"
  ],
  "optimum": [
    "optimum-fiber-or-cable",
    "fiber-or-cable-for-your-household",
    "calculate-first-year-internet-cost"
  ],
  "xfinity": [
    "fiber-or-cable-for-your-household",
    "reduce-monthly-internet-cost",
    "internet-cancellation-terms"
  ],
  "tmobile-fiber": [
    "check-fiber-at-your-address",
    "calculate-household-internet-speed",
    "prepare-for-fiber-installation"
  ],
  "viasat": [
    "compare-satellite-home-internet",
    "rural-internet-address-options",
    "internet-cancellation-terms"
  ],
  "starlink": [
    "compare-satellite-home-internet",
    "rural-internet-address-options",
    "test-fixed-wireless-at-home"
  ],
  "att-air": [
    "test-fixed-wireless-at-home",
    "rural-internet-address-options",
    "internet-cancellation-terms"
  ],
  "tmobile-5g": [
    "tmobile-home-internet-plan-selection",
    "test-fixed-wireless-at-home",
    "internet-mobile-bundle-cost"
  ]
});
const bySuccessor=new Map();
for(const row of articleMigration.entries){const slug=row.to.split('/')[2];if(!bySuccessor.has(slug))bySuccessor.set(slug,row);}
export function providerArticleLinks(slug){
 return (providerArticleSlugs[slug]??[]).map(s=>{
  const row=bySuccessor.get(s);if(!row)throw Error('Unknown provider article '+s);
  return {href:editorialMigrationActive?row.to:row.from,title:row.title};
 });
}
