import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RotateCcw, Camera, Share2, Save, Sun, Moon, Layers, LoaderCircle, Check, Copy, ArrowLeft, ArrowRight } from 'lucide-react';
import './configurator.css';

const COLORS = [
  { id:'burgundy', name:'Burgundy', hex:'#491D29', price:10000 },
  { id:'ivory', name:'Ivory', hex:'#F8F4EF', price:0 },
  { id:'espresso', name:'Espresso', hex:'#211D1E', price:0 },
  { id:'rose', name:'Dusty Rose', hex:'#C88F9D', price:6000 },
  { id:'sage', name:'Sage', hex:'#879A8C', price:0 },
  { id:'blue', name:'Ocean Blue', hex:'#526C89', price:6000 }
];
const MATERIALS = [
  {id:'gloss',name:'Гялгар',desc:'Толин гялбаатай өнгөлгөө',price:0,roughness:.17,metalness:.08,clearcoat:1},
  {id:'matte',name:'Зөөлөн барзгар',desc:'Зөөлөн, торгомсог гадаргуу',price:12000,roughness:.76,metalness:.02,clearcoat:.04},
  {id:'metal',name:'Металл',desc:'Сатин металл өнгөлгөө',price:28000,roughness:.29,metalness:.84,clearcoat:.36}
];
const DEFAULT = {color:'burgundy',material:'gloss',text:'Миний дизайн',lighting:'day',view:'front',exploded:false};
const STORE_KEY = 'louve-3d-config-v1';
const format = number => new Intl.NumberFormat('en-US').format(number)+' ₮';
const allowed = (v,values,fallback) => values.includes(v) ? v : fallback;
function sanitize(obj) {
  const o = obj && typeof obj === 'object' ? obj : {};
  return {
    color: allowed(o.color,COLORS.map(x=>x.id),DEFAULT.color),
    material: allowed(o.material,MATERIALS.map(x=>x.id),DEFAULT.material),
    text: typeof o.text === 'string' ? o.text.slice(0,32) : DEFAULT.text,
    lighting: allowed(o.lighting,['day','night'],DEFAULT.lighting),
    view: allowed(o.view,['front','back','top'],DEFAULT.view),
    exploded: o.exploded === true || o.exploded === '1'
  };
}
function readInitial() {
  if(typeof window === 'undefined') return DEFAULT;
  try {
    const url = new URL(window.location.href);
    const share = url.searchParams;
    if (share.has('cfg')) {
      const parsed = JSON.parse(decodeURIComponent(share.get('cfg')));
      return sanitize(parsed);
    }
    if (share.has('color') || share.has('material') || share.has('text')) {
      return sanitize({color:share.get('color'),material:share.get('material'),text:share.get('text')||'',lighting:share.get('light')||DEFAULT.lighting,view:share.get('view')||DEFAULT.view,exploded:share.get('explode')==='1'});
    }
    const saved = localStorage.getItem(STORE_KEY);
    if(saved) return sanitize(JSON.parse(saved));
  } catch {}
  return DEFAULT;
}
function makeURL(config) {
  const url = new URL(window.location.href);
  ['cfg','color','material','text','light','view','explode'].forEach(k=>url.searchParams.delete(k));
  url.searchParams.set('color',config.color);
  url.searchParams.set('material',config.material);
  url.searchParams.set('text',config.text);
  url.searchParams.set('light',config.lighting);
  url.searchParams.set('view',config.view);
  if(config.exploded) url.searchParams.set('explode','1');
  return url.toString();
}
function useMotionPreference() {
  const [reduce,setReduce] = useState(()=>typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const update=()=>setReduce(media.matches);
    media.addEventListener('change',update);
    return ()=>media.removeEventListener('change',update);
  },[]);
  return reduce;
}
function NameTexture({value,night}) {
  const texture = useMemo(()=>{
    const canvas=document.createElement('canvas'); canvas.width=2048;canvas.height=768;
    const context=canvas.getContext('2d');
    context.clearRect(0,0,canvas.width,canvas.height);
    context.textAlign='center';context.textBaseline='middle';
    const label=(value||'LOUVE').trim();
    let font=140;
    do {context.font='600 '+font+'px "Noto Sans", "Arial", sans-serif'; font-=4;} while (context.measureText(label).width>1700 && font>44);
    context.shadowColor='rgba(0,0,0,.18)';context.shadowBlur=4;
    context.fillStyle=night?'#F8F4EF':'#F8F4EF';
    context.fillText(label,1024,375,1800);
    context.shadowBlur=0;
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=8;
    texture.needsUpdate=true;
    return texture;
  },[value,night]);
  useEffect(()=>()=>texture.dispose(),[texture]);
  return <mesh position={[0,-.05,0]} rotation={[0,0,0]}>
    <cylinderGeometry args={[1.014,1.014,.68,96,1,true,Math.PI/2-.67,1.34]}/>
    <meshBasicMaterial map={texture} transparent depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1}/>
  </mesh>;
}
function Part({children,initial,target,exploded,reduced}) {
  const ref=useRef();
  useFrame((_,dt)=>{
    if(!ref.current)return;
    const to=exploded?target:initial;
    const speed=reduced?1:1-Math.exp(-dt*7);
    if(reduced) ref.current.position.set(...to);
    else ref.current.position.lerp(new THREE.Vector3(...to),speed);
  });
  return <group ref={ref} position={initial}>{children}</group>;
}
function Bottle({config,reduced}) {
  const color=COLORS.find(c=>c.id===config.color);
  const finish=MATERIALS.find(m=>m.id===config.material);
  const surface=useMemo(()=>({color:color.hex,metalness:finish.metalness,roughness:finish.roughness,clearcoat:finish.clearcoat,clearcoatRoughness:.15}),[color.hex,finish]);
  return <group rotation={[0,0,0]}>
    <Part initial={[0,0,0]} target={[0,-.18,0]} exploded={config.exploded} reduced={reduced}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[.99,1,2.35,96,1,false]}/>
        <meshPhysicalMaterial {...surface}/>
      </mesh>
      <mesh position={[0,-1.185,0]} castShadow>
        <cylinderGeometry args={[.945,.89,.10,96]}/>
        <meshPhysicalMaterial color="#343238" roughness=".35" metalness=".82"/>
      </mesh>
      <NameTexture value={config.text} night={config.lighting==='night'}/>
    </Part>
    <Part initial={[0,1.22,0]} target={[0,2.05,0]} exploded={config.exploded} reduced={reduced}>
      <mesh castShadow>
        <cylinderGeometry args={[1.03,1.03,.17,96]}/>
        <meshPhysicalMaterial color="#b9a5a0" metalness=".86" roughness=".26"/>
      </mesh>
      <mesh position={[0,.12,0]} castShadow>
        <cylinderGeometry args={[.93,.97,.16,96]}/>
        <meshPhysicalMaterial color="#282326" metalness=".48" roughness=".29"/>
      </mesh>
    </Part>
    <Part initial={[0,1.39,0]} target={[0,2.58,0]} exploded={config.exploded} reduced={reduced}>
      <mesh castShadow>
        <cylinderGeometry args={[.82,.82,.18,96]}/>
        <meshPhysicalMaterial color="#b9a5a0" roughness=".34" metalness=".84"/>
      </mesh>
      <mesh position={[0,.09,0]} castShadow>
        <torusGeometry args={[.55,.11,12,84]}/>
        <meshPhysicalMaterial color="#2c292a" roughness=".34" metalness=".24"/>
      </mesh>
    </Part>
    <Part initial={[0,-1.24,0]} target={[0,-1.8,0]} exploded={config.exploded} reduced={reduced}>
      <mesh castShadow>
        <cylinderGeometry args={[.93,.88,.15,96]}/>
        <meshPhysicalMaterial color="#b9a5a0" metalness=".9" roughness=".29"/>
      </mesh>
    </Part>
  </group>;
}
const CAMERA_VIEWS={front:[.02,1.4,6.5],back:[.02,1.4,-6.5],top:[.02,7,1]};
function CameraRig({view,reduced,controls}) {
  const {camera}=useThree();
  const previous=useRef(view);
  const animating=useRef(true);
  useEffect(()=>{if(previous.current!==view){previous.current=view;animating.current=true;}},[view]);
  useFrame((_,dt)=>{
    if(!animating.current)return;
    const target=new THREE.Vector3(...CAMERA_VIEWS[view]);
    if(reduced){camera.position.copy(target);animating.current=false}
    else camera.position.lerp(target,1-Math.exp(-dt*3.5));
    camera.lookAt(0,0,0);
    if(camera.position.distanceTo(target)<.015){animating.current=false;camera.position.copy(target)}
    if(controls.current){controls.current.target.set(0,0,0);controls.current.update();}
  });
  return null;
}
function Capture({captureRef}) {
  const {gl,scene,camera}=useThree();
  useEffect(()=>{
    captureRef.current=()=>{
      gl.render(scene,camera);
      const link=document.createElement('a');
      link.download='louve-custom-design.png';
      link.href=gl.domElement.toDataURL('image/png');
      link.click();
    };
    return()=>{captureRef.current=null};
  },[gl,scene,camera,captureRef]);
  return null;
}
function Scene({config,reduced,captureRef}) {
  const controls=useRef();
  return <Canvas shadows dpr={[1,1.7]} camera={{position:CAMERA_VIEWS.front,fov:34,near:.1,far:100}} gl={{antialias:true,preserveDrawingBuffer:true,alpha:true}} frameloop="always">
    <color attach="background" args={[config.lighting==='day'?'#e8ddd7':'#241c20']}/>
    <hemisphereLight intensity={config.lighting==='day'?2:1.15} color="#ffffff" groundColor="#68535a"/>
    <ambientLight intensity={config.lighting==='day'?.75:.35}/>
    <directionalLight position={[4,7,5]} intensity={config.lighting==='day'?3.3:2.15} color="#fff2e9" castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5}/>
    <directionalLight position={[-5,4,-3]} intensity={config.lighting==='day'?2:2.8} color={config.lighting==='day'?'#f7d4df':'#c88f9d'}/>
    <directionalLight position={[1,3,-5]} intensity={1.4} color="#dae4ff"/>
    <Suspense fallback={null}><Bottle config={config} reduced={reduced}/></Suspense>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-2.01,0]} receiveShadow>
      <planeGeometry args={[200,200]}/>
      <shadowMaterial transparent opacity={config.lighting==='day'?.18:.30}/>
    </mesh>
    <OrbitControls ref={controls} enablePan={false} enableDamping={!reduced} dampingFactor={.09} minDistance={3.5} maxDistance={9} minPolarAngle={.05} maxPolarAngle={Math.PI-.1} target={[0,0,0]}/>
    <CameraRig view={config.view} reduced={reduced} controls={controls}/>
    <Capture captureRef={captureRef}/>
  </Canvas>;
}
export default function ProductConfigurator(){
  const [config,setConfig]=useState(readInitial);
  const [status,setStatus]=useState('');
  const [ready,setReady]=useState(true);
  const reduced=useMotionPreference();
  const captureRef=useRef(null);
  const update=useCallback((patch)=>setConfig(prev=>({...prev,...patch})),[]);
  const color=COLORS.find(x=>x.id===config.color);
  const material=MATERIALS.find(x=>x.id===config.material);
  const extras=(color?.price||0)+(material?.price||0)+(config.text.trim()?15000:0);
  const base=120000;
  const notify=(text)=>{setStatus(text);};
  useEffect(()=>{if(!status)return;const t=setTimeout(()=>setStatus(''),3500);return()=>clearTimeout(t)},[status]);
  const save=()=>{try{localStorage.setItem(STORE_KEY,JSON.stringify(config));notify('Тохиргоог хадгаллаа')}catch{notify('Хадгалах боломжгүй байна')}};
  const share=async()=>{
    const url=makeURL(config);
    try{await navigator.clipboard.writeText(url);notify('Холбоосыг хууллаа')}
    catch {
      try{window.prompt('Холбоосоо хуулна уу',url);notify('Хуваалцах холбоос үүсгэлээ')}catch{notify('Холбоосыг хуулах боломжгүй байна')}
    }
  };
  return <section className="louve-config" id="custom-studio" aria-label="3D бүтээгдэхүүн тохируулах">
    <div className="louve-config-heading">
      <div><span className="config-kicker">LOUVE / CUSTOM DESIGN LAB</span><h2>Миний дизайн.<br/><em>Миний сонголт.</em></h2><p>Бүтээгдэхүүнийг эргүүлж үзээд өнгө, материал, нэрээ өөрийнхөөрөө сонгоорой.</p></div>
      <span className="config-edition">INTERACTIVE 3D EXPERIENCE / 01</span>
    </div>
    <div className="config-layout">
      <div className="config-viewer">
        <div className="config-stage" role="img" aria-label="Хулгана эсвэл хуруугаар эргүүлж харах боломжтой 3D бүтээгдэхүүн">
          {!ready&&<div className="config-loading"><LoaderCircle size={24} className="config-spin"/>3D загвар ачаалж байна...</div>}
          <Scene config={config} reduced={reduced} captureRef={captureRef}/>
          <button className="config-reset" type="button" onClick={()=>update({view:'front',exploded:false})}><RotateCcw size={15}/> Эхлэх өнцөг</button>
          <span className="config-drag">↔ Эргүүлээрэй · ◇ Ойртуулаарай</span>
          <div className="config-view-actions" role="group" aria-label="Камерын өнцөг">
            {[['front','Урд'],['back','Хойд'],['top','Дээрээс']].map(([id,name])=><button key={id} type="button" className={config.view===id?'selected':''} aria-pressed={config.view===id} onClick={()=>update({view:id})}>{name}</button>)}
          </div>
        </div>
        <div className="config-view-tools">
          <button type="button" className={config.exploded?'selected':''} onClick={()=>update({exploded:!config.exploded})} aria-pressed={config.exploded}><Layers size={16}/>{config.exploded?'Нэгтгэх':'Задалж харах'}</button>
          <button type="button" onClick={()=>update({lighting:config.lighting==='day'?'night':'day'})}>{config.lighting==='day'?<Moon size={16}/>:<Sun size={16}/>} {config.lighting==='day'?'Шөнийн гэрэл':'Өдрийн гэрэл'}</button>
          <button type="button" onClick={()=>{try{captureRef.current?.();notify('Зураг татаж авлаа')}catch{notify('Зургийг татаж чадсангүй')}}}><Camera size={16}/>Зураг татах</button>
        </div>
      </div>
      <div className="config-panel">
        <div className="config-panel-intro"><span className="config-step">01 / CUSTOMIZE</span><h3>Өөрийнхөөрөө бүтээ.</h3><p>Сонголт бүр 3D загвар дээр шууд харагдана.</p></div>
        <div className="config-option"><div className="config-label-row"><strong>Өнгө</strong><span>{color.name}</span></div><div className="config-color-list" role="group" aria-label="Бүтээгдэхүүний өнгө">{COLORS.map(c=><button key={c.id} type="button" title={c.name} aria-label={c.name+' '+format(c.price)} aria-pressed={config.color===c.id} className={config.color===c.id?'active':''} onClick={()=>update({color:c.id})}><span style={{background:c.hex}}/></button>)}</div></div>
        <div className="config-option"><div className="config-label-row"><strong>Материал</strong><span>{material.name}</span></div><div className="config-material-list">{MATERIALS.map(m=><button key={m.id} type="button" aria-pressed={config.material===m.id} className={config.material===m.id?'active':''} onClick={()=>update({material:m.id})}><span className="config-material-title">{m.name}</span><small>{m.desc}</small><span className="config-material-price">{m.price?'+'+format(m.price):'Үнэгүй'}</span></button>)}</div></div>
        <div className="config-option"><label className="config-label-row" htmlFor="config-text"><strong>Өөрийн бичвэр</strong><span>32 тэмдэгт хүртэл</span></label><input id="config-text" type="text" maxLength={32} value={config.text} onChange={e=>update({text:e.target.value})} placeholder="Жишээ: Миний нэр"/><small className="config-help">Монгол үсэг дэмжинэ · Бичвэр нэмэх +15,000 ₮</small></div>
        <div className="config-pricing"><div className="config-label-row"><strong>Үнийн тооцоо</strong><span>Демо үнэ</span></div><div><span>Суурь үнэ</span><span>{format(base)}</span></div><div><span>Өнгөний сонголт</span><span>{format(color.price)}</span></div><div><span>Материал</span><span>{format(material.price)}</span></div><div><span>Бичвэр</span><span>{format(config.text.trim()?15000:0)}</span></div><div className="config-total"><strong>Нийт үнэ</strong><strong>{format(base+extras)}</strong></div></div>
        <div className="config-cta"><button className="config-primary" type="button" onClick={save}><Save size={16}/>Тохиргоо хадгалах</button><button type="button" className="config-secondary" onClick={share}><Share2 size={16}/>Хуваалцах</button></div>
        <p className="config-disclaimer">Энэ нь бүтээгдэхүүн тохируулах demo. Үнэ болон захиалга бодит борлуулалтад холбогдоогүй.</p>
        {status&&<div className="config-toast" role="status"><Check size={15}/>{status}</div>}
      </div>
    </div>
  </section>;
}
