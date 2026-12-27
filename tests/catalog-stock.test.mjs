import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogItems} from '../src/lib/liveCatalog.js';

const row=(id,uk,en={},available=true)=>({id,available,displayGroup:'ADDITIONAL',content:{uk,en},variants:[{sku:id,priceMinor:50000,available:true}]});

test('a "sold out" item cannot be ordered and shows the same status in every language',()=>{
  const data={items:[row('car-holder',{name:'Автомобільний тримач',tag:'Розпродано',tagStatus:'out-of-stock'},{name:'Car Holder',tag:'In stock',tagStatus:'in-stock'})]};
  const [uk]=catalogItems(data,'uk'),[en]=catalogItems(data,'en');
  assert.equal(uk.available,false);assert.equal(uk.soldOut,true);assert.equal(uk.tag,'Розпродано');
  assert.equal(en.available,false);assert.equal(en.tagStatus,'out-of-stock');assert.equal(en.tag,'Sold out');assert.equal(en.name,'Car Holder');
});

test('an in-stock item stays orderable; untagged items stay untagged',()=>{
  const data={items:[row('car-holder-02',{name:'Універсальний тримач для авто',tag:'В наявності',tagStatus:'in-stock'}),row('antenna-low',{name:'Антена',tag:'',tagStatus:'in-stock'})]};
  const [holder,part]=catalogItems(data,'en');
  assert.equal(holder.available,true);assert.equal(holder.soldOut,false);assert.equal(holder.tag,'In stock');
  assert.equal(part.tag,'');
});

test('English copy falls back to the site copy only while the API has no English name',()=>{
  const fallback={'car-holder-02':{name:'Universal Car Holder',short:'EN short'}};
  const uk={name:'Універсальний тримач для авто',short:'UK short',tag:'В наявності',tagStatus:'in-stock'};
  assert.equal(catalogItems({items:[row('car-holder-02',uk,{name:'',tag:''})]},'en',fallback)[0].name,'Universal Car Holder');
  assert.equal(catalogItems({items:[row('car-holder-02',uk,{name:'From admin'})]},'en',fallback)[0].name,'From admin');
  assert.equal(catalogItems({items:[row('car-holder-02',uk,{name:''})]},'uk',fallback)[0].name,'Універсальний тримач для авто');
});
