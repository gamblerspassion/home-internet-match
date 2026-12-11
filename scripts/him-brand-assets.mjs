// Generate deterministic raster assets from approved brand artwork. No remote image request.
import sharp from 'sharp';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const publicDir=fileURLToPath(new URL('../public/',import.meta.url));
const p=name=>publicDir+name;
const logo=p('him-logo.webp'),favicon=p('favicon.svg');
for(const [name,size] of [['favicon-48x48.png',48],['apple-touch-icon.png',180],['icon-192.png',192],['icon-512.png',512]]){
 await sharp(favicon,{density:384}).resize(size,size).png().toFile(p(name));
}
const wordmark=await sharp(logo).resize(460,140,{fit:'contain',background:'#ffffff'}).flatten({background:'#ffffff'}).png().toBuffer();
await sharp({create:{width:512,height:512,channels:3,background:'#ffffff'}}).composite([{input:wordmark,top:186,left:26}]).png().toFile(p('him-organization-logo.png'));
const bg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="navy" x2="1" y2="1"><stop stop-color="#0b2449"/><stop offset="1" stop-color="#103e72"/></linearGradient></defs><rect width="1200" height="630" fill="url(#navy)"/><path fill="#075fce" opacity=".25" d="M920 0h280v630H725L1200 120z"/><rect x="62" y="52" width="524" height="156" rx="20" fill="#ffffff"/><g fill="#ffffff" font-family="DejaVu Sans, sans-serif"><text x="62" y="308" font-size="59" font-weight="700">Find your perfect</text><text x="62" y="381" font-size="59" font-weight="700">home internet plan.</text><text x="65" y="448" font-size="29" fill="#dbe9fc">Compare fiber, cable, 5G &amp; satellite.</text><text x="65" y="505" font-size="27" fill="#dbe9fc">Shop by ZIP code. Compare speeds and prices.</text></g><rect x="62" y="554" width="1076" height="4" fill="#76d894"/><text x="65" y="594" fill="#ffffff" font-size="23" font-family="DejaVu Sans, sans-serif">HomeInternetMatch.com</text></svg>`);
const bannerLogo=await sharp(logo).resize(480,116,{fit:'contain',background:'#ffffff'}).flatten({background:'#ffffff'}).png().toBuffer();
await sharp(bg).composite([{input:bannerLogo,top:72,left:84}]).png().toFile(p('him-social.png'));
for(const [name,w,h] of [['him-social.png',1200,630],['him-organization-logo.png',512,512],['favicon-48x48.png',48,48],['apple-touch-icon.png',180,180],['icon-192.png',192,192],['icon-512.png',512,512]]){
 const meta=await sharp(p(name)).metadata();assert.equal(meta.width,w,name);assert.equal(meta.height,h,name);
}
console.log('HIM brand assets verified: 1200x630 social image, square organization logo, and four raster icons.');
