import { PLACEHOLDER } from '../data/shop.js';
import { STATUS_TAGS, CATALOG_API } from './liveCatalog.js';
const key=(id,length)=>length==null?id:id+':'+length;
const category={antenna:'external-antenna',part:'spare-antenna',molle:'mount',holder:'mount'};
export function storefront(data,language){
  const items=[];
  for(const group of data?.items||[]){
    const uk=group.content.uk,base=group.content[language]?.name?group.content[language]:uk;
    for(const variant of group.variants){
      const page=variant.page;
      const v=page?.[language]||{};
      const length=variant.cableLengthM;
      const id=variant.slug || (group.variants.length>1 && length!=null ? group.id+'-'+length : group.id);
      const name=v.name||[base.name,length!=null?length+(language==='en'?' m':' м'):''].filter(Boolean).join(', ');
      const soldOut=uk.tagStatus==='out-of-stock'||group.available===false||variant.available===false;
      const preorder=['preorder','pre-order'].includes(uk.tagStatus);
      const images=(page?.images?.length?page.images:[group.imageId].filter(Boolean)).map(hash=>CATALOG_API+'/catalog/images/'+hash);
      const image=images[0]||PLACEHOLDER;
      const links=refs=>(refs||[]).map(ref=>key(ref.id,ref.cableLengthM));
      items.push({id,productId:group.id,cartKey:key(group.id,length),name,shortName:v.shortName||name,
        category:category[uk.category]||uk.category,soldOut,preorder,price:variant.priceMinor/100,netPrice:(variant.netPriceMinor||0)/100,
        badge:STATUS_TAGS[language][soldOut?'out-of-stock':preorder?'preorder':'in-stock'],image,thumb:image,
        seoTitle:v.seoTitle||name,seoDescription:v.seoDescription||v.short||base.short||name,
        accessories:links(page?.accessories),related:links(page?.related),
        faq:(v.faq||[]).map(([question,body])=>{const [intro,...list]=body.split('\n');return {question,answer:{intro,list}}}),
        details:{...v,short:v.short||base.short,model:v.model||base.model,images:images.length?images:[image],
          description:v.description?.length?v.description:base.description||[],
          specs:v.specs?.length?{title:v.specsTitle,rows:v.specs}:base.characteristics?.[0],
          keySpecs:v.keySpecs?.length?{title:v.keySpecsTitle,rows:v.keySpecs.map(([label,value])=>[label,value.split('\n')])}:null,
          lists:v.lists?.length?v.lists:base.extras||[]}
      });
    }
  }
  return items;
}
