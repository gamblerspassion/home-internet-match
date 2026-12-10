/** Home Internet Match buying advice; commercial facts remain in the provider registry. */
const copy={
  "tmobile-fiber": {
    "description": "Start with the wired T-Mobile Fiber offer for your home, then decide whether the next speed tier is worth the difference in your monthly bill. Check mobile-account savings separately from the standalone internet rate.",
    "benefit": "Compare the cost of stepping up from the entry fiber tier without changing providers.",
    "check": "Confirm this is an optical Fiber installation, not a cellular Home Internet gateway; verify AutoPay and any mobile discount."
  },
  "frontier": {
    "description": "Frontier Fiber is worth comparing when replacing an older connection or sending substantial files from home. Choose a tier by the work you need to finish, rather than paying for transfer capacity your devices cannot use.",
    "benefit": "Compare available fiber tiers for large transfers and shared household use.",
    "check": "If moving from Frontier copper service, confirm the installation and any effect on existing telephone service."
  },
  "kinetic": {
    "description": "Kinetic Fiber can be a practical upgrade for a household moving away from a copper connection. Start with the least expensive suitable fiber package and assess the ongoing bill before selecting a higher tier.",
    "benefit": "A lower fiber tier may meet the needs of a household replacing DSL without requiring a gigabit subscription.",
    "check": "Check whether a fiber order is available at your property and whether phone or monitored equipment needs separate arrangements."
  },
  "att-fiber": {
    "description": "Shop AT&T Fiber by looking at the internet-only charge first, then the combined cost of home internet and mobile service if a discount applies. Compare the actual upload tier with what your household uses today.",
    "benefit": "Evaluate standalone fiber pricing alongside any qualifying wireless-account savings.",
    "check": "Request the actual rate for your address with and without mobile discounts; confirm gateway and upload specifications."
  },
  "brightspeed": {
    "description": "When considering Brightspeed Fiber, establish whether the optical connection is ready for an installation at your property. Compare the quoted entry and higher tiers around your household budget and service start date.",
    "benefit": "Choose among the available fiber tiers once the property is ready for service.",
    "check": "If nearby construction is still in progress, verify installation readiness before ending your current connection."
  },
  "verizon-fios": {
    "description": "For Verizon Fios, compare the monthly price you qualify for with the extra cost of moving to a higher-speed package. Existing optical equipment and the router matter when selecting a faster tier.",
    "benefit": "Compare the available Fios speed tiers while keeping the qualifying monthly discount separate.",
    "check": "Confirm the optical terminal, router and any activation arrangements for the speed you select."
  },
  "spectrum": {
    "description": "Spectrum offers cable and fiber products in its advertised catalog. Choose using the exact address-specific connection type, upload capacity and price; a faster download headline alone does not settle which package is best.",
    "benefit": "Compare the available download tiers without automatically paying for the highest package.",
    "check": "The 2 Gig offer is market-dependent; verify network type, gateway capability and upload rate."
  },
  "optimum": {
    "description": "The first question when shopping Optimum is whether the quoted service uses an optical line or coaxial cable. That distinction helps you assess upload performance, installation and the cost of moving to a larger package.",
    "benefit": "Compare the appropriate fiber or cable package for the connection at your home.",
    "check": "Verify the technology, post-discount monthly charge and any price-guarantee terms on the exact quote."
  },
  "xfinity": {
    "description": "Evaluate Xfinity by the full recurring household bill, not download speed alone. For a cable or fiber quote, compare equipment, data conditions and upload capacity along with the effect of changing any bundled services.",
    "benefit": "Compare internet-only pricing with the total cost of keeping or changing existing bundles.",
    "check": "Ask which network and data terms apply at your address, including gateway charges and upload speed."
  }
};
export function independentProviderEditorial(p){
 const c=copy[p.slug];if(!c)return p;
 const max=Math.max(0,...p.plans.map(o=>o.speed||0));
 const speed=max>=1000?(max/1000)+" Gbps":max+" Mbps";
 return {...p,description:c.description,pros:[...(p.contract?[p.contract]:[]),...(max?["Catalog includes download tiers reaching "+speed+"."]:[]),c.benefit],cons:[c.check]};
}
