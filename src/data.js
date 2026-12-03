// Editorial and product photography is illustrative, not verified LOUVE inventory.
// Replace asset URLs and demo prices with approved catalog data before launch.
export const photo = (id, width=900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=82`;
export const imagery = {
  rouge:'/images/louve-rouge.webp', nude:'/images/louve-nude.webp',
  cosmetics:photo('photo-1596462502278-27bfdc403348'),
  palette:photo('photo-1512496015851-a90fb38ba796'),
  lipstick:photo('photo-1586495777744-4413f21062fa'),
  gift:photo('photo-1607344645866-009c320b63e0'),
  beauty:photo('photo-1522335789203-aabd1fc54bc9'),
  foundation:photo('photo-1607602132700-068d249c66d0'),
  cosmetics2:photo('photo-1611930022073-b7a4ba5fcccd'),
  brush:photo('photo-1526045478516-99145907023c'),
  mascara:photo('photo-1631214540242-3cd8c8e2b3b4')
};
const shades={
 rose:[['Rose Muse','#9C4D60'],['Pink Veil','#CC8495'],['Midnight Rouge','#662738']],
 pink:[['Ballet','#D995A8'],['Shell','#E9B4C1'],['Mauve','#9E6377']],
 nude:[['Nude Beige','#C99B86'],['Warm Sand','#B78268'],['Mocha','#855C4B']],
 dark:[['Espresso','#32252B'],['Brown','#604442']],
 shimmer:[['Champagne','#DFBEA0'],['Rose Gold','#CB9A9C'],['Pearl','#F1DCE0']]
};
export const products=[
 {id:'velvet-rouge',name:'Velvet Rouge',type:'Уруулын будаг',price:49900,category:'lip',image:imagery.rouge,images:[imagery.rouge,imagery.lipstick],shades:shades.rose,best:true,new:true,description:'Тансаг уруулын өнгө, өдөр бүрийн өөртөө итгэх мэдрэмж.'},
 {id:'glass-lip-glaze',name:'Glass Lip Glaze',type:'Уруул өнгөлөгч',price:39900,category:'lip',image:imagery.beauty,images:[imagery.beauty],shades:shades.pink,best:true,new:true,description:'Гялалзсан эффект бүхий уруулын өнгөлөгч.'},
 {id:'soft-kiss-tint',name:'Soft Kiss Tint',type:'Уруулын тинт',price:34900,category:'lip',image:imagery.nude,images:[imagery.nude,imagery.lipstick],shades:shades.rose,sale:true,description:'Зөөлөн мэдрэмжтэй, өдөр тутмын уруулын тинт.'},
 {id:'moonlight-palette',name:'Moonlight Palette',type:'Нүдний тень',price:69900,category:'eye',image:imagery.palette,images:[imagery.palette],shades:shades.shimmer,best:true,new:true,description:'Өдрийн болон үдшийн төрхийг бүтээх тень.'},
 {id:'lash-couture',name:'Lash Couture',type:'Сормуусны будаг',price:42900,category:'eye',image:imagery.mascara,images:[imagery.mascara],shades:shades.dark,new:true,description:'Нүдний харцыг тодруулах сормуусны будаг.'},
 {id:'starlight-shadow',name:'Starlight Shadow',type:'Гялалзсан тень',price:32900,category:'eye',image:imagery.palette,images:[imagery.palette],shades:shades.shimmer,sale:true,description:'Гэрэл ойлгосон тансаг гялалзсан тень.'},
 {id:'soft-bloom-blush',name:'Soft Bloom Blush',type:'Хацар өнгөлөгч',price:45900,category:'face',image:imagery.cosmetics,images:[imagery.cosmetics],shades:shades.pink,best:true,new:true,description:'Нүүрэнд өнгө, гэрэл нэмэх зөөлөн хацар өнгөлөгч.'},
 {id:'silk-skin-foundation',name:'Silk Skin Foundation',type:'Суурь энгэсэг',price:64900,category:'face',image:imagery.foundation,images:[imagery.foundation],shades:shades.nude,new:true,description:'Жигд харагдуулах суурь энгэсэг.'},
 {id:'pearl-glow',name:'Pearl Glow',type:'Гэрэлтүүлэгч',price:44900,category:'face',image:imagery.brush,images:[imagery.brush],shades:shades.shimmer,sale:true,description:'Байгалийн гэрэл мэт туяа нэмэх гэрэлтүүлэгч.'}
];
export const categories=[{id:'eye',mn:'Нүд',en:'THE EYE EDIT',image:imagery.palette},{id:'lip',mn:'Уруул',en:'THE LIP EDIT',image:imagery.nude},{id:'face',mn:'Нүүр',en:'THE FACE EDIT',image:imagery.cosmetics}];
export const money=value=>new Intl.NumberFormat('en-US').format(value)+' ₮';