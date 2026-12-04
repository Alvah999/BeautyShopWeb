import React from 'react';
import {ArrowUpRight,ArrowRight,BookOpen,Ruler,Gift,Shirt} from 'lucide-react';
import {Photo} from './Media';
import {products,images,money} from './data';
import NewArrivals from './NewArrivals';
const logo=import.meta.env.BASE_URL+'images/unana-logo.webp';
export const categorySpreads=[
  {id:'girls',title:'Охид',image:images.girls,items:products.filter(p=>p.category==='girls')},
  {id:'boys',title:'Хөвгүүд',image:images.boys,items:products.filter(p=>p.category==='boys')},
  {id:'baby',title:'Нярай',image:images.baby,items:products.filter(p=>p.category==='baby')},
  {id:'everyday',title:'Өдөр тутмын хувцас',image:images.story,items:products.filter(p=>p.season!=='winter')},
  {id:'seasonal',title:'Улирлын коллекц',image:images.winter,items:products.filter(p=>p.season==='winter')}
];
export function AboutChapter({onNext}){return <div className="book-spread"><div className="paper-photo"><Photo src={images.story} alt="Хүүхдийн хувцасны жишээ зураг" eager/></div><div className="paper-page"><span className="paper-index">01 · Бидний тухай</span><h2>Хайраар<br/>сонгосон.</h2><div className="book-principles">{[['Халамж','Хүүхэд бүрийн тав тухыг эрхэмлэнэ.'],['Чанар','Өдөр бүрийн хэрэглээнд тохирсон сонголт.'],['Загвар','Бяцхан ертөнцийн өөрийн өнгө төрх.']].map(([name,copy])=><div key={name}><h3>{name}</h3><p>{copy}</p></div>)}</div><button className="paper-link" onClick={onNext}>Шинэ коллекц <ArrowUpRight size={17}/></button></div></div>}
export function ArrivalsChapter(props){return <div className="book-arrivals"><NewArrivals {...props}/></div>}
export function SaleChapter({card,onBrowse}){
 const deals=products.filter(p=>Number.isFinite(p.originalPrice)&&p.originalPrice>p.price&&p.price>0);
 return <div className="book-spread"><div className="sale-fold" aria-hidden="true"><span>%</span></div><div className="paper-page"><span className="paper-index">03 · Хямдрал</span><h2>Хямдрал.</h2>{deals.length?<div className="product-grid">{deals.slice(0,2).map(p=><div key={p.id}>{card(p)}<p><s>{money(p.originalPrice)}</s> · {Math.round((1-p.price/p.originalPrice)*100)}% хямд</p></div>)}</div>:<p>Одоогоор баталгаажсан хямдрал байхгүй.</p>}<button className="paper-link" onClick={onBrowse}>Бүх хувцсыг үзэх <ArrowUpRight size={17}/></button></div></div>
}
export function CatalogChapter({entry,card,browse,openTool,index}){return <div className="book-spread catalog-spread"><div className="paper-photo"><Photo src={entry.image} alt={entry.title+' — жишээ зураг'}/><h2 className="catalog-photo-title">{entry.title}.</h2></div><div className="paper-page"><div className="section-top"><span className="paper-index">{String(index).padStart(2,'0')} · Бүтээгдэхүүн</span><button className="paper-link" onClick={()=>browse(entry.id==='seasonal'?'winter':entry.id)}>Бүгдийг үзэх <ArrowUpRight size={15}/></button></div><div className="product-grid">{entry.items.slice(0,2).map(card)}</div><div className="paper-tools"><button onClick={()=>openTool('size')}><Ruler size={15}/> Хэмжээ</button><button onClick={()=>openTool('outfit')}><Shirt size={15}/> Хослол</button><button onClick={()=>openTool('gift')}><Gift size={15}/> Бэлэг</button></div><button className="paper-link" onClick={()=>browse('all')}>Бүтэн каталог <ArrowRight size={15}/></button></div></div>}
export function BackChapter({onHome,onInfo,onAccount}){return <div className="book-footer"><img className="footer-logo" src={logo} alt="Унана"/><div className="footer-surface"><h2>Өдөр бүр бяцхан баяр.</h2><div className="book-footer-links"><a href="https://www.facebook.com/61560306567204/" target="_blank" rel="noopener noreferrer">Facebook</a><button onClick={onInfo}>Хүргэлт, буцаалт</button><button onClick={onAccount}>Бүртгэл</button></div><p>© 2026 Унана</p><p className="footer-note">Жишээ каталог · бодит захиалга авахгүй.</p><button className="paper-link" onClick={onHome}><BookOpen size={15}/> Номын эхлэл</button></div></div>}
