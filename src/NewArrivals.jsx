import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import CircularGallery from './CircularGallery';
import { Photo } from './Media';
import { products, money } from './data';
import './NewArrivals.css';

// Use the existing catalog. No placeholder pictures, extra products or invented stock.
const arrivals = products.filter(p => p.new);
const items = arrivals.map(p => ({
  id: p.id,
  image: p.thumb,
  text: p.name,
  description: money(p.price)
}));

export default function NewArrivals({onOpen,onBrowse}) {
  const [fallback,setFallback] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [active,setActive] = useState(0);
  if (!items.length) return null;
  const selected = arrivals[active] || arrivals[0];
  return (
    <section className="arrivals" id="new-arrivals" aria-labelledby="arrivals-title">
      <div className="section-top arrivals-heading">
        <h2 id="arrivals-title">Шинэ коллекц</h2>
        <button className="text-link" onClick={onBrowse}>Бүгдийг үзэх <ArrowUpRight size={17}/></button>
      </div>
      {fallback ? (
        <div className="arrivals-strip" aria-label="Шинэ бүтээгдэхүүнүүд">
          {arrivals.map(p => (
            <button key={p.id} className="arrival-tile" onClick={() => onOpen(p.id)}>
              <div className="arrival-photo"><Photo src={p.thumb} alt={p.name+' — жишээ зураг'}/></div>
              <span>{p.name}</span><strong>{money(p.price)}</strong>
            </button>
          ))}
        </div>
      ) : (
        <>
          <div className="arrivals-gallery">
            <CircularGallery
              items={items}
              aria-label="Шинэ бүтээгдэхүүний интерактив цомог"
              bend={2.5}
              textColor="#302b35"
              font="bold 28px Arial"
              borderRadius={0.04}
              scrollSpeed={2}
              scrollEase={0.065}
              itemSize={0.98}
              itemAspect={0.78}
              gap={0.2}
              wave={0.55}
              shadow={0.12}
              fadeEdges={0.09}
              dpr={1.5}
              autoScroll={0}
              openOnClick={false}
              onActiveChange={setActive}
              onItemClick={item=>onOpen(item.id)}
              onUnavailable={()=>setFallback(true)}
            />
          </div>
          <div className="arrivals-controls">
            <span className="arrivals-hint">Чирж үзэх · Сонгож нээх</span>
            <button className="arrivals-selected" onClick={()=>onOpen(selected.id)}>
              <span>{selected.name}</span><strong>{money(selected.price)}</strong><ArrowUpRight size={17}/>
            </button>
            <button className="text-link" onClick={()=>setFallback(true)}>Энгийн харагдац</button>
          </div>
        </>
      )}
    </section>
  );
}
