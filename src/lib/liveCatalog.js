import { PRICES_2027, beforeNewPrices } from '../data/prices2027.js';
import { CATALOG_EN } from '../data/catalogEn.js';
export const CATALOG_API = 'https://api.dvision.com.ua';
// Next year's price in the same shape as `price`, until that date arrives (Kyiv time).
export function futurePrice(id, variants, format, language='uk', prices=PRICES_2027, now=new Date()) {
  const next=prices[id];
  if(next===undefined || !beforeNewPrices(now))return undefined;
  if(typeof next==='number')return format(next*100);
  const tiers=variants.filter(v=>next[v.cableLengthM]!==undefined).map(v=>[`${v.cableLengthM} ${language==='uk'?'м':'m'}`,format(next[v.cableLengthM]*100)]);
  return tiers.length?tiers:undefined;
}
export async function loadCatalog(fetchImpl = fetch) {
  const response = await fetchImpl(`${CATALOG_API}/catalog`,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('catalog_unavailable');
  const data=await response.json();
  if(data.version!==2 || !Array.isArray(data.items))throw new Error('catalog_unavailable');
  return data;
}
// Tag text per stock status, so every language shows the same status.
export const STATUS_TAGS = {
  uk: { 'in-stock': 'В наявності', 'out-of-stock': 'Розпродано', preorder: 'Передзамовлення' },
  en: { 'in-stock': 'In stock', 'out-of-stock': 'Sold out', preorder: 'Pre-order' },
};
export function catalogItems(data, language='uk', fallbackEn=CATALOG_EN) {
  const format = minor => `${(minor/100).toLocaleString(language==='uk'?'uk-UA':'en-US',{maximumFractionDigits:2})} ${language==='uk'?'грн':'UAH'}`;
  return (data?.items || []).map(item=>{
    const uk=item.content.uk,en=item.content.en?.name ? item.content.en : fallbackEn[item.id];
    const content=language==='en' && en?.name ? {...uk,...en} : uk;
    // The stock status is set once, on the Ukrainian entry; an out-of-date English entry must not override it.
    const tagStatus=uk.tagStatus || content.tagStatus;
    const soldOut=tagStatus==='out-of-stock';
    const tag=uk.tag ? (STATUS_TAGS[language==='en'?'en':'uk'][tagStatus] || content.tag || uk.tag) : content.tag;
    const variants=item.variants;
    const variable=variants.some(v=>v.cableLengthM!==undefined);
    const netPrices = Object.fromEntries(variants.filter(v => v.netPriceMinor > 0).map(v => [
      v.cableLengthM === undefined ? "single" : `${v.cableLengthM} ${language === "uk" ? "м" : "m"}`, format(v.netPriceMinor)
    ]));
    return {...content,tag,tagStatus,soldOut,netPrices,language,id:item.id,displayGroup:item.displayGroup === 'ADDITIONAL' ? 'ADDITIONAL' : 'MAIN',available:soldOut ? false : item.available,variants,photo:item.imageId?`${CATALOG_API}/catalog/images/${item.imageId}`:null,futurePrice:futurePrice(item.id,variants,format,language),
      ...(variable ? {cableLengths:variants.map(v=>v.cableLengthM),price:variants.map(v=>[`${v.cableLengthM} ${language==='uk'?'м':'m'}`,format(v.priceMinor)])} : {price:format(variants[0].priceMinor)})};
  });
}
export function itemPrice(item,length) {return (item.variants?.find(v=>v.cableLengthM===length)?.priceMinor ?? 0)/100;}
export async function checkCart(items,fetchImpl=fetch) {
  const response=await fetchImpl(`${CATALOG_API}/cart/check`,{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{'Content-Type':'text/plain;charset=UTF-8'},body:JSON.stringify({items:items.map(({id,cableLengthM,unitPrice})=>({id,cableLengthM,unitPrice}))}),signal:AbortSignal.timeout(12000)});
  if(!response.ok)throw new Error('cart_unavailable');
  const result=await response.json();
  if(!Array.isArray(result.changes))throw new Error('cart_unavailable');
  return result.changes;
}

export function catalogGroups(items) {
  return { main: items.filter(item => item.displayGroup !== 'ADDITIONAL'), additional: items.filter(item => item.displayGroup === 'ADDITIONAL') };
}
