// Frontend sample catalog. These are editorial reference photographs, not supplier inventory.
export const photo = (id, width = 900) => 'https://images.pexels.com/photos/' + id + '/pexels-photo-' + id + '.jpeg?auto=compress&cs=tinysrgb&w=' + width;
export const images = {
  hero: photo(5559998, 1800), story: photo(5559990, 1600), winter: photo(10971276, 1600),
  baby: photo(17713240, 1100), girls: photo(5559988, 1000), boys: photo(5559989, 1000),
  gift: photo(19163668, 1100), texture: photo(7671068, 1200)
};
export const categories = [
  {id:'baby',name:'Нярай',sub:'0–2 нас',image:images.baby},
  {id:'girls',name:'Охид',sub:'2–12 нас',image:images.girls},
  {id:'boys',name:'Хөвгүүд',sub:'2–12 нас',image:images.boys},
  {id:'winter',name:'Өвлийн сонголт',sub:'Дулаан хувцас',image:photo(9810137,1000)}
];
export const colorNames = {pink:'Тоостой ягаан',sage:'Ногоон',blue:'Цэнхэр',cream:'Сүүн цагаан',burgundy:'Дарсны улаан',oat:'Овьёосон',denim:'Жинсэн'};
export const colorHex = {pink:'#cba4b3',sage:'#87967a',blue:'#91aec5',cream:'#ece2d0',burgundy:'#753e50',oat:'#b5a28e',denim:'#607c9e'};
const make = (id,name,category,type,price,color,ids,sizes,season,extra={}) => ({
  id,name,category,type,price,season,color,
  images:ids.map(n=>photo(n,1100)),thumb:photo(ids[0],600),spinFrames:[],
  variants:sizes.map((size,i)=>({id:id+'-'+color+'-'+size,sku:id.toUpperCase()+'-'+color.toUpperCase()+'-'+size,size,color,stock:i===sizes.length-1?0:3+i*2,price})),
  ...extra
});
export const products = [
  make('rose-knit','Зөөлөн сүлжмэл цамц','girls','Цамц',69900,'pink',[5559988,5560017],[90,100,110,120,130],'winter',{new:true,best:true}),
  make('sage-knit','Өдөр тутмын сүлжмэл','boys','Цамц',64900,'sage',[5559989,5559993],[90,100,110,120,130],'winter',{new:true,best:true}),
  make('denim-play','Жинсэн комбинзон','girls','Комбинзон',79900,'denim',[5560770],[100,110,120,130,140],'spring',{new:true}),
  make('baby-soft','Нярайн боди','baby','Боди',29900,'cream',[17713240],[56,62,68,74,80],'all',{best:true}),
  make('baby-blue','Өдөр тутмын боди','baby','Боди',32900,'blue',[2565272],[56,62,68,74,80],'all',{new:true}),
  make('snow-coat','Дулаахан хүрэм','girls','Хүрэм',129900,'pink',[9810137],[90,100,110,120,130],'winter',{best:true}),
  make('everyday-cardigan','Зөөлөн кардиган','girls','Цамц',74900,'oat',[5561136],[100,110,120,130,140],'spring',{new:true}),
  make('party-dress','Баярын даашинз','girls','Даашинз',89900,'cream',[27112918],[100,110,120,130,140],'all',{best:true}),
  make('boy-cozy','Сул загварын цамц','boys','Цамц',75900,'oat',[7849073],[110,120,130,140,150],'winter'),
  make('gift-baby','Бяцхан бэлгийн багц','baby','Багц',89900,'pink',[19163668],[56,62,68,74],'all',{new:true})
];
export const nav = [['all','Бүгд'],['new','Шинэ'],['baby','Нярай'],['girls','Охид'],['boys','Хөвгүүд'],['winter','Өвөл'],['best','Эрэлттэй']];
export const money = n=>new Intl.NumberFormat('mn-MN',{maximumFractionDigits:0}).format(n)+' ₮';
export const findProduct = id=>products.find(p=>p.id===id);
export const findVariant = id=>products.flatMap(p=>p.variants.map(v=>({...v,product:p}))).find(v=>v.id===id);
