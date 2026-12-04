export function filterProducts(products,{category='all',query='',size='',color='',sort='featured',inStock=false}={}) {
  const q=query.trim().toLocaleLowerCase();
  const result=products.filter(p=>{
    const matchesCategory=category==='all'||(category==='new'&&p.new)||(category==='best'&&p.best)||(category==='winter'&&p.season==='winter')||p.category===category;
    const matchesQuery=!q||[p.name,p.type,p.category,p.color,p.season].some(s=>String(s).toLocaleLowerCase().includes(q));
    const matchesVariant=p.variants.some(v=>(!size||String(v.size)===String(size))&&(!color||v.color===color)&&(!inStock||v.stock>0));
    return matchesCategory&&matchesQuery&&matchesVariant;
  });
  if(sort==='low')result.sort((a,b)=>a.price-b.price);
  if(sort==='high')result.sort((a,b)=>b.price-a.price);
  if(sort==='new')result.sort((a,b)=>Number(!!b.new)-Number(!!a.new));
  return result;
}
export function changeCart(cart,variant,delta) {
  if(!variant||!Number.isInteger(delta))return cart;
  const current=cart[variant.id]||0;
  const next=Math.min(variant.stock,Math.max(0,current+delta));
  const result={...cart};
  if(next)result[variant.id]=next;else delete result[variant.id];
  return result;
}
export function cartRows(cart,lookup) {
  return Object.entries(cart).flatMap(([id,qty])=>{
    const v=lookup(id);
    return v&&Number.isInteger(qty)&&qty>0?[{...v,qty:Math.min(v.stock,qty)}].filter(r=>r.qty>0):[];
  });
}
export function totals(rows) {
  return rows.reduce((s,r)=>({count:s.count+r.qty,total:s.total+r.qty*r.price}),{count:0,total:0});
}
export function recommendSize(variants,height) {
  if(!Number.isFinite(height)||height<=0)return null;
  const sizes=[...new Set(variants.filter(v=>v.stock>0).map(v=>v.size))].sort((a,b)=>a-b);
  return sizes.find(s=>s>=height)??null;
}
