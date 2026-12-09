// Shared provider palette. The dark tone is used for white-text surfaces.
const palettes = {
  'verizon-fios': { primary: '#AD102D', light: '#FDE9ED', dark: '#780E29' },
  'verizon-5g': { primary: '#AD102D', light: '#FDE9ED', dark: '#780E29' },
  'spectrum': { primary: '#0052FF', light: '#e6eeff', dark: '#003bba' },
  'att-fiber': { primary: '#009FDB', light: '#e0f4fc', dark: '#007bad' },
  'frontier': { primary: '#FF0037', light: '#ffe6ec', dark: '#cc002c' },
  'att-air': { primary: '#009FDB', light: '#e0f4fc', dark: '#007bad' },
  'tmobile-fiber': { primary: '#E20074', light: '#fde0ef', dark: '#b5005c' },
  // Kinetic — purple + teal direction
  'kinetic': { primary: '#6A3FB0', light: '#efe9fb', dark: '#0A8E9A' },
  // Optimum brand palette
  'optimum': { primary: '#F66608', light: '#fff1e6', dark: '#002864' },
  'earthlink': { primary: '#009933', light: '#e0f5e8', dark: '#007526' },
  // Brightspeed brand palette (softened gold for better on-page balance)
  'brightspeed': { primary: '#E0B100', light: '#fff6d9', dark: '#1F1F1F' },
  'altafiber': { primary: '#1C3D69', light: '#e5eaf1', dark: '#142d4f' },
  'xfinity': { primary: '#6023E1', light: '#ede6fc', dark: '#4a1bb3' },
  'tmobile-5g': { primary: '#E20074', light: '#fde0ef', dark: '#b5005c' },
  'cox': { primary: '#0D47A1', light: '#e3ecf8', dark: '#09357a' },
  'ziply': { primary: '#00A651', light: '#e0f5ec', dark: '#00803e' },
  'starlink': { primary: '#000000', light: '#f0f0f0', dark: '#000000' },
  'viasat': { primary: '#0066CC', light: '#e0effa', dark: '#004d99' },
  'hughesnet': { primary: '#003366', light: '#e0eaf3', dark: '#002244' },
  'wow': { primary: '#0077C8', light: '#e0f0fa', dark: '#005c9b' },
  'fidium': { primary: '#1B3C6E', light: '#e5eaf2', dark: '#132b4f' },
  'google-fiber': { primary: '#4285F4', light: '#e8f0fe', dark: '#3266c2' },
  'geolinks': { primary: '#00AEEF', light: '#e0f5fd', dark: '#0089bd' },
  'uscellular': { primary: '#1A1A6C', light: '#e5e5f2', dark: '#121250' },
  'mediacom': { primary: '#00529B', light: '#e0edf7', dark: '#003d74' },
  // Astound Broadband — navy blue
  'astound': { primary: '#1B3C7C', light: '#e5eaf3', dark: '#122a58' },
  // Consolidated Communications — blue
  'consolidated-communications': { primary: '#004B8D', light: '#e0eaf4', dark: '#003568' },
  // Lumen — bold red/black brand
  'lumen': { primary: '#CC0000', light: '#fce0e0', dark: '#990000' },
  // Metronet — green
  'metronet': { primary: '#00A651', light: '#e0f5ec', dark: '#007A3D' },
  // Sparklight — blue/teal
  'sparklight': { primary: '#007ABC', light: '#e0f1f9', dark: '#005c8f' },
};
const neutral={primary:'#476078',light:'#edf2f7',dark:'#26394d'};
export function providerPalette(slug){return palettes[slug]||neutral;}
export function providerBrandStyle(slug){const p=providerPalette(slug);const dark=slug==='kinetic'?'#493078':slug==='optimum'?'#9d3900':slug==='ziply'?'#006b38':p.dark;return '--him-provider-accent:'+p.primary+';--him-provider-dark:'+dark+';--him-provider-light:'+p.light;}

export function matchupBrandStyle(path){const pair=path.replace(/\/$/,'').split('/').at(-1).split('-vs-');const alias=s=>s==='verizon'?'verizon-fios':s==='t-mobile-fiber'?'tmobile-fiber':s;return providerBrandStyle(alias(pair[0])).replaceAll('--him-provider-','--him-a-')+';'+providerBrandStyle(alias(pair[1])).replaceAll('--him-provider-','--him-b-');}
