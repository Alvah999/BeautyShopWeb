// One deterministic timeline shared by the book renderer, HTML pages and navigation.
export const CHAPTERS = [
  {id:'cover',title:'Унана',stop:0},
  {id:'about',title:'Бидний тухай',stop:.15},
  {id:'new',title:'Шинэ коллекц',stop:.30},
  {id:'sale',title:'Хямдрал',stop:.48},
  {id:'girls',title:'Охид',stop:.63},
  {id:'boys',title:'Хөвгүүд',stop:.695},
  {id:'baby',title:'Нярай',stop:.76},
  {id:'everyday',title:'Өдөр тутмын хувцас',stop:.825},
  {id:'seasonal',title:'Улирлын коллекц',stop:.89},
  {id:'back',title:'Төгсгөл',stop:.96}
];
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function narrativeAt(value){
  const progress=clamp(Number.isFinite(value)?value:0);
  let index=CHAPTERS.findLastIndex(c=>c.stop<=progress);
  index=Math.max(0,index);
  const next=Math.min(index+1,CHAPTERS.length-1);
  const local=next===index?0:(progress-CHAPTERS[index].stop)/(CHAPTERS[next].stop-CHAPTERS[index].stop);
  const start=index===0?.12:.60;
  const turn=next===index?0:clamp((local-start)/(1-start));
  return {progress,index,next,local,turn,turning:turn>0&&turn<1};
}
export const chapterStop=id=>CHAPTERS.find(c=>c.id===id)?.stop??0;
// Integrate a moving tangent instead of rotating a flat plane. The hinge is fixed;
// the curve is arc-length preserving to first order and exactly flat at both endpoints.
export function pagePoint(u,v,t,width=2.6,steps=48){
  const n=Math.max(1,Math.ceil(u*steps));
  const ds=u*width/n;let x=0,z=0;
  for(let i=0;i<n;i++){
    const s=(i+.5)*u/n;
    const theta=Math.PI*t+Math.sin(Math.PI*t)*(1.05*(s-.5)+.38*(v-.5)*s);
    x+=ds*Math.cos(theta);z+=ds*Math.sin(theta);
  }
  return [x,z];
}
