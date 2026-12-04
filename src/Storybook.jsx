import React,{lazy,Suspense,useCallback,useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowLeft,ArrowRight,BookOpen} from 'lucide-react';
import GradientText from './GradientText';
import {CHAPTERS,narrativeAt,chapterStop,clamp} from './bookTimeline';
import './storybook.css';
const BookScene=lazy(()=>import('./BookScene'));
const logo=import.meta.env.BASE_URL+'images/unana-logo.webp';
const media=query=>window.matchMedia(query).matches;
function Cover({onSkip,onNext,simple,back=false}){
  return <div className={'book-cover-content '+(back?'back-cover-content':'')}><div className="cover-identity">{simple&&<img className="cover-original-logo" src={logo} alt="Унана"/>}<h1><GradientText colors={['#5227FF','#FF9FFC','#B497CF']} animationSpeed={8} variant="flow" glow={0.4}>УНАНА</GradientText></h1>{simple&&<p>Бяцхан ертөнц.</p>}</div>{!back&&<div className="cover-actions"><button onClick={onNext} className="cover-next">Номыг нээх <ArrowDown size={16}/></button><button onClick={onSkip}>Дэлгүүр үзэх <ArrowRight size={15}/></button></div>}</div>;
}
class SceneBoundary extends React.Component {
  state={failed:false};static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.onFailure()}
  render(){return this.state.failed?null:this.props.children}
}
export default function Storybook({controllerRef,chapters,active,setActive,simple,setSimple}){
  const [narrow,setNarrow]=useState(()=>media('(max-width: 767px), (max-height: 560px)'));
  const [ready,setReady]=useState(false),[turning,setTurning]=useState(false);
  const [visited,setVisited]=useState(()=>new Set([0]));
  const region=useRef(null),stage=useRef(null),frame=useRef(null),progressRef=useRef(narrativeAt(0)),invalidateRef=useRef(null),activeRef=useRef(0),turnRef=useRef(false),pending=useRef(null);
  const plain=simple||narrow;
  const fail=useCallback(()=>setSimple(true),[setSimple]);
  useEffect(()=>{
    const m=window.matchMedia('(max-width: 767px), (max-height: 560px)'),r=window.matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>{setNarrow(m.matches);if(r.matches)setSimple(true)};
    m.addEventListener('change',change);r.addEventListener('change',change);change();
    return()=>{m.removeEventListener('change',change);r.removeEventListener('change',change)};
  },[setSimple]);
  const go=useCallback((id,instant=false)=>{
    const target=CHAPTERS.findIndex(c=>c.id===id);if(target<0)return;
    if(simple){document.getElementById('chapter-'+id)?.scrollIntoView({behavior:instant?'instant':'smooth',block:'start'});return}
    if(!region.current||!stage.current)return;
    const top=region.current.getBoundingClientRect().top+window.scrollY-parseFloat(getComputedStyle(stage.current).top||'0');
    const travel=region.current.offsetHeight-stage.current.offsetHeight;
    window.scrollTo({top:Math.max(0,top+travel*chapterStop(id)+(target?1:0)),behavior:instant?'instant':'smooth'});
  },[simple]);
  useLayoutEffect(()=>{controllerRef.current={go};return()=>{controllerRef.current=null}},[controllerRef,go]);
  useEffect(()=>{
    if(simple){
      const obs=new IntersectionObserver(entries=>{const hit=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];if(hit)setActive(Number(hit.target.dataset.chapter))},{rootMargin:'-24% 0px -35% 0px'});
      region.current?.querySelectorAll('[data-simple-page]').forEach(el=>obs.observe(el));
      return()=>obs.disconnect();
    }
    let raf=0;
    const update=()=>{
      raf=0;if(!region.current||!stage.current)return;
      const offset=parseFloat(getComputedStyle(stage.current).top||'0');
      const top=region.current.getBoundingClientRect().top-offset;
      const travel=Math.max(1,region.current.offsetHeight-stage.current.offsetHeight);
      const n=narrativeAt(clamp(-top/travel));progressRef.current=n;
      frame.current?.style.setProperty('--turn',String(n.turn));
      frame.current?.style.setProperty('--turn-angle',String(-180*n.turn)+'deg');
      frame.current?.style.setProperty('--turn-shadow',String(Math.sin(Math.PI*n.turn)));
      if(n.index!==activeRef.current){activeRef.current=n.index;setActive(n.index);setVisited(old=>new Set([...old,n.index]));}
      if(turnRef.current!==n.turning){turnRef.current=n.turning;setTurning(n.turning)}
      invalidateRef.current?.();
    };
    const wake=()=>{if(!raf)raf=requestAnimationFrame(update)};
    update();window.addEventListener('scroll',wake,{passive:true});window.addEventListener('resize',wake);
    const ro=new ResizeObserver(wake);ro.observe(region.current);ro.observe(stage.current);
    return()=>{cancelAnimationFrame(raf);ro.disconnect();window.removeEventListener('scroll',wake);window.removeEventListener('resize',wake)};
  },[simple,setActive]);
  // Keep the user's place when switching visual modes.
  useEffect(()=>{if(pending.current!==null){go(CHAPTERS[pending.current].id,true);pending.current=null}},[simple,go]);
  const switchMode=()=>{pending.current=active;setSimple(v=>!v)};
  const page=(c,i,flat)=>i===0?<Cover simple={flat} onNext={()=>go('about')} onSkip={()=>go('girls')}/>:chapters[c.id];
  const controls=<div className="book-controls"><button aria-label="Өмнөх хуудас" disabled={active===0} onClick={()=>go(CHAPTERS[active-1].id)}><ArrowLeft size={20}/></button><span aria-live="polite">{String(active).padStart(2,'0')} / {String(CHAPTERS.length-1).padStart(2,'0')} · {CHAPTERS[active]?.title}</span><button aria-label="Дараах хуудас" disabled={active===CHAPTERS.length-1} onClick={()=>go(CHAPTERS[active+1].id)}><ArrowRight size={20}/></button><button className="book-mode" onClick={switchMode}><BookOpen size={17}/> {simple?'3D ном':'Энгийн харагдац'}</button></div>;
  if(simple)return <main ref={region} className="storybook simple-book" id="top">{CHAPTERS.map((c,i)=><section key={c.id} id={'chapter-'+c.id} className={'simple-sheet '+(i===0?'simple-cover':'')+(c.id==='back'?' simple-back':'')} data-chapter={i} data-simple-page="">{page(c,i,true)}</section>)}<div className="simple-controls">{controls}</div></main>;
  return <main id="top" className={'storybook '+(narrow?'portrait-book':'desktop-book')} ref={region}>
    <div ref={stage} className="book-stage"><div className="book-frame" ref={frame} data-turning={turning?'true':'false'} data-cover={active===0?'true':'false'} data-back={active===CHAPTERS.length-1?'true':'false'}>
      {!narrow&&<SceneBoundary onFailure={fail}><Suspense fallback={<div className="book-loading">Номыг бэлтгэж байна…</div>}><BookScene progressRef={progressRef} invalidateRef={invalidateRef} onFailure={fail}/></Suspense></SceneBoundary>}
      {CHAPTERS.map((c,i)=>(visited.has(i)||i===active)&&<section key={c.id} id={'chapter-'+c.id} data-chapter={i} hidden={i!==active} inert={turning||i!==active?true:undefined} className={'book-panel '+(i===0?'cover-panel':i===CHAPTERS.length-1?'back-panel':'spread-panel')} aria-label={c.title}>{page(c,i,plain)}</section>)}
      {narrow&&turning&&<div className="portrait-turn" aria-hidden="true"><span>{CHAPTERS[Math.min(active+1,CHAPTERS.length-1)].title}</span></div>}
    </div>{controls}</div>
  </main>;
}
