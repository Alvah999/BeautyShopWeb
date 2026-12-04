import {useEffect,useRef} from 'react';
import * as THREE from 'three';
import {CHAPTERS,pagePoint,smooth} from './bookTimeline';
import {images,products} from './data';

const W=2.6,H=3.46,DEPTH=.16;
const PAPER='#f0ebe5',INK='#302b35',LILAC='#d5cedf',VIOLET='#81738e';
const logoUrl=import.meta.env.BASE_URL+'images/unana-logo.webp';
const chapters={
  about:[images.story,images.hero],new:products.filter(p=>p.new).map(p=>p.thumb),
  sale:products.filter(p=>Number(p.originalPrice)>p.price).map(p=>p.thumb),
  girls:products.filter(p=>p.category==='girls').map(p=>p.thumb),
  boys:products.filter(p=>p.category==='boys').map(p=>p.thumb),
  baby:products.filter(p=>p.category==='baby').map(p=>p.thumb),
  everyday:products.filter(p=>p.season!=='winter').map(p=>p.thumb),
  seasonal:[images.winter,...products.filter(p=>p.season==='winter').map(p=>p.thumb)]
};
function paperCanvas(color=PAPER){
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=850;
  const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.fillRect(0,0,640,850);
  // Deterministic fine grain, not an expensive per-frame texture.
  let seed=71;for(let i=0;i<22000;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const x=seed%640;seed=(Math.imul(seed,1664525)+1013904223)>>>0;ctx.fillStyle=i%2?'rgba(255,255,255,.08)':'rgba(48,43,53,.045)';ctx.fillRect(x,seed%850,1,1)}
  return {canvas,ctx};
}
function crop(ctx,img,x,y,w,h){
  const ratio=Math.max(w/img.naturalWidth,h/img.naturalHeight);
  const sw=w/ratio,sh=h/ratio;
  ctx.drawImage(img,(img.naturalWidth-sw)/2,(img.naturalHeight-sh)/2,sw,sh,x,y,w,h);
}
export default function BookScene({progressRef,invalidateRef,onFailure}){
  const host=useRef(null),failure=useRef(onFailure);failure.current=onFailure;
  useEffect(()=>{
    const root=host.current;if(!root)return;
    let renderer;
    try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}
    catch{failure.current();return}
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setClearColor(0,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    root.appendChild(renderer.domElement);
    const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-3,3,2,-2,.1,60);
    camera.position.set(0,0,10);
    scene.add(new THREE.HemisphereLight(0xffffff,0x9c879f,2.1));
    const light=new THREE.DirectionalLight(0xfff7eb,2.5);light.position.set(-4,5,7);light.castShadow=true;light.shadow.mapSize.set(1024,1024);
    Object.assign(light.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:18});light.shadow.bias=-.0006;scene.add(light);
    const group=new THREE.Group();scene.add(group);
    const mats=[],geos=[],cache=new Map();let alive=true,visible=true,raf=0,lastRatio=1.52;
    const material=(color,extra={})=>{const m=new THREE.MeshStandardMaterial({color,roughness:.86,...extra});mats.push(m);return m};
    const box=(w,h,d,m,parent=group,x=0,y=0,z=0)=>{const g=new THREE.BoxGeometry(w,h,d);geos.push(g);const mesh=new THREE.Mesh(g,m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh};
    const leather=material(VIOLET),edge=material('#d8cdbf'),spine=material('#655771');
    const coverPlain=material(VIOLET),coverFront=material('#ffffff'),coverBack=material('#ffffff');
    const front=new THREE.Group(),back=new THREE.Group();group.add(front,back);
    box(W+.065,H+.09,.10,[leather,leather,leather,leather,coverFront,coverPlain],front,(W+.065)/2,0,DEPTH+.06);
    box(W+.065,H+.09,.10,[leather,leather,leather,leather,coverPlain,coverBack],back,(W+.065)/2,0,-DEPTH-.06);
    box(.13,H+.08,.45,spine,group,0,0,0);
    const stacks=[new THREE.Group(),new THREE.Group()];group.add(...stacks);
    for(const [i,stack] of stacks.entries()){
      const side=i===0?-1:1;
      box(W-.045,H-.025,.16,edge,stack,side*W/2,0,-.07);
      for(let n=0;n<7;n++)box(W-.025,H-.012,.006,material(n%2?'#f0ebe5':'#dfd5c8'),stack,side*W/2,0,-.14+n*.022);
    }
    const pg=new THREE.PlaneGeometry(W,H,1,1);geos.push(pg);
    const leftMat=material(PAPER),rightMat=material(PAPER);
    const left=new THREE.Mesh(pg,leftMat),right=new THREE.Mesh(pg,rightMat);
    left.position.set(-W/2,0,.026);right.position.set(W/2,0,.026);
    left.receiveShadow=right.receiveShadow=true;group.add(left,right);
    const turningGeo=new THREE.PlaneGeometry(W,H,48,20);geos.push(turningGeo);
    const frontMat=material(PAPER,{side:THREE.FrontSide}),rearMat=material(PAPER,{side:THREE.BackSide});
    const sheet=new THREE.Group(),face=new THREE.Mesh(turningGeo,frontMat),rear=new THREE.Mesh(turningGeo,rearMat);
    face.castShadow=true;face.receiveShadow=true;rear.receiveShadow=true;sheet.add(face,rear);sheet.position.z=.042;group.add(sheet);
    const shadowGeo=new THREE.PlaneGeometry(12,9);geos.push(shadowGeo);
    const shadowMat=new THREE.ShadowMaterial({opacity:.17});mats.push(shadowMat);const floor=new THREE.Mesh(shadowGeo,shadowMat);floor.position.z=-.7;floor.receiveShadow=true;scene.add(floor);
    const plain=paperCanvas(),plainTex=new THREE.CanvasTexture(plain.canvas);plainTex.colorSpace=THREE.SRGBColorSpace;
    function assign(mat,tex){if(mat.map!==tex){mat.map=tex;mat.color.set(tex?'#ffffff':PAPER);mat.needsUpdate=true}}
    function texture(index,side,flip=false){
      const id=CHAPTERS[index].id,key=id+':'+side+':'+flip;
      if(cache.has(key))return cache.get(key);
      const isCover=id==='cover'||id==='back';
      const {canvas,ctx}=paperCanvas(isCover?VIOLET:PAPER);
      const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),4);
      if(flip){tex.repeat.x=-1;tex.offset.x=1}
      cache.set(key,tex);
      const jobs=[];
      function picture(url,x,y,w,h,contain=false){
        if(!url)return;ctx.fillStyle=isCover?LILAC:'#ded5e1';ctx.fillRect(x,y,w,h);
        jobs.push(()=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{
          if(!alive||cache.get(key)!==tex)return;
          if(contain){const s=Math.min(w/im.naturalWidth,h/im.naturalHeight);ctx.drawImage(im,x+(w-im.naturalWidth*s)/2,y+(h-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s);}
          else crop(ctx,im,x,y,w,h);
          tex.needsUpdate=true;wake();
        };im.src=url;});
      }
      if(isCover){
        ctx.strokeStyle='#d5cedf';ctx.lineWidth=2;ctx.strokeRect(37,38,566,774);ctx.strokeRect(44,45,552,760);
        picture(logoUrl,185,235,270,270,true);
        ctx.fillStyle=PAPER;ctx.font='22px Arial';ctx.textAlign='center';ctx.fillText(id==='cover'?'Бяцхан ертөнц.':'Өдөр бүр бяцхан баяр.',320,645);
      }else{
        ctx.fillStyle=INK;ctx.font='bold 37px Arial';ctx.fillText(CHAPTERS[index].title,36,66);
        const pics=chapters[id]||[];
        if(id==='about'&&side==='left'){picture(pics[0],32,95,576,700);}
        else if(id==='about'){ctx.font='bold 52px Arial';ctx.fillText('Хайраар сонгосон.',36,168);ctx.font='32px Arial';['Халамж','Чанар','Загвар'].forEach((s,i)=>ctx.fillText(s,50,320+i*120));}
        else if(id==='sale'&&!pics.length){ctx.font='27px Arial';ctx.fillText('Одоогоор хямдрал байхгүй.',36,450);ctx.strokeStyle=VIOLET;ctx.beginPath();ctx.arc(320,300,120,0,Math.PI*2);ctx.stroke();}
        else if(pics.length){picture(pics[(side==='left'?0:1)%pics.length],32,104,576,590);}
        ctx.font='18px Arial';ctx.fillStyle=VIOLET;ctx.fillText(String(index).padStart(2,'0'),36,805);
      }
      jobs.forEach(f=>f());return tex;
    }
    const frontTex=texture(0,'front'),backTex=texture(CHAPTERS.length-1,'back',true);
    assign(coverFront,frontTex);assign(coverBack,backTex);
    function prune(keep){
      for(const [k,t] of cache)if(!keep.has(k.split(':')[0])&&k!=='cover:front:false'&&k!=='back:back:true'){t.dispose();cache.delete(k);}
    }
    let previousTurn=-1;
    function curl(t){
      if(previousTurn===t)return;previousTurn=t;
      const pos=turningGeo.attributes.position;
      for(let iy=0;iy<=20;iy++){
        const v=iy/20;
        for(let ix=0;ix<=48;ix++){
          const [x,z]=pagePoint(ix/48,1-v,t,W);
          pos.setXYZ(iy*49+ix,x,(.5-v)*H,z+.017*Math.sin(Math.PI*t)*Math.sin(ix/48*Math.PI));
        }
      }
      pos.needsUpdate=true;turningGeo.computeVertexNormals();
    }
    function draw(){
      raf=0;if(!alive||!visible||document.hidden)return;
      const n=progressRef.current;const {index:i,next,turn:t}=n;
      const last=CHAPTERS.length-1,opening=i===0,closing=next===last&&i!==last,closed=i===last;
      const open=opening?smooth(t):1;
      const close=closed?1:closing?smooth(t):0;
      front.rotation.y=-Math.PI*open;back.rotation.y=-Math.PI*close;
      // The cover and stack pivots remain at the physical binding.
      front.position.z=.025;back.position.z=-.025+.28*close;
      stacks[0].visible=open>.84;stacks[1].visible=close<.93;
      stacks[1].rotation.y=-Math.PI*close;
      left.visible=open>.87&&!closed;right.visible=!closed&&close<.93;
      const moving=t>0&&t<1&&!opening&&!closing&&!closed;
      sheet.visible=moving;
      const visualIndex=opening?1:i;
      const stable=!moving&&t===0&&!opening&&!closed;
      assign(leftMat,stable?plainTex:texture(visualIndex,'left'));
      assign(rightMat,stable?plainTex:texture(moving?next:visualIndex,'right'));
      if(moving){assign(frontMat,texture(i,'right'));assign(rearMat,texture(next,'left',true));curl(smooth(t));}
      prune(new Set([CHAPTERS[visualIndex].id,CHAPTERS[next].id,'cover','back']));
      const center=opening?W/2*(1-open):closed?-W/2:-W/2*close;
      const halfH=Math.max((2*W+.34)/lastRatio,H+.25)/2;
      const zoom=opening?1+.12*Math.sin(Math.PI*t):1;
      camera.left=-halfH*lastRatio/zoom;camera.right=halfH*lastRatio/zoom;camera.top=halfH/zoom;camera.bottom=-halfH/zoom;
      camera.position.set(center,0,10);camera.lookAt(center,0,0);camera.updateProjectionMatrix();
      renderer.render(scene,camera);
    }
    function wake(){if(alive&&visible&&!raf)raf=requestAnimationFrame(draw)}
    const resize=()=>{const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;lastRatio=w/h;renderer.setSize(w,h,false);wake()};
    const ro=new ResizeObserver(resize);ro.observe(root);
    const io=new IntersectionObserver(entries=>{visible=entries.some(e=>e.isIntersecting);if(visible)wake();else if(raf){cancelAnimationFrame(raf);raf=0}});io.observe(root);
    const lost=e=>{e.preventDefault();failure.current()};renderer.domElement.addEventListener('webglcontextlost',lost);
    const visibility=()=>wake();document.addEventListener('visibilitychange',visibility);
    invalidateRef.current=wake;resize();wake();
    return()=>{alive=false;invalidateRef.current=null;cancelAnimationFrame(raf);ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('webglcontextlost',lost);cache.forEach(t=>t.dispose());plainTex.dispose();mats.forEach(m=>m.dispose());geos.forEach(g=>g.dispose());renderer.dispose();renderer.domElement.remove();};
  },[]);
  return <div className="book-webgl" ref={host} aria-hidden="true"/>;
}
