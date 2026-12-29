// Die vier wachsenden Figuren der Countdowns, gezeichnet aus Formeln. t ist der Anteil der vergangenen Zeit, 0 bis 1.
// Licht kommt von links oben wie bei der Sonne. Nur feste Zeichnungen, hier landet nie eine Eingabe.
import { svg } from './dom.js';
export const FIGUREN = [{ id: 'falter', name: 'Schmetterling' }, { id: 'tulpen', name: 'Tulpe' }, { id: 'dahlie', name: 'Dahlie' }, { id: 'glocken', name: 'Glockenblume' }];
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
const F={rosa:'#F79FB4',beere:'#DE6C89',koralle:'#F9AE90',gelb:'#FBDD85',mint:'#9FDAC6',tuerkis:'#63B3A5',petrol:'#2B6E6C',blatt:'#6DBB8F',blattd:'#3F9676',creme:'#FFF3DC'};
const r=n=>+n.toFixed(1),kl=(x)=>Math.max(0,Math.min(1,x)),seg=(t,a,b)=>{const x=kl((t-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,k)=>a+(b-a)*k;
let nr=0;
export function zeichnung(art, t) {
 const id='p'+(++nr),benutzt=new Set(),g=f=>{benutzt.add(f);return `url(#${id}${f})`};
 const el=(cx,cy,rx,ry,f,rot=0)=>`<ellipse cx="${r(cx)}" cy="${r(cy)}" rx="${r(rx)}" ry="${r(ry)}" fill="${g(f)}"${rot?` transform="rotate(${r(rot)} ${r(cx)} ${r(cy)})"`:''}/>`;
 const ball=(x,y,q,f)=>q<.4?'':el(x,y,q,q,f);
 // Blatt: wächst von (x,y) in Richtung w (Grad, 0 = oben)
 const blatt=(x,y,l,w,f='blatt',dick=.34)=>l<2?'':`<g transform="translate(${r(x)} ${r(y)}) rotate(${r(w)})"><path d="M0 0C${r(-l*dick*1.5)} ${r(-l*.35)} ${r(-l*dick)} ${r(-l*.85)} 0 ${r(-l)}C${r(l*dick)} ${r(-l*.85)} ${r(l*dick*1.5)} ${r(-l*.35)} 0 0z" fill="${g(f)}"/><path d="M0 ${r(-l*.1)}V${r(-l*.78)}" stroke="#fff" stroke-opacity=".45" stroke-width="${r(Math.max(.8,l*.045))}" stroke-linecap="round"/></g>`;
 // Stiel entlang einer Kurve bis zum Anteil k
 const bez=(p,k)=>{const u=1-k;return [0,1].map(i=>u*u*u*p[0][i]+3*u*u*k*p[1][i]+3*u*k*k*p[2][i]+k*k*k*p[3][i])};
 const linie=(pt,k,w,f='blattd')=>{if(k<=.005)return '';const n=Math.max(4,Math.ceil(110*k));const d=Array.from({length:n+1},(_,i)=>pt(k*i/n).map(r).join(' ')).join('L');
  return `<path d="M${d}" fill="none" stroke="${F[f]}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${d}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${r(w*.3)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${r(-w*.18)} 0)"/>`};
 const topf=(f)=>`<ellipse cx="102" cy="228" rx="46" ry="6" fill="#1F4540" opacity=".12"/><path d="M66 184h68c1 27-9 44-34 44s-35-17-34-44z" fill="${g(f)}"/><path d="M66 188h68l-1 9c-20 5-46 5-66 0z" fill="#1F4540" opacity=".09"/><rect x="60" y="175" width="80" height="15" rx="7.500" fill="${g(f)}"/><path d="M70 180h26" stroke="#fff" stroke-opacity=".55" stroke-width="3.500" stroke-linecap="round"/>`;
 let s='',pot='';
 // Schmetterling: Gesicht wie bei der Sonne, zwei Striche und ein Lächeln
 const INK='#1F4540',strich=(d,w,f=INK)=>`<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const gesicht=(x,y,q)=>strich(`M${r(x-6*q)} ${r(y-3*q)}v${r(4*q)}M${r(x+6*q)} ${r(y-3*q)}v${r(4*q)}`,r(2.6*q))+strich(`M${r(x-4*q)} ${r(y+5*q)}q${r(4*q)} ${r(4*q)} ${r(8*q)} 0`,r(2.2*q));
 const schatten=(w)=>`<ellipse cx="100" cy="229" rx="${r(w)}" ry="5.500" fill="${INK}" opacity=".12"/>`;
 const BUNT=['rosa','gelb','mint','koralle','tuerkis','beere'];
 if(art==='falter'){
  // Zweig, Raupe, Puppe, Schmetterling
  s+=schatten(34)+strich('M100 228C96 170 108 110 92 34','7','#B98552')+strich('M97 228C93 170 105 110 90 36','1.8','#E8C79B')+strich('M94 56C112 40 134 38 158 44','5','#B98552');
  s+=blatt(99,196,44,62,'blatt')+blatt(100,150,38,-66,'blattd')+blatt(95,44,34,-28,'blatt')+blatt(156,44,26,66,'blattd');
  if(t<.36){const n=2+Math.floor(kl(t/.35)*6.99*.72),q=lerp(1.05,1.35,kl(t/.35)),x0=108,y0=172;
   s+=blatt(94,186,86,68,'blattd',.3);
   for(let i=0;i<n;i++)s+=ball(x0+i*11*q,y0+9-i*4-Math.sin(i/(n)*Math.PI)*13*q,(9.500+(i===n-1?3:0))*q,i===n-1?'gelb':BUNT[(i*2+1)%6]);
   const hx=x0+(n-1)*11*q,hy=y0+9-(n-1)*4-Math.sin((n-1)/n*Math.PI)*13*q;s+=strich(`M${r(hx-4*q)} ${r(hy-11*q)}q-3-8-7-9M${r(hx+4*q)} ${r(hy-11*q)}q3-8 7-9`,2.2)+gesicht(hx,hy,q*.75)}
  else if(t<.64){const k=kl((t-.36)/.28);s+=strich('M134 41v12',2.6,'#B98552')+`<path d="M134 50c-15 5-20 24-15 44 3 14 9 25 15 32 6-7 12-18 15-32 5-20 0-39-15-44z" fill="${g('blatt')}"/>`;
   ['gelb','koralle','rosa','tuerkis'].forEach((f,i)=>{const q=seg(k,i*.22,i*.22+.32);if(q>0){const y=112-i*15,w=(10+i*2.700)*q;s+=`<path d="M${r(134-w)} ${y}q${r(w)} 9 ${r(w*2)} 0" stroke="${F[f]}" stroke-width="7" stroke-linecap="round" fill="none"/>`}});s+=strich('M125 64q-5 10-3 24',3.5,'#FFFFFF99')}
  else{const k=seg(t,.6,1),q=lerp(.42,1,k),x=100,y=100;s+=`<g transform="translate(${x} ${y}) scale(${r(q*100)/100}) rotate(${r(lerp(-14,0,k))})">`;
   [-1,1].forEach(v=>{s+=`<g transform="scale(${r(v*lerp(.5,1,k)*100)/100} 1)">`+`<path d="M4 6C26 8 58 20 54 44 51 64 26 66 14 46 7 34 4 20 4 6z" fill="${g('tuerkis')}"/>`+`<path d="M4 4C10-28 40-66 72-58 98-50 84-4 56 8 38 16 16 12 4 4z" fill="${g('rosa')}"/>`+el(56,-32,17*k+3,14*k+3,'gelb',-35)+el(57,-32,8*k,6*k,'koralle',-35)+el(35,38,11*k+1,9*k+1,'mint',30)+el(32,-9,8*k,6*k,'beere',-20)+el(74,-44,4*k,3.5*k,'creme')+el(70,-14,4*k,3.5*k,'creme')+`</g>`});
   s+=el(0,18,7,32,'petrol')+ball(0,-20,12,'gelb')+gesicht(0,-20,.8)+strich('M-4-31q-4-15-13-18M4-31q4-15 13-18',2.6)+ball(-17,-49,3,'koralle')+ball(17,-49,3,'koralle')+`</g>`}}
 if(art==='tulpen'){pot='tuerkis';
  const T=[[[[96,180],[90,150],[66,130],[56,92]],.14,.8,'gelb','koralle',-10],[[[106,180],[112,150],[136,136],[147,104]],.3,1,'koralle','beere',12],[[[101,180],[100,140],[102,100],[101,58]],0,.66,'rosa','beere',0]];
  s+=blatt(92,182,lerp(16,74,seg(t,0,.5)),-24,'blattd',.17)+blatt(110,182,lerp(9,68,seg(t,.08,.6)),27,'blatt',.17);
  T.forEach(([P,a,b,f,f2,w])=>{const k=seg(t,a,a+(b-a)*.7);if(k<=0&&a>0)return;const hh=Math.max(k,a?0:.08),pt=q=>bez(P,q);s+=linie(pt,hh,5.5);const [x,y]=pt(hh),q=lerp(.28,1,seg(t,a+(b-a)*.3,b)),off=seg(t,a+(b-a)*.6,b),H=46*q,B=15*q;
   const zu=t<a+(b-a)*.35;s+=`<g transform="translate(${r(x)} ${r(y+3)}) rotate(${w})">`+(zu?el(0,-H*.42,B*.75,H*.46,'blatt'):el(-B*(.45+.35*off),-H*.52,B*.72,H*.5,f2,-9*off-3)+el(B*(.45+.35*off),-H*.52,B*.72,H*.5,f2,9*off+3)+el(0,-H*.47,B*.92,H*.48,f))+`</g>`});
  s+=blatt(101,184,lerp(10,50,seg(t,.2,.7)),-7,'blatt',.2)}
 if(art==='dahlie'){pot='mint';
  const h=lerp(.1,1,seg(t,0,.62)),P=[[100,180],[92,150],[110,115],[101,74]],pt=k=>bez(P,k);s+=linie(pt,h,6.5);
  [[.18,-62,44],[.3,58,42],[.5,-56,36],[.62,55,32]].forEach(([k,w,l],i)=>{const q=seg(t,k*.62,k*.62+.3);if(h>k){const [x,y]=pt(k);s+=blatt(x,y,l*q,w,i%2?'blatt':'blattd')}});
  const [x,y]=pt(h),auf=seg(t,.45,1),kn=seg(t,.22,.5);
  if(t<.3){const q=1-seg(t,.2,.3);s+=blatt(x,y+2,17*q,-42)+blatt(x,y+2,17*q,42)}
  if(auf<=0)s+=ball(x,y-3,lerp(0,13,kn),'blatt')+(kn>.5?ball(x,y-6,8*kn,'beere'):'');
  else{const R=lerp(15,54,auf);s+=ball(x,y,R*.62,'blattd');
   [[13,1,'beere',0],[12,.8,'rosa',14],[10,.6,'koralle',0],[8,.4,'gelb',20]].forEach(([n,q,f,d])=>{for(let i=0;i<n;i++){const w=i/n*360+d,a=w*Math.PI/180,L=R*q;s+=el(x+Math.sin(a)*L*.62,y-Math.cos(a)*L*.62,L*.24+1,L*.42,f,w)}});s+=ball(x,y,R*.17,'koralle')}}
 if(art==='glocken'){pot='koralle';
  const P=[[98,180],[30,96],[62,2],[176,70]],pt=k=>bez(P,k),h=lerp(.12,1,seg(t,0,.72));
  s+=blatt(95,182,lerp(12,62,seg(t,0,.45)),-38,'blatt',.22)+blatt(105,182,lerp(8,56,seg(t,.1,.55)),40,'blattd',.22)+linie(pt,h,5.5);
  if(t<.3){const [x,y]=pt(h);s+=ball(x,y-1,5,'blatt')}
  const G=[[.43,'tuerkis',.86],[.59,'rosa',.86],[.71,'gelb',.8],[.82,'koralle',.72],[.915,'mint',.62],[1,'beere',.5]];
  G.forEach(([k,f,gr],i)=>{if(h<k-.005)return;const a=.28+i*.1,q=seg(t,a,a+.24)*gr;if(q<.05)return;const [x,y]=pt(k),st=9*q;
   s+=`<path d="M${r(x)} ${r(y)}v${r(st)}" stroke="${F.blattd}" stroke-width="2.600" stroke-linecap="round"/><g transform="translate(${r(x)} ${r(y+st)}) scale(${r(q*100)/100})">`+(q<.35*gr?el(0,10,10,13,f):`<ellipse cx="0" cy="35" rx="4.500" ry="5" fill="${g('creme')}"/><path d="M0 0C-13 0-13 14-15 22-16 27-20 30-20 32c0 3 6 1 9 1 4 0 7 4 11 4s7-4 11-4c3 0 9 2 9-1 0-2-4-5-5-10C13 14 13 0 0 0z" fill="${g(f)}"/><path d="M-5 6c-3 5-3 10-4 15" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>`)+`</g>`})}
 const defs=()=>[...benutzt].map(f=>`<radialGradient id="${id}${f}" cx=".34" cy=".24" r=".85"><stop offset="0" stop-color="${mix(F[f],'#FFFFFF',.62)}"/><stop offset=".5" stop-color="${F[f]}"/><stop offset="1" stop-color="${mix(F[f],f==='gelb'||f==='creme'?'#E39A5A':f==='rosa'||f==='koralle'||f==='beere'?'#B53F63':'#1F5E5A',.42)}"/></radialGradient>`).join('');
 const unten = pot ? topf(pot) : ''; // vor defs(), damit auch die Farbe des Topfs angelegt wird
 return `<defs>${defs()}</defs>${s}${unten}`;
}
// gross: ganzes Feld für den Vollbildschirm, sonst eng beschnitten
export const figur = (art, t, klasse = '', gross = false) => svg(gross ? 200 : 160, 240, gross ? '0 0 200 240' : '20 0 160 240', zeichnung(art, t), `figur ${klasse}`);
