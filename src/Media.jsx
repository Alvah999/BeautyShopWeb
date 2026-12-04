import GradientText from './GradientText';
import React,{useEffect,useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Maximize2,Minus,Plus,RotateCcw,X,ImageOff} from 'lucide-react';
export function Photo({src,alt='',className='',eager=false,...rest}){
  const [failed,setFailed]=useState(false);
  useEffect(()=>setFailed(false),[src]);
  return failed?<div className={'photo-fallback '+className} role="img" aria-label={alt}><ImageOff size={24}/><small>Зураг ачаалсангүй</small></div>:<img {...rest} className={className} src={src} alt={alt} loading={eager?'eager':'lazy'} decoding="async" onError={()=>setFailed(true)}/>;
}
export function Opening(){
  const [open,setOpen]=useState(()=>{
    try{return !sessionStorage.getItem('unana:intro')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch{return false}
  });
  const close=()=>{setOpen(false);try{sessionStorage.setItem('unana:intro','1')}catch{}};
  useEffect(()=>{if(!open)return;const timer=setTimeout(close,2350);const key=e=>{if(e.key==='Escape')close()};window.addEventListener('keydown',key);return()=>{clearTimeout(timer);window.removeEventListener('keydown',key)}},[open]);
  if(!open)return null;
  return <div className="intro" role="dialog" aria-label="Унана танилцуулга"><div className="fabric fabric-a"/><div className="fabric fabric-b"/><div className="fabric fabric-c"/><div className="intro-mark"><img className="brand-logo intro-logo" src={import.meta.env.BASE_URL+'images/unana-logo.webp'} alt="Унана" width="300" height="300"/><div className="logo-text intro-gradient" aria-hidden="true"><GradientText colors={['#5227FF', '#FF9FFC', '#B497CF']} animationSpeed={8} variant="flow" glow={0.4}>УНАНА</GradientText></div><span className="intro-tagline">бяцхан ертөнц</span></div><button className="skip" onClick={close}>Алгасах <X size={15}/></button></div>;
}
export function MotionSection({children,className='',id}){
  const ref=useRef(null);
  useEffect(()=>{
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const node=ref.current;let frame=0;
    const update=()=>{frame=0;const r=node.getBoundingClientRect();const h=window.innerHeight;const progress=Math.max(0,Math.min(1,(h-r.top)/(h+r.height)));node.style.setProperty('--progress',progress.toFixed(3));};
    const scroll=()=>{if(!frame)frame=requestAnimationFrame(update)};
    update();window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',scroll);
    return()=>{window.removeEventListener('scroll',scroll);window.removeEventListener('resize',scroll);cancelAnimationFrame(frame)};
  },[]);
  return <section ref={ref} id={id} className={'motion-section '+className}>{children}</section>;
}
export function PointerPhoto({src,alt,className=''}){
  const ref=useRef(null);
  return <div className={'pointer-photo '+className} ref={ref} onPointerMove={e=>{
    if(e.pointerType==='touch'||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const r=e.currentTarget.getBoundingClientRect();e.currentTarget.style.setProperty('--mx',((e.clientX-r.left)/r.width-.5)*9+'px');e.currentTarget.style.setProperty('--my',((e.clientY-r.top)/r.height-.5)*9+'px')
  }} onPointerLeave={e=>{e.currentTarget.style.setProperty('--mx','0px');e.currentTarget.style.setProperty('--my','0px')}}><Photo src={src} alt={alt}/></div>;
}
export function Viewer({product}){
  // Actual spin sequences are used only if approved frames are supplied in angular order.
  const spin=Array.isArray(product.spinFrames)&&product.spinFrames.length>=24;
  const frames=spin?product.spinFrames:product.images;
  const [index,setIndex]=useState(0),[zoom,setZoom]=useState(1),[full,setFull]=useState(false);
  const drag=useRef(null);const viewport=useRef(null);
  useEffect(()=>{setIndex(0);setZoom(1);setFull(false)},[product.id]);
  useEffect(()=>{
    if(!full)return;const onKey=e=>{if(e.key==='Escape')setFull(false)};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey)
  },[full]);
  const step=n=>setIndex(i=>(i+n+frames.length)%frames.length);
  const start=e=>{if(frames.length<2)return;drag.current={x:e.clientX,index};e.currentTarget.setPointerCapture(e.pointerId)};
  const move=e=>{if(!drag.current||!spin)return;const n=Math.round((e.clientX-drag.current.x)/8);setIndex((drag.current.index+n%frames.length+frames.length)%frames.length)};
  const end=e=>{if(drag.current&&!spin&&Math.abs(e.clientX-drag.current.x)>45)step(e.clientX<drag.current.x?1:-1);drag.current=null};
  return <div className={'viewer '+(full?'viewer-full':'')} role={full?'dialog':undefined} aria-label="Бүтээгдэхүүний зураг">
    <div className="viewer-stage" ref={viewport} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={()=>drag.current=null} onDoubleClick={()=>setZoom(1)} style={{touchAction:frames.length>1?'pan-y':'auto'}}>
      <Photo src={frames[index]||product.thumb} alt={product.name+' — зураг '+(index+1)} eager style={{transform:'scale('+zoom+')'}}/>
      {full&&<button className="viewer-close icon" aria-label="Хаах" onClick={()=>setFull(false)}><X/></button>}
      {frames.length>1&&<><button className="view-arrow prev icon" aria-label="Өмнөх зураг" onPointerDown={e=>e.stopPropagation()} onClick={()=>step(-1)}><ArrowLeft/></button><button className="view-arrow next icon" aria-label="Дараах зураг" onPointerDown={e=>e.stopPropagation()} onClick={()=>step(1)}><ArrowRight/></button></>}
      <div className="view-badge">{spin?'360°':frames.length>1?'Зургийн цомог':'Бүтээгдэхүүний зураг'}</div>
    </div>
    <div className="viewer-tools"><span>{index+1} / {frames.length}</span><div><button className="icon" aria-label="Жижигрүүлэх" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,z-.25))}><Minus size={18}/></button><button className="icon" aria-label="Томруулах" disabled={zoom>=2.5} onClick={()=>setZoom(z=>Math.min(2.5,z+.25))}><Plus size={18}/></button><button className="icon" aria-label="Анхны харагдац" onClick={()=>{setZoom(1);setIndex(0)}}><RotateCcw size={17}/></button><button className="icon" aria-label="Дэлгэц дүүргэх" onClick={()=>setFull(f=>!f)}><Maximize2 size={17}/></button></div></div>
    {frames.length>1&&!spin&&<div className="thumbs">{frames.map((src,i)=><button key={src} className={index===i?'selected':''} onClick={()=>setIndex(i)} aria-label={'Зураг '+(i+1)}><Photo src={src} alt=""/></button>)}</div>}
    {spin?<p className="muted small">Хулгана эсвэл хуруугаар эргүүлнэ.</p>:<p className="muted small">360° зураг одоогоор нийлүүлэгдээгүй. Зургийн цомгийг үзээрэй.</p>}
  </div>;
}
