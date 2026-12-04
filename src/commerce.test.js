import test from 'node:test';
import assert from 'node:assert/strict';
import {filterProducts,changeCart,cartRows,totals,recommendSize} from './commerce.js';
import {products,findVariant} from './data.js';
test('catalog categories and size/stock filters',()=>{
  assert.ok(filterProducts(products,{category:'baby'}).every(p=>p.category==='baby'));
  assert.ok(filterProducts(products,{size:'110',inStock:true}).every(p=>p.variants.some(v=>v.size===110&&v.stock>0)));
  assert.equal(filterProducts(products,{query:'does-not-exist'}).length,0);
});
test('variant stock cap and removal',()=>{
  const v=products[0].variants[0];const c=changeCart({},v,999);
  assert.equal(c[v.id],v.stock);assert.deepEqual(changeCart(c,v,-999),{});
  assert.deepEqual(changeCart({},products[0].variants.at(-1),1),{});
});
test('cart totals use variant price',()=>{
  const v=products[0].variants[0];
  assert.deepEqual(totals(cartRows({[v.id]:2,missing:10},findVariant)),{count:2,total:v.price*2});
});
test('size recommendation respects stock and upper limit',()=>{
  assert.equal(recommendSize(products[0].variants,105),110);
  assert.equal(recommendSize(products[0].variants,999),null);
});
