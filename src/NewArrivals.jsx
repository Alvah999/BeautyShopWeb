import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight, Heart } from 'lucide-react';
import CircularGallery from './CircularGallery';
import { Photo } from './Media';
import { products, money } from './data';
import './NewArrivals.css';

// Use the existing catalog. No placeholder pictures, extra products or invented stock.
const arrivals = products.filter(p => p.new);
const items = arrivals.map(p => ({
  id: p.id,
  image: p.thumb,
  text: p.name+' · '+money(p.price),
  description: money(p.price)
}));

export default function NewArrivals({onOpen,onBrowse,likes=[],onLike=()=>{},forceSimple=false}) {
  const [fallback,setFallback] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [active,setActive] = useState(0);
  const [request,setRequest] = useState(null);
  const selectedButton=useRef(null);
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width: 767px)').matches);
  useEffect(()=>{const m=window.matchMedia('(max-width: 767px)');const update=()=>setMobile(m.matches);m.addEventListener('change',update);return()=>m.removeEventListener('change',update)},[]);
  const step=delta=>{const index=(active+delta+items.length)%items.length;setActive(index);setRequest({index});};
  if (!items.length) return null;
  const selected = arrivals[active] || arrivals[0];
  return (
    <section className="arrivals" id="new-arrivals" aria-labelledby="arrivals-title">
      <div className="section-top arrivals-heading">
        <h2 id="arrivals-title">Шинэ коллекц</h2>
        <button className="text-link" onClick={onBrowse}>Бүгдийг үзэх <ArrowUpRight size={17}/></button>
      </div>
      {fallback||forceSimple||mobile ? (
        <div className="arrivals-strip" aria-label="Шинэ бүтээгдэхүүнүүд">
          {arrivals.map(p => (
            <div key={p.id} className="arrival-tile"><button className="arrival-tile" onClick={() => onOpen(p.id)}>
              <div className="arrival-photo"><Photo src={p.thumb} alt={p.name+' — жишээ зураг'}/></div>
              <span>{p.name}</span><strong>{money(p.price)}</strong></button><button className={'icon '+(likes.includes(p.id)?'arrival-liked':'')} aria-label={'Хадгалах '+p.name} aria-pressed={likes.includes(p.id)} onClick={()=>onLike(p.id)}><Heart size={19} fill={likes.includes(p.id)?'currentColor':'none'}/></button></div>
          ))}
        </div>
      ) : (
        <>
          <div className="arrivals-gallery">
            <CircularGallery
              items={items}
              aria-label="Шинэ бүтээгдэхүүний интерактив цомог"
              bend={1.8}
              textColor="#302b35"
              font="bold 28px Arial"
              borderRadius={0.04}
              scrollSpeed={2}
              scrollEase={0.065}
              itemSize={1.18}
              itemAspect={0.78}
              gap={0.2}
              wave={0.55}
              shadow={0.12}
              fadeEdges={0.09}
              dpr={1.5}
              autoScroll={0}
              openOnClick={false}
              onActiveChange={setActive}
              navigationRequest={request}
              onItemClick={item=>{selectedButton.current?.focus({preventScroll:true});onOpen(item.id)}}
              onUnavailable={()=>setFallback(true)}
            />
          </div>
          <div className="arrivals-controls">
            <span className="arrivals-hint">Чирж үзэх · Сонгож нээх</span>
            <div className="arrival-buttons"><button className="arrival-step" aria-label="Өмнөх бүтээгдэхүүн" onClick={()=>step(-1)}><ArrowLeft size={18}/></button><button ref={selectedButton} className="arrivals-selected" onClick={()=>onOpen(selected.id)}>
              <span>{selected.name}</span><strong>{money(selected.price)}</strong><ArrowUpRight size={17}/></button><button className="arrival-step" aria-label="Дараах бүтээгдэхүүн" onClick={()=>step(1)}><ArrowRight size={18}/></button><button className={"icon "+(likes.includes(selected.id)?"arrival-liked":"")} aria-label="Хадгалах" aria-pressed={likes.includes(selected.id)} onClick={()=>onLike(selected.id)}><Heart size={19} fill={likes.includes(selected.id)?"currentColor":"none"}/></button></div>
            <button className="text-link" onClick={()=>setFallback(true)}>Энгийн харагдац</button>
          </div>
        </>
      )}
    </section>
  );
}
