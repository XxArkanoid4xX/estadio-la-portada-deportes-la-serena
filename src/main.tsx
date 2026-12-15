import { createRoot } from 'react-dom/client';
import { ArrowDown, ArrowUpRight, BookOpen, MapPin } from 'lucide-react';
import { Viewer } from './ui/Viewer.tsx';
import './style.css';

const sources={
  design:'https://www.archdaily.com/es/02-229192/estadio-la-portada-en-la-serena',
  obra:'https://old.cchc.cl/uploads/archivos/archivos/En-Concreto-mayo-2015.pdf#page=40',
  event:'https://www.diarioeldia.cl/noticias/2026/05/26/139008-la-portada-tendra-aforo-de-10500-personas-y-presencia-de-ambas-hinchadas',
  history:'https://www.diarioeldia.cl/noticias/2020/05/15/71376-a-cinco-anos-de-la-reinauguracion-del-estadio-la-portada-de-la-serena',
  photo:'https://commons.wikimedia.org/wiki/File:Portada_2015_2.jpg',
  club:'https://www.cdlaserena.cl/',
};
const facts=[['105 × 68 m','Cancha de césped natural'],['8 carriles','Pista atlética'],['2015','Reinauguración'],['18.000–18.501','Referencias de proyecto y obra']];

function App(){
  return <>
    <a className="skip" href="#explorador">Ir al selector de asientos</a>
    <header className="topbar">
      <div className="shell nav">
        <a href="#inicio" className="brand">
          <img src="/escudo.png" width="46" height="46" alt=""/>
          <span><strong>LA PORTADA</strong><small>DEPORTES LA SERENA</small></span>
        </a>
        <nav aria-label="Navegación principal"><a href="#explorador">Asientos</a><a href="#recinto">El recinto</a>
          <a href="#guia"><BookOpen size={15} aria-hidden="true"/><span>Guía</span></a></nav>
      </div>
    </header>
    <main id="inicio" className="shell">
      <section className="intro" aria-labelledby="title">
        <div><p className="eyebrow"><MapPin size={15} aria-hidden="true"/> La Serena, Región de Coquimbo</p>
          <h1 id="title">ESTADIO <span>LA PORTADA</span></h1>
        </div>
        <div className="intro-action">
          <p>Elige dónde sentarte y mira la cancha desde esa ubicación.</p>
          <a href="#explorador" className="button primary">Encontrar mi asiento <ArrowDown size={16} aria-hidden="true"/></a>
        </div>
      </section>
      <Viewer/>
      <section id="guia" className="guide" aria-labelledby="guide-title">
        <h2 id="guide-title">Del plano a la cancha</h2>
        <ol>
          <li><strong>Elige tu tribuna</strong><p>Usa el plano y elige un sector y una fila, o busca un código del visor.</p></li>
          <li><strong>Mira desde la butaca</strong><p>Pulsa «Ver desde mi asiento». Arrastra para mirar o pellizca para acercar.</p></li>
          <li><strong>Compara otra vista</strong><p>Vuelve al plano y elige otra ubicación. Usa «Comparar con anterior» para alternar entre las dos.</p></li>
        </ol>
      </section>
      <section id="recinto" className="site" aria-labelledby="site-title">
        <div className="site-copy">
          <p className="eyebrow"><MapPin size={15} aria-hidden="true"/> Av. Estadio y Amunátegui</p>
          <h2 id="site-title">La casa granate</h2>
          <p>La Portada abrió el 26 de agosto de 1952. El recinto actual, reconstruido entre 2013 y 2015, se reinauguró el 13 de mayo y fue sede de la Copa América de ese año.</p>
          <dl>{facts.map(([value,name])=><div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          <p>La capacidad publicada del recinto y el aforo autorizado para cada partido pueden diferir. Las filas, sectores y códigos del visor son referenciales.</p>
          <div className="links"><a href={sources.design}>Planos del IND <ArrowUpRight size={14} aria-hidden="true"/></a>
            <a href={sources.obra}>Ficha de la obra <ArrowUpRight size={14} aria-hidden="true"/></a>
            <a href={sources.event}>Aforo por partido <ArrowUpRight size={14} aria-hidden="true"/></a>
            <a href={sources.history}>Historia <ArrowUpRight size={14} aria-hidden="true"/></a></div>
        </div>
        <figure><img src="/la-portada.webp" width="907" height="550" loading="lazy"
          alt="Campo de La Portada visto desde las gradas durante la Copa América de 2015"/>
          <figcaption>La Portada, 2015. <a href={sources.photo}>Cakitarika, Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</figcaption></figure>
      </section>
    </main>
    <footer><div className="shell footer-row"><span>Estadio La Portada 3D · Visualización independiente</span>
      <a href={sources.club}>Club Deportes La Serena <ArrowUpRight size={14} aria-hidden="true"/></a></div></footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<App/>);
