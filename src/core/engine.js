// @ts-nocheck
/* Aus der Einzeldatei übernommene Berechnungs- und Zeichenlogik (unverändert). */

const G=32, RAD=18, KEY="liniennetz-v2";
const DIRS={N:[0,-1],NE:[1,-1],E:[1,0],SE:[1,1],S:[0,1],SW:[-1,1],W:[-1,0],NW:[-1,-1]};
const TN={stop:"Station normal",end:"Endstation",h1:"Überschrift 1",h2:"Überschrift 2",sub:"Untertitel",text:"Normaler Text und Legende",en:"Übersetzung der Legendenüberschriften",water:"Gewässerbeschriftung",area:"Gebietsbeschriftung (Ländernamen)",badge:"Text im Linienbadge",leg:"Legendentext",arrow:"Pfeilspitzenbeschriftung"};
const T=(size,b=0,color="#111111")=>({font:"Segoe UI",size,color,b,i:0,u:0});
const defDesign=()=>({cats:[{id:"c1",name:"Häufig bedient",w:8,dash:""},{id:"c2",name:"Selten bedient",w:5,dash:"dash"}],tpl:{stop:T(14),end:T(14,1),h1:T(30,1),h2:T(22,1),sub:T(16,0,"#555555"),text:T(13),en:{...T(15,0,"#777777"),i:1},water:{...T(14,0,"#4a86b8"),i:1},area:{...T(15,1,"#8a8a8a")},badge:T(10,1),leg:T(13),arrow:T(14)},ostyles:[{id:"o1",name:"Fluss",color:"#7ab8e8",w:6,dash:"",smooth:0,area:0},{id:"o2",name:"Ländergrenze",color:"#9a9a9a",w:3,dash:"dash",smooth:0,area:0},{id:"o3",name:"Bahnstrecke (nicht bedient)",color:"#6b6b6b",w:5,dash:"",smooth:0,area:0}]});
const DT=defDesign().tpl;
const empty=d=>({design:d||defDesign(),lanes:"straight",lineOutline:1,nameBg:0,title:{on:1,text:"Liniennetz",sub:"Regionalverkehr",x:1,y:1},legend:{on:1,x:44,y:2},stops:[],lines:[]});
function load(){try{const s=JSON.parse(localStorage[KEY]);return s&&s.design?s:empty()}catch(e){return empty()}}
let S=empty(), sel=null, drag=null, zoom=1, uid=Date.now()%100000, info={}, open={plan:1,design:1,draw:1,check:1};
let cur=null, ustack=[], rstack=[], lastCh=0, sq="", dirty=false, fh=null;
const $=q=>document.querySelector(q), id=()=>"i"+(uid++);
const stop=i=>S.stops.find(s=>s.id===i), line=i=>S.lines.find(l=>l.id===i);
const TP=k=>S.design.tpl[k]||DT[k], TR=()=>({legend:"Key",list:"List of lines",notes:"Notes",...(S.design.tr||{})});
const CW=()=>S.cols||56, CH=()=>S.rows||36;
const SP=()=>({size:"m",tc:"#9a9a9a",bw:3,color:"#222222",fill:"#ffffff",cw:2,cc:"#222222",...(S.design.stop||{})});
const LT=k=>({legend:"Legende",list:"Linienübersicht",notes:"Anmerkungen",plain:"Haltestelle von allen Linien bedient",part:"Haltestelle nur von den markierten Linien bedient",dirAll:"Haltestelle von allen Linien nur in Pfeilrichtung bedient",dirSome:"Haltestelle von den markierten Linien nur in Pfeilrichtung bedient",temp:"Zeitweise Bedienung",zig:"Kopplung (Züge fahren zusammen, Flügelung)",...(S.design.legtxt||{})})[k];
const nodes=s=>[{id:s.id,sid:s.id,x:s.x,y:s.y,wp:s.wp},...(s.alt||[]).map((a,i)=>({id:s.id+"#"+(i+1),sid:s.id,x:a.x,y:a.y}))];
const posOf=n=>{const [sid,k]=n.split("#"),s=stop(sid);return s&&(k?(s.alt||[])[k-1]:s)};
const PAL=["#8e1b1b","#d62828","#e53935","#e8590c","#f08a00","#f2a900","#f2c300","#c0ca33","#7cb518","#2a9d4a","#1b7a3a","#00a676","#00a6a6","#00bcd4","#3fa7e0","#1d6fb8","#0b3d91","#3949ab","#7b3fb3","#9c27b0","#c2185b","#e0457b","#f48fb1","#a1887f","#8c5a2b","#5d4037","#4a5d6b","#9e9e9e","#616161","#1a1a1a"];
const recent=()=>{try{return JSON.parse(localStorage["liniennetz-colors"])||[]}catch(e){return[]}};
const remember=c=>{try{localStorage["liniennetz-colors"]=JSON.stringify([c,...recent().filter(x=>x!==c)].slice(0,16))}catch(e){}};
const FI={
undo:'<path d="M7.5 4 3.5 8l4 4"/><path d="M3.5 8H12a4.5 4.5 0 0 1 0 9H8"/>',redo:'<path d="M12.5 4l4 4-4 4"/><path d="M16.5 8H8a4.5 4.5 0 0 0 0 9h4"/>',
new:'<path d="M5 2.5h6l4 4v11H5z"/><path d="M11 2.5v4h4M10 9v5M7.5 11.5h5"/>',open:'<path d="M2.5 5.5v10h15v-8h-8l-1.5-2h-5.5z"/>',
save:'<path d="M3.5 3.5h11l2 2v11h-13z"/><path d="M6.5 3.5v4h6v-4M6.5 16.5v-5h7v5"/>',
palette:'<path d="M10 2.5a7.5 7.5 0 1 0 0 15c1 0 1.5-.8 1.5-1.5 0-1.5-1-1.5-1-2.5 0-.8.7-1.5 1.5-1.5H15a2.5 2.5 0 0 0 2.5-2.5C17.5 5.5 14.2 2.5 10 2.5z"/><circle cx="6.5" cy="9" r=".8"/><circle cx="10" cy="6" r=".8"/><circle cx="13.5" cy="9" r=".8"/>',
export:'<path d="M10 3v9M6.5 8.5 10 12l3.5-3.5M4 14v2.5h12V14"/>',import:'<path d="M10 12V3M6.5 6.5 10 3l3.5 3.5M4 14v2.5h12V14"/>',
trash:'<path d="M4 5.5h12M8 5.5V3.5h4v2M5.5 5.5l.7 11h7.6l.7-11M8.5 9v5M11.5 9v5"/>',plus:'<path d="M10 4v12M4 10h12"/>',minus:'<path d="M4 10h12"/>',close:'<path d="M5 5l10 10M15 5 5 15"/>',
chevl:'<path d="M12 4.5 6.5 10l5.5 5.5"/>',chevr:'<path d="M8 4.5l5.5 5.5L8 15.5"/>',chevu:'<path d="M4.5 12 10 6.5l5.5 5.5"/>',chevd:'<path d="M4.5 8 10 13.5 15.5 8"/>',
dotf:'<circle cx="10" cy="10" r="4.5" fill="currentColor"/>',doto:'<circle cx="10" cy="10" r="4.5"/>',dotg:'<circle cx="10" cy="10" r="4.5"/><path d="M10 5.5a4.5 4.5 0 0 1 0 9z" fill="currentColor"/>',eye:'<path d="M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10z"/><circle cx="10" cy="10" r="2.2"/>',eyeoff:'<path d="M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10z"/><path d="M3.5 3.5l13 13"/>',funnel:'<path d="M3 4.5h14l-5.5 6.5v4.5l-3 1.5V11z"/>',locate:'<circle cx="10" cy="10" r="2"/><circle cx="10" cy="10" r="6"/><path d="M10 1.5v3M10 15.5v3M1.5 10h3M15.5 10h3"/>',flag:'<path d="M5 3v14M5 4h9l-2 3 2 3H5"/>',magic:'<path d="M10 3l1.6 4.4L16 9l-4.4 1.6L10 15l-1.6-4.4L4 9l4.4-1.6z"/>',
fwd:'<path d="M6.5 4.5v11L15 10z" fill="currentColor"/>',bwd:'<path d="M13.5 4.5v11L5 10z" fill="currentColor"/>',nodir:'<path d="M6.5 4.5v11L15 10z"/>',
split:'<circle cx="5" cy="5" r="1.8"/><circle cx="15" cy="5" r="1.8"/><circle cx="10" cy="15.5" r="1.8"/><path d="M5 6.8c0 4 5 3 5 7M15 6.8c0 4-5 3-5 7"/>',diamond:'<path d="M10 3.5 16.5 10 10 16.5 3.5 10z"/>',select:'<path d="M3.5 3.5h4M12.5 3.5h4M3.5 16.5h4M12.5 16.5h4M3.5 3.5v4M3.5 12.5v4M16.5 3.5v4M16.5 12.5v4"/>'};
const fi=n=>`<svg class="fi" viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${FI[n]}</svg>`;
const inflate=()=>document.querySelectorAll("i[data-fi]").forEach(i=>i.outerHTML=fi(i.dataset.fi));
const sortLines=a=>{ // alphabetisch, optional zuerst nach Wichtigkeit (Strichstärke der Kategorie)
  const imp=l=>Math.max(...l.sections.map((_,i)=>catOf(l,i).w)), byImp=S.sortImp&&new Set(S.design.cats.map(c=>c.w)).size>1;
  return [...a].sort((x,y)=>(byImp?imp(y)-imp(x):0)||x.name.localeCompare(y.name,"de",{numeric:true}));
};
let pan=null, spaceDown=false, hl=null, sql="", BGU="", moved=false, FN={}, tool=null, selX=null, drag2=null, selMode=false, msel=null, rb=null, gd=null;
const ff=f=>esc(f)+", Arial, sans-serif";
const snap=()=>JSON.stringify(S,(k,v)=>k==="url"?undefined:v);
const OSt=()=>S.design.ostyles||(S.design.ostyles=defDesign().ostyles), obj=i=>(S.objs||[]).find(o=>o.id===i);
const fnMap=()=>{const m={};S.stops.filter(s=>s.fn&&s.fn.trim()).sort((a,b)=>a.name.localeCompare(b.name,"de")).forEach((s,i)=>m[s.id]=i+1);return m};
const axisOf=u=>((Math.round(Math.atan2(u.y,u.x)/(Math.PI/4))%4)+4)%4;
let LB={hits:{},lanes:{}}, popPos={x:200,y:200}, NB=[], _cx=null;
const tw=(t,tp)=>{try{if(!_cx&&typeof document!=="undefined")_cx=document.createElement("canvas").getContext("2d");if(_cx){_cx.font=`${tp.i?"italic ":""}${tp.b?700:400} ${tp.size}px ${tp.font}, Arial, sans-serif`;return _cx.measureText(t).width}}catch(e){}return String(t).length*tp.size*.56}; // Textbreite (Canvas, sonst Schätzung)
const catOf=(l,si)=>S.design.cats.find(c=>c.id===(l.cats||[])[si])||S.design.cats[0];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ---------- Halte-Einträge ----------
   Ein Eintrag in line.sections ist die Haltestellen-ID (Hauptstandort) oder "ID#n" (n-ter Zusatzstandort).
   line.dir, line.pass und line.temp gelten je Standort und nutzen dieselbe Kennung; line.via und line.bo je Haltestelle. */
const sidOf=e=>String(e).split("#")[0], locOf=e=>+String(e).split("#")[1]||0, entryId=(sid,k)=>k?sid+"#"+k:sid;
/* Mehrere Positionen: "ID#a#b". Version 1.2 liest davon nur die erste. */
const locsOf=e=>{const a=String(e).split("#").slice(1).map(Number);return a.length?a:[0]};
const joinLocs=(sid,a)=>a.length>1?sid+"#"+a.join("#"):entryId(sid,a[0]);
const posName=(s,k)=>(k&&((s.alt||[])[k-1]||{}).name)||s.name;
const ATTR=["dir","pass","temp"];
/* Nummeriert die Standorte einer Haltestelle in einer Linie um (map: alte Nummer -> neue Nummer) und zieht die Eigenschaften mit */
function remapLoc(l,sid,map){
  const before=new Set(l.sections.flat().filter(e=>sidOf(e)===sid).flatMap(locsOf));
  l.sections=l.sections.map(c=>c.map(e=>sidOf(e)===sid?joinLocs(sid,[...new Set(locsOf(e).map(map))]):e));
  ATTR.forEach(a=>{const o=l[a];if(!o)return;const val={}, moved={};
    Object.keys(o).filter(q=>sidOf(q)===sid).forEach(q=>{val[locOf(q)]=o[q];delete o[q]});
    const ks=Object.keys(val).map(Number).sort((x,y)=>(map(x)===x?0:1)-(map(y)===y?0:1)); // unveränderte Standorte haben Vorrang
    ks.forEach(k=>{const t=map(k);if(moved[t])return;moved[t]=1;if(t!==k&&before.has(t)&&map(t)===t)return;o[entryId(sid,t)]=val[k]});
  });
}
/* Alte Projekte: Standort je Linie und Haltestelle (line.loc) in die einzelnen Einträge übertragen */
function migrate(P){
  (P.lines||[]).forEach(l=>{
    if(!l.loc)return;
    Object.entries(l.loc).forEach(([sid,n])=>{
      const s=(P.stops||[]).find(x=>x.id===sid);
      if(n>0&&s&&n<=(s.alt||[]).length){
        l.sections=l.sections.map(c=>c.map(e=>e===sid?entryId(sid,n):e));
        ATTR.forEach(a=>{const o=l[a];if(o&&sid in o){o[entryId(sid,n)]=o[sid];delete o[sid]}});
      }
    });
    delete l.loc;
  });
  return P;
}
export{locsOf,joinLocs,posName,sidOf,locOf,entryId,remapLoc,migrate};

/* ---------- Geometrie ---------- */
/* Verlauf zwischen zwei Rasterpunkten. Standard: gerader Anteil auf beide Enden verteilt, dazwischen die Schräge (45°).
   f: bei ungerader Aufteilung wandert der größere Teil an das andere Ende (bei m="rect": Richtung des Knicks).
   m="rect": stattdessen eine rechtwinklige Verbindung (90°). */
function route(a,b,f,m,kn){
  const dx=b.x-a.x, dy=b.y-a.y, ax=Math.abs(dx), ay=Math.abs(dy);
  if(!ax||!ay) return [a,b];
  if(m==="rect") return [a,f?{x:a.x,y:b.y}:{x:b.x,y:a.y},b];
  if(ax===ay) return [a,b];
  const d=Math.min(ax,ay), sx=Math.sign(dx), sy=Math.sign(dy), n=Math.abs(ax-ay), n1=kn==null?(f?Math.floor(n/2):Math.ceil(n/2)):Math.max(0,Math.min(n,kn)); // kn: gerade Kästchen vor der Schräge
  const hz=ax>ay, p1={x:a.x+(hz?sx*n1:0),y:a.y+(hz?0:sy*n1)}, p2={x:p1.x+sx*d,y:p1.y+sy*d};
  return n1===0?[a,p2,b]:(p2.x===b.x&&p2.y===b.y?[a,p1,b]:[a,p1,p2,b]);
}
const ek=(a,b)=>a.id<b.id?a.id+"|"+b.id:b.id+"|"+a.id;
const edge=(a,b)=>{const k=ek(a,b),f=(S.flip||{})[k],m=(S.mode||{})[k];const kn=(S.kink||{})[k];return a.id<=b.id?route(a,b,f,m,kn):route(b,a,f,m,kn).reverse()};
function fillet(a,v,b){
  const l1=Math.hypot(v.x-a.x,v.y-a.y), l2=Math.hypot(b.x-v.x,b.y-v.y);
  if(!v.r||l1<.5||l2<.5) return `L${v.x} ${v.y}`;
  const u1={x:(v.x-a.x)/l1,y:(v.y-a.y)/l1}, u2={x:(b.x-v.x)/l2,y:(b.y-v.y)/l2};
  const th=Math.acos(Math.max(-1,Math.min(1,u1.x*u2.x+u1.y*u2.y)));
  if(th<.01||th>3.1) return `L${v.x} ${v.y}`;
  const k=Math.tan(th/2), t=Math.min(v.r*k,l1/2,l2/2), r=t/k, sw=(u1.x*u2.y-u1.y*u2.x)>0?1:0;
  return `L${v.x-u1.x*t} ${v.y-u1.y*t}A${r} ${r} 0 0 ${sw} ${v.x+u2.x*t} ${v.y+u2.y*t}`;
}
function pathD(V,closed){
  const n=V.length;
  if(!closed){let d=`M${V[0].x} ${V[0].y}`;for(let i=1;i<n-1;i++)d+=fillet(V[i-1],V[i],V[i+1]);return d+`L${V[n-1].x} ${V[n-1].y}`}
  let d=`M${(V[0].x+V[1].x)/2} ${(V[0].y+V[1].y)/2}`;
  for(let k=1;k<=n;k++) d+=fillet(V[k-1],V[k%n],V[(k+1)%n]);
  return d+"Z";
}

/* ---------- Gestrichelte Strecken nur einmal zeichnen ----------
   Hin- und Rückweg (Stichstrecke) liegen übereinander, ihre Striche sind aber gegeneinander verschoben und füllen
   die Lücken. Deshalb werden gestrichelte Pfade in Geraden und Bögen zerlegt und bereits Gezeichnetes derselben
   Linie ausgelassen. Die Bögen zu beiden Seiten bleiben erhalten, ihre Striche laufen ab dem Berührpunkt phasengleich. */
function pieces(V,closed){
  const out=[]; let pen;
  const lineTo=p=>{const len=Math.hypot(p.x-pen.x,p.y-pen.y);if(len>.01)out.push({a:pen,b:p,len});pen=p};
  const corner=(a,v,b)=>{
    const l1=Math.hypot(v.x-a.x,v.y-a.y), l2=Math.hypot(b.x-v.x,b.y-v.y);
    if(!v.r||l1<.5||l2<.5) return lineTo(v);
    const u1={x:(v.x-a.x)/l1,y:(v.y-a.y)/l1}, u2={x:(b.x-v.x)/l2,y:(b.y-v.y)/l2};
    const th=Math.acos(Math.max(-1,Math.min(1,u1.x*u2.x+u1.y*u2.y)));
    if(th<.01||th>3.1) return lineTo(v);
    const k=Math.tan(th/2), t=Math.min(v.r*k,l1/2,l2/2), r=t/k, sw=(u1.x*u2.y-u1.y*u2.x)>0?1:0;
    lineTo({x:v.x-u1.x*t,y:v.y-u1.y*t});
    const b2={x:v.x+u2.x*t,y:v.y+u2.y*t}; out.push({a:pen,b:b2,r,sw,len:r*th}); pen=b2;
  };
  const n=V.length;
  if(!closed){pen=V[0];for(let i=1;i<n-1;i++)corner(V[i-1],V[i],V[i+1]);lineTo(V[n-1])}
  else{pen={x:(V[0].x+V[1].x)/2,y:(V[0].y+V[1].y)/2};for(let k=1;k<=n;k++)corner(V[k-1],V[k%n],V[(k+1)%n])}
  let s=0; out.forEach(p=>{p.s=s;s+=p.len});
  return out;
}
const near=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y)<.6;
const lerp=(p,f)=>({x:p.a.x+(p.b.x-p.a.x)*f,y:p.a.y+(p.b.y-p.a.y)*f});
/* Liefert die noch nicht abgedeckten Läufe eines Pfads als {d,off} und ergänzt die Abdeckung */
function uncovered(P,cover,solid){
  const runs=[], joins=[]; let run=null;
  /* Punkt liegt mitten auf einer durchgezogenen Geraden derselben Linie (Einmündung in die Hauptstrecke) */
  const onSolid=q=>solid.some(c=>{if(c.r)return false;const ux=(c.b.x-c.a.x)/c.len,uy=(c.b.y-c.a.y)/c.len,t=(q.x-c.a.x)*ux+(q.y-c.a.y)*uy;return t>1&&t<c.len-1&&Math.abs((q.x-c.a.x)*uy-(q.y-c.a.y)*ux)<.6});
  const emit=(q,startCov,endCov)=>{
    if(!run||!near(run.q[run.q.length-1].b,q.a)){run={q:[],head:startCov,tail:null};runs.push(run)}
    run.q.push(q); run.tail=endCov;
  };
  P.forEach(p=>{
    if(p.r){ // Bogen: nur auslassen, wenn derselbe schon gezeichnet ist
      const c=cover.find(c=>c.r&&Math.abs(c.r-p.r)<.6&&((near(c.a,p.a)&&near(c.b,p.b)&&c.sw===p.sw)||(near(c.a,p.b)&&near(c.b,p.a)&&c.sw!==p.sw)));
      if(!c){
        if(onSolid(p.a)||onSolid(p.b)){joins.push({d:`M${p.a.x} ${p.a.y}A${p.r} ${p.r} 0 0 ${p.sw} ${p.b.x} ${p.b.y}`,join:1});run=null}
        else emit(p,null,null);
        cover.push(p)}
      return;
    }
    const ux=(p.b.x-p.a.x)/p.len, uy=(p.b.y-p.a.y)/p.len, iv=[];
    cover.forEach(c=>{
      if(c.r) return;
      const pr=q=>({t:(q.x-p.a.x)*ux+(q.y-p.a.y)*uy,h:Math.abs((q.x-p.a.x)*uy-(q.y-p.a.y)*ux)});
      const A=pr(c.a), B=pr(c.b); if(A.h>.6||B.h>.6) return;
      const t0=Math.max(0,Math.min(A.t,B.t)), t1=Math.min(p.len,Math.max(A.t,B.t)); if(t1-t0<.3) return;
      const dir=B.t>A.t?1:-1, at=t=>({s:c.s+(t-A.t)*dir,dir}); // Strichphase der Abdeckung an der Stelle t
      iv.push({t0,t1,at});
    });
    iv.sort((a,b)=>a.t0-b.t0);
    let t=0, before=null;
    const gap=(t1,after)=>{if(t1-t>.3){const q={a:lerp(p,t/p.len),b:lerp(p,t1/p.len),len:t1-t,s:p.s+t};emit(q,before,after);cover.push(q)}};
    iv.forEach(v=>{if(v.t0>t)gap(v.t0,v.at(v.t0));if(v.t1>t){t=v.t1;before=v.at(v.t1)}});
    gap(p.len,null);
  });
  return joins.concat(runs.map(({q,head,tail})=>{
    const len=q.reduce((n,x)=>n+x.len,0);
    let off=q[0].s;
    if(head) off=head.dir*head.s; // Lauf beginnt an bereits Gezeichnetem (dir: gleiche/gespiegelte Richtung)
    else if(tail) off=tail.dir*tail.s-len; // Lauf endet dort
    const d=`M${q[0].a.x} ${q[0].a.y}`+q.map(x=>x.r?`A${x.r} ${x.r} 0 0 ${x.sw} ${x.b.x} ${x.b.y}`:`L${x.b.x} ${x.b.y}`).join("");
    return{d,off:((off%506)+506)%506}; // 506 = gemeinsames Vielfaches aller Strichperioden (23, 11, 46)
  }));
}

/* Berechnet alle Linienpfade mit Spurversatz und sammelt die Daten für die Haltestellensymbole */
let BC={k:"",B:null};
function build(ui){ // Ergebnis zwischenspeichern, solange sich Haltestellen, Linien und Kantenwahl nicht ändern
  const k=(ui?1:0)+JSON.stringify([S.stops,S.lines,S.design.cats,S.flip,S.kink,S.mode,S.order,S.lanes,S.laneMax,S.str]);
  if(BC.k===k) return BC.B;
  const B=build0(ui); BC={k,B}; return B;
}
function build0(ui){
  const gap=Math.max(...S.design.cats.map(c=>c.w))+3, paths=[], used=new Set(), I={}, hits={}, lanes={}, hl=[], sl=[], ends={}, endN={}, passN=new Set(), secs=[];
  const pick=(e,v)=>{const a=locsOf(e);return a[Math.min(v,a.length-1)]};
  const eff=(l,si,v)=>{ // eigene Halte; bei „folgt Linie“ werden Zwischenhalte der Referenzlinie als Durchfahrt ergänzt
    const own=l.sections[si], R=(l.follow||{})[si]&&line(l.follow[si]), out=[];
    own.forEach((en,k)=>{
      const id=sidOf(en); out.push({id,loc:pick(en,v)});
      if(!R||own[k+1]==null) return;
      const nx=sidOf(own[k+1]);
      for(const sc of R.sections){const ids=sc.map(sidOf),a=ids.indexOf(id),b=ids.indexOf(nx);
        if(a>=0&&b>=0&&Math.abs(a-b)>1){(a<b?sc.slice(a+1,b):sc.slice(b+1,a).reverse()).forEach(x=>out.push({id:sidOf(x),auto:1,loc:pick(x,v)}));break}}
    });
    return out;
  };
  const sts=(l,si,v)=>eff(l,si,v).map(e=>{const s=stop(e.id);if(!s)return;const ns=nodes(s),nd=ns[e.loc]||ns[0];return (e.auto||nd.wp)?{...nd,auto:1}:nd}).filter(n=>n&&n.x!=null);
  const cyc=(l,si,st)=>l.closed&&si===0&&st.length>2, sgn=Math.sign, cr=(a,b)=>a.x*b.y-a.y*b.x;
  /* 1. Jede Strecke in Rasterschritte zerlegen */
  S.lines.forEach((l,li)=>l.sections.forEach((_,si)=>{
    if(ui&&l.hidden) return; // ausgeblendete Linien (nur im Editor)
    const R=(l.follow||{})[si]&&line(l.follow[si]), nv=Math.max(1,...[...l.sections[si],...(R?R.sections.flat():[])].map(e=>locsOf(e).length)), seen=new Set();
    for(let v=0;v<nv;v++){
    const st=sts(l,si,v), sig=st.map(n=>n.id+(n.auto?"a":"")).join(); if(st.length<2||seen.has(sig)) continue; seen.add(sig); st.forEach(n=>used.add(n.sid));
    const cy=cyc(l,si,st), n=cy?st.length:st.length-1, gp=[], at=[], ekeys=[], efws=[];
    for(let i=0;i<n;i++){
      const a=st[i], b=st[(i+1)%st.length], r=edge(a,b);
      const hk=ek(a,b), rc=(S.mode||{})[hk]==="rect", hx=Math.abs(a.x-b.x), hy=Math.abs(a.y-b.y);
      hits[hk]={p:r.map(p=>p.x*G+","+p.y*G).join(" "),cp:(a.id<b.id?r:[...r].reverse()).map(q=>({x:q.x*G,y:q.y*G})),diag:!!(hx&&hy),rect:rc,kn:hx&&hy&&!rc?Math.abs(hx-hy):0,kn1:Math.max(0,Math.min(Math.abs(hx-hy),(S.kink||{})[hk]??Math[(S.flip||{})[hk]?"floor":"ceil"](Math.abs(hx-hy)/2))),flipOk:!!(hx&&hy)&&(rc||(hx!==hy&&Math.abs(hx-hy)%2===1))};
      const stp=[r[0]];
      for(let k=1;k<r.length;k++){const p=r[k-1],q=r[k],m=Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y));for(let t=1;t<=m;t++)stp.push({x:p.x+(q.x-p.x)*t/m,y:p.y+(q.y-p.y)*t/m})}
      stp.forEach((pt,k)=>{const L=gp[gp.length-1];if(!(L&&L.x===pt.x&&L.y===pt.y)){gp.push(pt);at.push(null);if(gp.length>1){ekeys.push(ek(a,b));efws.push(a.id<b.id?1:-1)}}if(k===0)at[gp.length-1]=a;if(k===stp.length-1)at[gp.length-1]=b});
    }
    if(cy){gp.pop();at.pop()}
    if(gp.length<2) continue;
    const N=gp.length, M=cy?N:N-1, dirs=[];
    for(let j=0;j<M;j++){const p=gp[j],q=gp[(j+1)%N];dirs.push({x:sgn(q.x-p.x),y:sgn(q.y-p.y)})}
    const cat=catOf(l,si); secs.push({l,li,si,cy,gp,at,dirs,N,M,w:cat.w,cat,ekeys,efws});
    // direkt aufeinanderfolgende Standorte derselben Haltestelle zählen als ein Halt
    const cnt=id=>l.sections.reduce((t,c)=>t+c.filter((x,i)=>sidOf(x)===id&&!(i&&sidOf(c[i-1])===id)).length,0);
    if(!cy){const q=secs[secs.length-1];[st[0],st[st.length-1]].forEach((nd,k)=>{if(cnt(nd.sid)===1&&!nd.wp&&!(l.pass||{})[nd.id]&&!nd.auto)q["e"+k]=1})}
    if(!cy)[st[0],st[st.length-1]].forEach(nd=>{if(cnt(nd.sid)===1&&!nd.wp&&!(l.pass||{})[nd.id]){const e=ends[nd.sid]=ends[nd.sid]||[];if(!e.includes(l))e.push(l);const m=endN[nd.id]=endN[nd.id]||[];if(!m.includes(l))m.push(l)}});
    }
  }));
  /* 2. Spuren je Rasterschritt: alle Linien, die denselben Schritt nutzen, laufen nebeneinander */
  const use={}, fz=new Set(); // fz: Rasterschritte, die auf Wunsch (S.str) geradlinig bleiben, ohne Abweichungsgrenze
  const look=(sec,j,dr)=>{const d=sec.dirs[j];for(let t=1;t<sec.M;t++){let k=j+dr*t;if(sec.cy)k=(k%sec.M+sec.M)%sec.M;else if(k<0||k>=sec.M)return null;const e=sec.dirs[k];if(e.x!==d.x||e.y!==d.y)return e}return null};
  secs.forEach(sec=>{sec.keys=[];
    for(let j=0;j<sec.M;j++){
      const P=sec.gp[j],Q=sec.gp[(j+1)%sec.N],a=P.x+","+P.y,b=Q.x+","+Q.y,lt=P.x<Q.x||(P.x===Q.x&&P.y<Q.y),fw=lt?1:-1,k=lt?a+"|"+b:b+"|"+a;
      const d=sec.dirs[j],f=look(sec,j,1),pv=look(sec,j,-1),sc=(f?sgn(cr(d,f)):0)+(pv?sgn(cr(pv,d)):0);
      sec.keys.push([k,fw]); if((S.str||{})[sec.ekeys[j]]) fz.add(k);
      const arr=use[k]=use[k]||[]; if(!arr.some(e=>e.l===sec.l)) arr.push({l:sec.l,sc:fw*sc,o:sec.li*100+sec.si});
    }});
  /* Sicherheit gegen Linienkreuzungen: Für zwei Linien gilt auf einem zusammenhängenden gemeinsamen Stück immer dieselbe Reihenfolge */
  const dec={}, scOf=(k,l)=>use[k].find(e=>e.l===l).sc;
  /* Vom Nutzer festgelegte Reihenfolge (Klick auf eine Verbindung) hat Vorrang */
  secs.forEach(sec=>{for(let j=0;j<sec.M;j++){
    const o=(S.order||{})[sec.ekeys[j]]; if(!o) continue;
    const [k,fw]=sec.keys[j], v=fw*sec.efws[j]>0?1:-1, lst=o.filter(i=>use[k].some(e=>e.l.id===i));
    for(let x=0;x<lst.length;x++)for(let y=x+1;y<lst.length;y++){dec[k+"|"+lst[x]+"|"+lst[y]]=v;dec[k+"|"+lst[y]+"|"+lst[x]]=-v}
  }});
  secs.forEach(sec=>{
    const others=new Set(); sec.keys.forEach(([k])=>use[k].forEach(e=>{if(e.l!==sec.l)others.add(e.l)}));
    others.forEach(B=>{
      let run=[],tot=0;
      const flush=()=>{if(!run.length)return;let v0;run.forEach(([k,fw])=>{const e=dec[k+"|"+sec.l.id+"|"+B.id];if(v0===undefined&&e!==undefined)v0=e*fw});
        const v=v0!==undefined?v0:tot>0?1:tot<0?-1:(sec.l.id<B.id?1:-1);
        run.forEach(([k,fw])=>{const a=k+"|"+sec.l.id+"|"+B.id;if(dec[a]===undefined){dec[a]=v*fw;dec[k+"|"+B.id+"|"+sec.l.id]=-v*fw}});run=[];tot=0};
      sec.keys.forEach(([k,fw])=>{if(use[k].some(e=>e.l===B)){run.push([k,fw]);tot+=fw*(scOf(k,B)-scOf(k,sec.l))}else flush()});
      flush();
    });
  });
  Object.entries(use).forEach(([k,a])=>a.sort((x,y)=>{const v=dec[k+"|"+x.l.id+"|"+y.l.id];return v!==undefined?-v:x.sc-y.sc||x.o-y.o}));
  /* 2b. Spurverschiebung je Rasterschritt: zentriert (Standard, wie bisher) oder geradlinig.
     Versatz einer Linie = (Index + off[Schritt]) * gap. Zentriert: off = -(n-1)/2. */
  const off={}; Object.keys(use).forEach(k=>{off[k]=-(use[k].length-1)/2});
  if(S.lanes==="straight"){
    const maxDev=S.laneMax==null?1.5:Math.max(0,+S.laneMax), q2={}, done=new Set();
    Object.keys(use).forEach(k=>{const [a,b]=k.split("|"),[ax,ay]=a.split(",").map(Number),[bx,by]=b.split(",").map(Number);q2[k]={a,b,ax,ay,bx,by,dx:bx-ax,dy:by-ay}});
    const nxt=k=>{const q=q2[k],t=q.b+"|"+(q.bx+q.dx)+","+(q.by+q.dy);return use[t]?t:null};
    const prv=k=>{const q=q2[k],t=(q.ax-q.dx)+","+(q.ay-q.dy)+"|"+q.a;return use[t]?t:null};
    const prop=(from,to)=>{ // Verschiebung des Nachbarschritts so wählen, dass gemeinsame Linien geradeaus weiterlaufen
      const A=use[from],B=use[to],cnt={}; let best=null;
      B.forEach((e,ib)=>{const ia=A.findIndex(x=>x.l===e.l);if(ia>=0){const d=ia-ib;cnt[d]=(cnt[d]||0)+1}});
      Object.entries(cnt).forEach(([d,c])=>{const s=off[from]+(+d),cen=Math.abs(s+(B.length-1)/2);if(!best||c>best.c||(c===best.c&&cen<best.cen))best={s,c,cen}});
      let s=best?best.s:-(B.length-1)/2; const cen=s+(B.length-1)/2, free=fz.has(from)||fz.has(to);
      if(free) fz.add(to); // markierter Ast: Geradlinigkeit gilt ab hier ohne Begrenzung weiter
      else if(Math.abs(cen)>maxDev) s-=cen-Math.sign(cen)*maxDev; // Begrenzung der Abweichung
      off[to]=s;
    };
    Object.keys(use).forEach(k0=>{
      if(done.has(k0)) return;
      let s0=k0; for(let g;(g=prv(s0));) s0=g;
      const run=[]; for(let c=s0;c;c=nxt(c)) run.push(c);
      run.forEach(k=>done.add(k));
      let ai=0; run.forEach((k,i)=>{if(use[k].length>use[run[ai]].length)ai=i}); // Anker = breitestes Bündel, bleibt zentriert
      for(let i=ai;i<run.length-1;i++) prop(run[i],run[i+1]);
      for(let i=ai;i>0;i--) prop(run[i],run[i-1]);
    });
  }
  /* Schritte je Verbindung (für die Kopplung) */
  const est={};
  secs.forEach(sec=>{for(let j=0;j<sec.M;j++){const q=sec.ekeys[j];if(est[q]&&est[q].sec!==sec)continue;
    const e=est[q]=est[q]||{sec,f:sec.efws[j]>0,a:[]},P0=sec.gp[j],Q0=sec.gp[(j+1)%sec.N];
    e.a.push({p:{x:P0.x*G,y:P0.y*G},q:{x:Q0.x*G,y:Q0.y*G},k:sec.keys[j][0],dx:sgn(Q0.x-P0.x),dy:sgn(Q0.y-P0.y)})}});
  Object.values(est).forEach(e=>{if(!e.f){e.a.reverse();e.a.forEach(t=>{[t.p,t.q]=[t.q,t.p];t.dx=-t.dx;t.dy=-t.dy})}delete e.sec});
  /* Äste: zusammenhängende Rasterschritte mit identischer Linienmenge, unabhängig davon, an wie vielen Haltestellen einzelne Linien dazwischen halten */
  const asts={}, astOf={};
  secs.forEach(sec=>{
    const ks=[],sg=[]; for(let j=0;j<sec.M;j++){ks.push(sec.keys[j][0]);sg.push(use[ks[j]].map(e=>e.l.id).sort().join(","))}
    sec.aid=[]; let a=0;
    for(let j=1;j<=sec.M;j++){
      if(j<sec.M&&sg[j]===sg[a])continue;
      const mk=ks.slice(a,j).reduce((m,x)=>x<m?x:m), id=mk+"#"+sg[a];
      for(let t=a;t<j;t++){sec.aid[t]=id;astOf[ks[t]]=id}
      if(!asts[id]){const steps=[];for(let t=a;t<j;t++){const P0=sec.gp[t],Q0=sec.gp[(t+1)%sec.N];steps.push({p:{x:P0.x*G,y:P0.y*G},q:{x:Q0.x*G,y:Q0.y*G},k:ks[t],dx:sec.dirs[t].x,dy:sec.dirs[t].y})}asts[id]={id,steps}}
      a=j;
    }
  });
  /* 3. Versetzte Pfade mit Ecken an den Schnittpunkten der Spuren */
  secs.forEach(sec=>{
    const {l,gp,at,dirs,N,M,cy}=sec, so=[], V=[];
    for(let j=0;j<M;j++){const [k,fw]=sec.keys[j],arr=use[k],i=arr.findIndex(e=>e.l===l);so.push(fw*(i+off[k])*gap);if(!lanes[sec.ekeys[j]]){const ls=arr.map(e=>e.l);lanes[sec.ekeys[j]]=fw*sec.efws[j]<0?ls.reverse():ls}}
    { // Klickflächen entlang der tatsächlichen Spur dieser Linie, je Verbindung und Ast (so bleiben überlagerte Verbindungen einzeln anklickbar)
      let g=null;
      for(let j=0;j<M;j++){
        const e=sec.ekeys[j], a=sec.aid[j], d=dirs[j], Ld=Math.hypot(d.x,d.y), nx=-d.y/Ld, ny=d.x/Ld, P0=gp[j], Q0=gp[(j+1)%N],
          pt=`${P0.x*G+nx*so[j]},${P0.y*G+ny*so[j]} ${Q0.x*G+nx*so[j]},${Q0.y*G+ny*so[j]}`;
        if(g&&g.e===e&&g.a===a) g.p+=" "+pt; else{g={e,a,w:sec.w,p:pt};hl.push(g)}
      }
    }
    /* vollständiger Spurverlauf dieser Linie (für Badges, die über den Ast hinaus verschoben werden) */
    sl.push({l,aid:sec.aid,steps:Array.from({length:M},(_,j)=>{const P0=gp[j],Q0=gp[(j+1)%N];return{p:{x:P0.x*G,y:P0.y*G},q:{x:Q0.x*G,y:Q0.y*G},dx:dirs[j].x,dy:dirs[j].y,k:sec.keys[j][0],so:so[j]}})});
    const sg=j=>{const d=dirs[j],L=Math.hypot(d.x,d.y),u={x:d.x/L,y:d.y/L};return{u,n:{x:-u.y,y:u.x}}};
    for(let j=0;j<N;j++){
      const ii=cy?(j-1+M)%M:j-1, oi=j<M?j:-1, A=ii>=0?sg(ii):null, B=oi>=0?sg(oi):null, v={x:gp[j].x*G,y:gp[j].y*G}, nd=at[j];
      const P=(X,o)=>({x:v.x+X.n.x*o,y:v.y+X.n.y*o});
      let pp;
      if(A&&B){
        const oa=so[ii], ob=so[oi], c=cr(A.u,B.u), dt=A.u.x*B.u.x+A.u.y*B.u.y;
        if(Math.abs(c)>.05){
          const wx=B.n.x*ob-A.n.x*oa, wy=B.n.y*ob-A.n.y*oa, t=(wx*B.u.y-wy*B.u.x)/c;
          const st=nd&&!nd.wp, kk=Math.tan(Math.acos(Math.max(-1,Math.min(1,dt)))/2);
          const ck=gp[j].x+","+gp[j].y+"|"+[{x:-dirs[ii].x,y:-dirs[ii].y},dirs[oi]].map(d=>d.x+","+d.y).sort().join("|");
          pp=[{x:v.x+A.n.x*oa+A.u.x*t,y:v.y+A.n.y*oa+A.u.y*t,r:0,ck:st?null:ck,inn:(oa+ob)/2*Math.sign(c),rin:Math.min(60,RAD/kk)}];
        } else if(dt>0){
          if(Math.abs(oa-ob)<.01) pp=[];
          else{ // Spurwechsel: 45°-Versatz, gestaffelt damit der Abstand erhalten bleibt, mit gerundeten Ecken
            const D=ob-oa, sd=Math.sign(D), h=Math.abs(D)/2, m=(oa+ob)/2, sc=-.4142*sd*m, k0=gp[j].x+","+gp[j].y+"|j"+dirs[ii].x+","+dirs[ii].y+"|"+sd;
            pp=[{x:v.x+A.n.x*oa+A.u.x*(sc-h),y:v.y+A.n.y*oa+A.u.y*(sc-h),r:0,ck:nd?null:k0+"a",inn:m*sd,rin:RAD*1.5},
                {x:v.x+A.n.x*ob+A.u.x*(sc+h),y:v.y+A.n.y*ob+A.u.y*(sc+h),r:0,ck:nd?null:k0+"b",inn:-m*sd,rin:RAD*1.5}];}
        } else pp=[{...P(A,oa),r:0},{...P(B,ob),r:0}];
      } else {const X=A||B, o=A?so[ii]:so[oi]; pp=[{...P(X,o),r:0}]}
      if(nd){
        const X=B||A, u=X.u, pv=pp.length?pp:[P(X,so[B?oi:ii])];
        if(!((l.pass||{})[nd.id]||nd.auto)){
          const q=I[nd.id]=I[nd.id]||{pts:[],u:null,mw:0,ls:[],axes:new Set()};
          pv.forEach(p=>q.pts.push(p)); q.mw=Math.max(q.mw,sec.w); q.u=q.u||u; [A,B].forEach(X=>X&&q.axes.add(axisOf(X.u)));
          if(!q.ls.some(x=>x.id===l.id)) q.ls.push({id:l.id,x:pv[0].x,y:pv[0].y,u});
        } else passN.add(nd.id);
      }
      V.push(...pp);
    }
    const sp0=SP(), Z1=(({s:[5,0],m:[7,2],l:[10,5]})[sp0.size]||[7,2])[1], dE=sec.w+Z1+sp0.bw/2, sh=(a,b)=>{const L=Math.hypot(b.x-a.x,b.y-a.y);return L>dE+2?{...a,x:a.x+(b.x-a.x)/L*dE,y:a.y+(b.y-a.y)/L*dE}:a};
    
    sec.V=V;
  });
  /* Gemeinsame Radien: An jeder Ecke bekommt die innerste Linie den Grundradius, die äußeren liegen konzentrisch darum */
  const mx={};
  secs.forEach(sec=>sec.V.forEach(p=>{if(p.ck)mx[p.ck]=Math.max(mx[p.ck]===undefined?-1e9:mx[p.ck],p.inn)}));
  secs.forEach(sec=>{
    sec.V.forEach(p=>{if(p.ck)p.r=Math.max(3,p.rin+mx[p.ck]-p.inn)});
  });
  /* Pfade je Abschnitt; Ebene je Abschnitt (line.zs), sonst Ebene der Linie */
  const meta=sec=>({color:sec.l.color,w:sec.w,dash:sec.cat.dash,style:sec.cat.style,c2:sec.cat.c2,lid:sec.l.id,z:(sec.l.zs||{})[sec.si]??sec.l.z??0});
  const cover={}, solid={}, hasDash=new Set(secs.filter(s=>s.cat.dash).map(s=>s.l.id)), vis=secs.filter(s=>s.V.length>1);
  /* Durchgezogene Abschnitte zuerst erfassen: über ihnen wird nichts Gestricheltes derselben Linie gezeichnet */
  vis.forEach(sec=>{if(!sec.cat.dash&&hasDash.has(sec.l.id)){const P=pieces(sec.V,sec.cy&&sec.V.length>2);(cover[sec.l.id]=cover[sec.l.id]||[]).push(...P);(solid[sec.l.id]=solid[sec.l.id]||[]).push(...P)}});
  vis.forEach(sec=>{
    const cl=sec.cy&&sec.V.length>2;
    if(!sec.cat.dash){paths.push({d:pathD(sec.V,cl),...meta(sec)});return}
    uncovered(pieces(sec.V,cl),cover[sec.l.id]=cover[sec.l.id]||[],solid[sec.l.id]||[]).forEach(r=>paths.push({...meta(sec),...r}));
  });
  return{paths,I,ends,endN,lanes,est,use,off,asts,astOf,hl,sl,hits:Object.fromEntries(Object.entries(hits).map(([k,h])=>[k,{...h,m:h.diag||(lanes[k]||[]).length>1?0:1}])),used,hid:S.lines.some(l=>l.hidden),pass:passN,thru:new Set([...passN].filter(i=>!I[i]))};
}

/* ---------- Zeichnen ---------- */
/* Linienaufbau je Kategorie. Liefert Ebenen von unten nach oben; alles bleibt innerhalb der Stärke w. */
const mix=(a,b,p)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-p)+parseInt(b.substr(i,2),16)*p).toString(16).padStart(2,"0")).join("");
const full=c=>c.length===4?"#"+[...c.slice(1)].map(x=>x+x).join(""):c;
const lum=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000};
function strokes(d,{color,w,style,c2,dash,off:o0=0},da){
  const col=full(color), cap=dash==="dash"?"butt":"round";
  const P=(c,wd,arr=da,cp=cap,off=0)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${wd}" stroke-linejoin="round" stroke-linecap="${cp}"${arr?` stroke-dasharray="${arr}"`:""}${off+o0?` stroke-dashoffset="${off+o0}"`:""}/>`;
  if(style==="hollow"){const e=Math.max(1,w*.25), [on,gap]=(da||"").split(" ").map(Number);
    return [P(col,w), dash==="dash"&&on>2*e?P("#fff",w-2*e,`${on-2*e} ${gap+2*e}`,cap,-e):P("#fff",w-2*e)]}
  if(style==="edged") return [P(mix(col,lum(col)<60?"#ffffff":"#000000",.45),w), P(col,w-2*Math.max(1,w*.2))];
  if(style==="center") return [P(col,w), P("#fff",Math.max(1,w*.22))];
  if(style==="two"){const [on,gap]=(da||"").split(" ").map(Number);
    return [P(col,w), da?P(c2||"#ffffff",w,`${on} ${on+2*gap}`):P(c2||"#ffffff",w,`${w*2} ${w*2}`,"butt")]}
  if(style==="pale") return [P(mix(col,"#ffffff",.55),w)];
  return [P(col,w)];
}
export{strokes};
const ts=(t,col)=>`font-family="${ff(t.font)}" font-size="${t.size}" fill="${col||t.color}" font-weight="${t.b?700:400}" font-style="${t.i?"italic":"normal"}" text-decoration="${t.u?"underline":"none"}"`;
const ink=c=>{const n=parseInt(c.slice(1),16);return ((n>>16)*299+(n>>8&255)*587+(n&255)*114)/1000>150?"#111":"#fff"};
function tri(p,u,dir,k,col){
  const a=Math.atan2(u.y,u.x)*180/Math.PI+(dir<0?180:0);
  return `<path d="M${k} 0L${-k*.7} ${-k*.85}L${-k*.7} ${k*.85}Z" transform="translate(${p.x} ${p.y}) rotate(${a})" fill="${col}"/>`;
}
function stopSvg(n,ui,lab){
  const q=info[n.id], c={x:n.x*G,y:n.y*G}, sp=SP(), b0=stop(n.sid), ow=lab&&lab.own, s=ow?{...b0,name:ow.name,label:ow.label||b0.label,ld:ow.ld??b0.ld,badges:[]}:b0, gl=Math.max(...S.design.cats.map(c=>c.w))+3;
  const SZ=({s:[5,0],m:[7,2],l:[10,5]})[sp.size]||[7,2];
  let R=SZ[0]+sp.bw, half=0, mid=c, a={x:0,y:1}, pos=[], box=null;
  if(q){
    R=q.mw/2+SZ[1]+sp.bw; a={x:-q.u.y,y:q.u.x};
    if(q.axes.size>1){ // Linien in verschiedenen Richtungen: abgerundetes Rechteck
      const xs=q.pts.map(p=>p.x), ys=q.pts.map(p=>p.y);
      box={x0:Math.min(...xs)-R,x1:Math.max(...xs)+R,y0:Math.min(...ys)-R,y1:Math.max(...ys)+R};
      mid={x:(box.x0+box.x1)/2,y:(box.y0+box.y1)/2};
      pos=q.ls.map(x=>({x,t:0}));
    } else { // alle Linien parallel: Pille
      const t=q.pts.map(p=>(p.x-c.x)*a.x+(p.y-c.y)*a.y);
      pos=q.ls.map(x=>({x,t:(x.x-c.x)*a.x+(x.y-c.y)*a.y})).sort((u,v)=>u.t-v.t);
      /* Die Pillenlänge ergibt sich allein aus den tatsächlichen Spurpositionen (q.pts).
         Früher wurden die Linienpositionen auf Mindestabstand auseinandergeschoben und in die Länge einbezogen;
         dadurch wurde die Pille an Endhaltestellen mit Linien aus zwei Richtungen zu breit. */
      const t0=Math.min(...t), t1=Math.max(...t);
      half=(t1-t0)/2; mid={x:c.x+a.x*(t0+t1)/2,y:c.y+a.y*(t0+t1)/2};
    }
  }
  const hi=ui&&sel===n.id; let o=""; const tm=e=>!!(e.x&&(line(e.x.id).temp||{})[n.id]);
  if(box){
    const rr=(i,col,r)=>`<rect x="${box.x0+i}" y="${box.y0+i}" width="${box.x1-box.x0-2*i}" height="${box.y1-box.y0-2*i}" rx="${Math.max(0,r)}" fill="${col}"/>`;
    if(ui) o+=`<rect x="${box.x0-4}" y="${box.y0-4}" width="${box.x1-box.x0+8}" height="${box.y1-box.y0+8}" fill="transparent"/>`;
    o+=(sp.bw>0?rr(0,hi?"#0f6cbd":(pos.length&&pos.every(tm))?sp.tc:sp.color,R):"")+rr(sp.bw,sp.fill,R-sp.bw);
  } else {
    // Nur haltende Linien markieren: Lücken (durchfahrende Linie dazwischen) trennen die Pille, getrennte Teile werden verbunden
    const grp=[]; pos.forEach(e=>{const g=grp[grp.length-1];if(g&&e.t-g[g.length-1].t<=gl*1.5&&tm(e)===tm(g[g.length-1]))g.push(e);else grp.push([e])});
    const gr=grp.length?grp:[[{t:0}]], P=t=>({x:c.x+a.x*t,y:c.y+a.y*t});
    const cap=(g,w,col)=>{const p0=P(g[0].t),p1=P(g[g.length-1].t);return `<path d="M${p0.x} ${p0.y}L${p1.x+.01} ${p1.y}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`};
    for(let i=1;i<gr.length;i++){const p0=P(gr[i-1][gr[i-1].length-1].t),p1=P(gr[i][0].t);o+=`<path d="M${p0.x} ${p0.y}L${p1.x} ${p1.y}" stroke="${sp.cc}" stroke-width="${sp.cw}" fill="none"/>`}
    gr.forEach(g=>{if(ui)o+=cap(g,2*R+8,"transparent");o+=(sp.bw>0?cap(g,2*R,hi?"#0f6cbd":tm(g[0])?sp.tc:sp.color):"")+cap(g,2*R-2*sp.bw,sp.fill)});
  }
  if(q){
    const dr=e=>(line(e.x.id).dir||{})[n.id], ev=e=>({x:e.x.u.x*dr(e),y:e.x.u.y*dr(e)}), fl=pos.filter(dr), k=Math.max(3.5,R-sp.bw-2.5);
    const same=fl.length===pos.length&&fl.every(e=>ev(e).x*ev(fl[0]).x+ev(e).y*ev(fl[0]).y>.9);
    const at=e=>box?{x:e.x.x,y:e.x.y}:{x:c.x+a.x*e.t,y:c.y+a.y*e.t};
    if(fl.length&&same) o+=tri(mid,fl[0].x.u,dr(fl[0]),k,sp.color);
    else fl.forEach(e=>o+=tri(at(e),e.x.u,dr(e),k,line(e.x.id).color));
  }
  if(lab){
    const t0=S.design.tpl[lab.ends.length?"end":"stop"], tp={...t0,b:(t0.b||s.bold)?1:0};
    const d=DIRS[s.label||"E"], L=Math.hypot(d[0],d[1]), dd={x:d[0]/L,y:d[1]/L}, ew=d[1]===0&&d[0]!==0, ax=d[0]>0?"start":d[0]<0?"end":"middle";
    const all=sortLines([...lab.ends,...(s.badges||[]).map(line).filter(l=>l&&!lab.ends.includes(l))]), fs=TP("badge").size, bh=fs+7, bw=l=>Math.max(bh*1.4,l.name.length*fs*.62+10), per=S.bpr||6, rows=[];
    const free=l=>!!(b0.alt||[]).length&&!lab.ends.includes(l), moved=l=>free(l)&&(b0.bpos||{})[l.id], el=all.filter(l=>!moved(l));
    for(let i=0;i<el.length;i+=per) rows.push(el.slice(i,i+per));
    const bB=rows.length?rows.length*(bh+3)-3:0, nl=brk(s.name).length, nh=tp.size*1.2*nl;
    const base=box?Math.min((box.x1-box.x0)/2/(Math.abs(dd.x)||1e-6),(box.y1-box.y0)/2/(Math.abs(dd.y)||1e-6)):R+Math.abs(dd.x*a.x+dd.y*a.y)*half;
    let dist=base+(d[0]===0?14:7)+(s.ld||0)*gl;
    dist+=(nl-1)*tp.size*.6*Math.abs(dd.y); const under=s.bu!=null?!!s.bu:!!S.bUnder; if(bB){if(d[1]>0&&!under)dist+=(bB+2)/dd.y;else if(d[1]<0&&under)dist+=(bB+2)/(-dd.y)}
    const tx=mid.x+dd.x*dist; let ty=mid.y+dd.y*dist, by=under?ty+nh/2+2:ty-nh/2-2-bB;
    if(bB&&ew){ // Beschriftung links/rechts: Badges optional unter dem Namen, Block optional zur Haltestelle zentriert
      const H=nh+2+bB;
      if(under){if(S.bCenter)ty=mid.y-H/2+nh/2;by=ty+nh/2+2}
      else if(S.bCenter){ty=mid.y+H/2-nh/2;by=ty-nh/2-2-bB}
    }
    if(S.nameBg>0&&(s.nb===1||(s.nb==null&&S.nameBgAll!==0))){ // halbtransparente Hinterlegung des Namens (Stärke global, Anwendung je Haltestelle)
      const nm=brk(s.name), lh=tp.size*1.2, w=Math.max(...nm.map(t=>tw(t,tp)))+(!ow&&FN[s.id]?tp.size*.5:0), px=3, py=2, x0=ax==="start"?tx:ax==="end"?tx-w:tx-w/2, hh=(nm.length-1)*lh+tp.size*1.15;
      NB.push(`<rect x="${x0-px}" y="${ty-hh/2-py}" width="${w+2*px}" height="${hh+2*py}" rx="2" fill="#fff" fill-opacity="${S.nameBg/100}" pointer-events="none"/>`);
    }
    o+=mlines(tx,ty,brk(s.name),tp.size*1.2,`text-anchor="${ax}" dominant-baseline="middle" ${ts(tp)}`,!ow&&FN[s.id]?`<tspan dy="-0.5em" font-size="${Math.round(tp.size*.7)}">${FN[s.id]}</tspan>`:"");
    rows.forEach((rw,ri)=>{
      const tot=rw.reduce((t,l)=>t+bw(l)+3,-3), y=by+ri*(bh+3);
      let bx=ax==="start"?tx:ax==="end"?tx-tot:tx-tot/2;
      rw.forEach(l=>{o+=badge(l,bx,y);bx+=bw(l)+3});
    });
    /* von Hand verschobene Badges: Mittelpunkt relativ zum Hauptstandort */
    all.filter(moved).forEach(l=>{const m=moved(l), ref=b0.x!=null?b0:n;o+=badge(l,ref.x*G+m.x-bw(l)/2,ref.y*G+m.y-bh/2)});
    function badge(l,bx,y){const w=bw(l),oo=!!(l.bo||{})[n.sid],g=(oo?`<rect x="${bx+1}" y="${y+1}" width="${w-2}" height="${bh-2}" rx="${l.shape==="rect"?1:(bh-2)/2}" fill="#fff" stroke="${l.color}" stroke-width="2"/>`:`<rect x="${bx}" y="${y}" width="${w}" height="${bh}" rx="${l.shape==="rect"?2:bh/2}" fill="${l.color}"/>`)+`<text x="${bx+w/2}" y="${y+bh/2}" text-anchor="middle" dominant-baseline="central" font-family="${ff(TP("badge").font)}" font-size="${fs}" font-weight="${TP("badge").b?700:400}" fill="${oo?l.color:ink(l.color)}">${esc(l.name)}</text>`;
      return ui&&free(l)?`<g data-b="${b0.id}:${l.id}" data-cx="${bx+w/2}" data-cy="${y+bh/2}" style="cursor:grab">${g}</g>`:g}
  }
  return `<g data-s="${n.id}" style="${ui?"cursor:move":""}">${o}</g>`;
}
/* Verbindung zwischen zwei Standorten. ca (je Standort): "" = Mitte, sonst N/E/S/W = kurze Seite der Kapsel in dieser Richtung */
function connector(s,n0,n1){
  const sp=SP(), Z=(({s:[5,0],m:[7,2],l:[10,5]})[sp.size]||[7,2])[1];
  const caOf=n=>{const k=locOf(n.id);return(k?((s.alt||[])[k-1]||{}).ca:s.ca)||""};
  const info2=n=>{
    const q=info[n.id], c={x:n.x*G,y:n.y*G}, R=(q?q.mw/2+Z:7)+sp.bw;
    if(!q) return{c,R,pill:false};
    if(q.axes.size>1){const xs=q.pts.map(p=>p.x),ys=q.pts.map(p=>p.y);return{c,R,pill:true,box:{x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)}}}
    const a={x:-q.u.y,y:q.u.x}, t=q.pts.map(p=>(p.x-c.x)*a.x+(p.y-c.y)*a.y), t0=Math.min(...t), t1=Math.max(...t);
    return{c,R,a,t0,t1,pill:t1-t0>1};
  };
  const E=[n0,n1].map(info2), ca=[caOf(n0),caOf(n1)];
  if(!(E[0].pill&&ca[0])&&!(E[1].pill&&ca[1])) return null;
  const ends=E.map((e,i)=>{
    const key=(e.pill&&ca[i])||(!e.pill?ca[1-i]:"");
    if(!key) return{p:e.c,s:e.c,o:null};
    const v=DIRS[key], other=E[1-i].c;
    let p=e.c, o={x:v[0],y:v[1]};
    if(e.box){const b=e.box;p={x:v[0]<0?b.x0:v[0]>0?b.x1:(b.x0+b.x1)/2,y:v[1]<0?b.y0:v[1]>0?b.y1:(b.y0+b.y1)/2}}
    else if(e.pill){
      let d=e.a.x*v[0]+e.a.y*v[1];
      if(Math.abs(d)<.01) d=e.a.x*(other.x-e.c.x)+e.a.y*(other.y-e.c.y); // Richtung quer zur Kapsel: Ende zum anderen Standort
      const sg=d<0?-1:1, t=sg<0?e.t0:e.t1;
      p={x:e.c.x+e.a.x*t,y:e.c.y+e.a.y*t}; o={x:e.a.x*sg,y:e.a.y*sg};
    }
    const L=e.R+7;
    return{p,o,s:{x:p.x+o.x*L,y:p.y+o.y*L}};
  });
  const [A,B]=ends;
  if(A.o&&B.o&&A.o.x*B.o.x+A.o.y*B.o.y>.99){ // gleiche Seite: beide auf dieselbe Höhe, Klammerform
    const h=Math.max(A.s.x*A.o.x+A.s.y*A.o.y,B.s.x*A.o.x+B.s.y*A.o.y);
    ends.forEach(e=>{const d=h-(e.s.x*A.o.x+e.s.y*A.o.y);e.s={x:e.s.x+A.o.x*d,y:e.s.y+A.o.y*d}});
  }
  const P=[A.p,...route(A.s,B.s),B.p].filter((p,i,a)=>!i||Math.hypot(p.x-a[i-1].x,p.y-a[i-1].y)>.5);
  return pathD(P.map((p,j)=>({x:p.x,y:p.y,r:j&&j<P.length-1?RAD/2:0})),false);
}
function routeTxt(l){
  if(l.route) return l.route;
  const nm=e=>{const s=stop(sidOf(e));return s?[...new Set(locsOf(e).map(k=>posName(s,k).replace(/\n/g," ")))].join(" / "):""};
  return l.sections.filter(c=>c.length>1).map((c,i)=>{const v=c.slice(1,-1).filter(x=>(l.via||{})[sidOf(x)]).map(nm).filter((n,j,a)=>n!==a[j-1]),rg=i===0&&l.closed;return [nm(c[0]),...v,...(rg?[]:[nm(c[c.length-1])])].join(" – ")+(rg?" (Ringlinie)":"")}).join("; ");
}
const dashOf=d=>d==="dash"?"14 9":d==="dot"?"1 10":"";
/* Rundungen an den Knicken wie bei den Linien */
const rnd=(P,cl)=>P.map((v,i)=>{
  const a=P[(i-1+P.length)%P.length], b=P[(i+1)%P.length];
  if(!cl&&(i===0||i===P.length-1)) return {x:v.x,y:v.y,r:0};
  const l1=Math.hypot(v.x-a.x,v.y-a.y)||1, l2=Math.hypot(b.x-v.x,b.y-v.y)||1, c=((v.x-a.x)*(b.x-v.x)+(v.y-a.y)*(b.y-v.y))/(l1*l2), th=Math.acos(Math.max(-1,Math.min(1,c)));
  return {x:v.x,y:v.y,r:th<.01?0:Math.min(60,RAD/Math.tan(th/2))};
});
function objSvg(ui){ // Zeichenobjekte (Flüsse, Grenzen, freie Strecken)
  let o="";
  objOrder().forEach(b=>{
    const st=OSt().find(x=>x.id===b.style)||OSt()[0], P=b.pts.map(p=>({x:p.x*G,y:p.y*G})); if(P.length<2) return;
    const dsh=b.dash==="none"?"":b.dash||st.dash, w=st.w, d=pathD(rnd(P,!!st.area),!!st.area);
    o+=`<path d="${d}" fill="${st.area?st.color:"none"}" fill-opacity="${st.area?.5:1}" stroke="${st.color}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="${dsh==="dash"?"butt":"round"}"${dashOf(dsh)?` stroke-dasharray="${dashOf(dsh)}"`:""}/>`;
    if(b.arrow&&!st.area){
      const q=P[P.length-1], p=P[P.length-2], k=Math.max(8,w*1.8), ang=Math.atan2(q.y-p.y,q.x-p.x), off=w+2, tx=q.x+Math.cos(ang)*off, ty=q.y+Math.sin(ang)*off;
      o+=`<path d="M0 0L${-2*k} ${-k}L${-2*k} ${k}Z" transform="translate(${tx} ${ty}) rotate(${ang*180/Math.PI})" fill="${st.color}"/>`;
      if(b.alabel){ // Beschriftung der Spitze, Ausrichtung wie bei einer Haltestelle
        const dr=DIRS[b.apos||"E"], Lh=Math.hypot(dr[0],dr[1]), tp=TP("arrow"), al=brk(b.alabel), alh=tp.size*1.2;
        o+=mlines(tx+dr[0]/Lh*10,ty+dr[1]/Lh*(10+tp.size*.4+(al.length-1)*alh/2),al,alh,`text-anchor="${dr[0]>0?"start":dr[0]<0?"end":"middle"}" dominant-baseline="middle" ${ts(tp)}`);
      }
    }
    o+=objLabSvg(b,P,st);
    if(ui&&!S.lockObj) o+=`<path data-o="${b.id}" d="${d}" fill="none" stroke="transparent" stroke-width="${Math.max(w,12)}" style="cursor:pointer"/>`;
  });
  return o;
}
function freeSvg(ui){ // freie Texte, Astanmerkungen und Bearbeitungsgriffe
  let o=""; const sx=selX;
  (S.texts||[]).forEach(t=>{
    o+=`<text x="${t.x*G}" y="${t.y*G}" ${ts({...(TP(t.tpl)||TP("text")),b:((TP(t.tpl)||TP("text")).b||t.bold)?1:0})} text-anchor="${t.right?"end":"start"}" dominant-baseline="middle"${t.rot?` transform="rotate(${t.rot} ${t.x*G} ${t.y*G})"`:""}${ui?` data-h="t:${t.id}" style="cursor:move"`:""}>${esc(t.text)}</text>`;
    if(ui&&sx&&sx.t==="t"&&sx.id===t.id) o+=`<circle cx="${t.x*G}" cy="${t.y*G}" r="4" fill="#0f6cbd"/>`;
  });
  (S.anns||[]).forEach(a=>{
    const ls=(a.lines||(a.line?[a.line]:[])).map(line).filter(Boolean); if(!ls.length) return;
    const AN={w:2,head:12,gap:10,color:"",...(S.design.ann||{})}, TT=TP("text"), bf=TP("badge"), fs=bf.size, bh=fs+6, bwf=l=>Math.max(bh*1.5,l.name.length*fs*.62+10);
    const ax=a.x*G, ay=a.y*G, dx0=a.tx*G-ax, dy0=a.ty*G-ay, Ln=Math.hypot(dx0,dy0)||1, ux=dx0/Ln, uy=dy0/Ln, tx=a.tx*G-ux*AN.gap, ty=a.ty*G-uy*AN.gap, col=AN.color||ls[0].color;
    o+=`<path d="M${ax} ${ay}L${tx} ${ty}" stroke="${col}" stroke-width="${AN.w}" fill="none"/><path d="M0 0L${-AN.head} ${-AN.head*.42}L${-AN.head} ${AN.head*.42}Z" transform="translate(${tx} ${ty}) rotate(${Math.atan2(uy,ux)*180/Math.PI})" fill="${col}"/>`;
    let bx=ax+8; ls.forEach(l=>{const w=bwf(l);o+=`<rect x="${bx}" y="${ay-bh/2}" width="${w}" height="${bh}" rx="${l.shape==="rect"?2:bh/2}" fill="${l.color}"/><text x="${bx+w/2}" y="${ay}" text-anchor="middle" dominant-baseline="central" font-family="${ff(bf.font)}" font-size="${fs}" font-weight="${bf.b?700:400}" fill="${ink(l.color)}">${esc(l.name)}</text>`;bx+=w+4});
    o+=`<text x="${bx+4}" y="${ay}" dominant-baseline="middle" ${ts(TT)}>${esc(a.text)}</text>`;
    const tw=bx+8+a.text.length*TT.size*.55-ax;
    if(ui) o+=`<rect data-h="a:${a.id}:0" x="${ax-4}" y="${ay-bh/2-4}" width="${tw+8}" height="${bh+8}" fill="transparent" style="cursor:move"/>`;
    if(ui&&sx&&sx.t==="a"&&sx.id===a.id) o+=`<circle data-h="a:${a.id}:0" cx="${ax}" cy="${ay}" r="5" fill="#0f6cbd" style="cursor:move"/><circle data-h="a:${a.id}:1" cx="${a.tx*G}" cy="${a.ty*G}" r="6" fill="#fff" stroke="#0f6cbd" stroke-width="2.5" style="cursor:move"/>`;
  });
  if(ui&&!S.lockObj&&sx&&sx.t==="o"){const b=obj(sx.id);if(b)b.pts.forEach((p,i)=>o+=`<circle data-h="p:${b.id}:${i}" cx="${p.x*G}" cy="${p.y*G}" r="6" fill="#fff" stroke="#0f6cbd" stroke-width="2.5" style="cursor:move"/>`)}
  return o;
}
function symIcon(x,y,kind){ // kleines Beispiel eines Haltestellensymbols für die Legende
  const sp=SP(), SZ=({s:[5,0],m:[7,2],l:[10,5]})[sp.size]||[7,2], w=5, g=9, R=w/2+SZ[1]+sp.bw, k=Math.max(3.5,R-sp.bw-2.5);
  const lc=[0,1,2].map(i=>(S.lines[i]||{}).color||["#8a8a8a","#b5b5b5","#8a8a8a"][i]);
  const n=kind==="part"?3:2, last=kind==="part"?1:n-1, cx=x+20, y0=y+R+2; let o="";
  for(let i=0;i<n;i++) o+=`<path d="M${x} ${y0+i*g}h40" stroke="${lc[i]}" stroke-width="${w}" fill="none"/>`;
  const cap=(w2,col)=>`<path d="M${cx} ${y0}L${cx+.01} ${y0+last*g}" stroke="${col}" stroke-width="${w2}" stroke-linecap="round" fill="none"/>`;
  o+=(sp.bw>0?cap(2*R,kind==="temp"?sp.tc:sp.color):"")+cap(2*R-2*sp.bw,sp.fill);
  if(kind==="dirAll") o+=tri({x:cx,y:y0+last*g/2},{x:1,y:0},1,k,sp.color);
  if(kind==="dirSome") o+=tri({x:cx,y:y0},{x:1,y:0},1,k,lc[0]);
  return [o,(n-1)*g+2*R+4];
}
function extras(){
  const T1=TP("h1"),T2=TP("h2"),TS=TP("sub"),TT=TP("leg"),TE=TP("en"),tr=TR(); let o="";
  const tx=(t,x,y,txt,col)=>`<text x="${x}" y="${y}" ${ts(t,col)} dominant-baseline="hanging">${esc(txt)}</text>`;
  const head=(x,y,txt,en)=>`<text x="${x}" y="${y+T2.size*.85}" ${ts(T2)}>${esc(txt)}${S.legend.en?`<tspan dx="10" ${ts(TE)}>${esc(en)}</tspan>`:""}</text>`;
  if(S.frame) o+=`<rect x="8" y="8" width="${CW()*G-16}" height="${CH()*G-16}" fill="none" stroke="#222" stroke-width="3" rx="6"/>`;
  if(S.foot) o+=tx(TT,G,CH()*G-G-TT.size,S.foot);
  if(S.title.on){const x=S.title.x*G,y=S.title.y*G;o+=tx(T1,x,y,S.title.text)+tx(TS,x,y+T1.size*1.35,S.title.sub)}
  if(S.legend.on){
    const x=S.legend.x*G; let y=S.legend.y*G;
    o+=head(x,y,LT("legend"),tr.legend); y+=T2.size*1.8;
    [...S.design.cats].sort((a,b)=>b.w-a.w).forEach(c=>{
      if(c.style)o+=strokes(`M${x} ${y+9}h40`,{...c,color:"#444444"},c.dash==="dot"?"1 9":c.dash?"12 8":"").join("")+tx(TT,x+54,y,c.name);else
      o+=`<path d="M${x} ${y+9}h40" stroke="#444" stroke-width="${c.w}" fill="none"${c.dash?` stroke-dasharray="${c.dash==="dot"?"1 9":"12 8"}"`:""}${c.dash==="dot"?' stroke-linecap="round"':""}/>`+tx(TT,x+54,y,c.name);
      y+=Math.max(26,c.w+14);
    });
    /* Haltestellensymbole und Zeichnungen: nur, wenn sie im Plan vorkommen; sortiert nach Wichtigkeit (Netz, Haltestellen, Zeichnungen) */
    const kinds={};
    Object.entries(info).forEach(([nid,q])=>{
      const nd=q.ls.filter(e=>(line(e.id).dir||{})[nid]).length, np=LB.pass&&LB.pass.has(nid);
      if(np) kinds.part=1; if(nd&&nd===q.ls.length) kinds.dirAll=1; else if(nd) kinds.dirSome=1; if(!np&&!nd) kinds.plain=1; if(q.ls.some(e=>(line(e.id).temp||{})[nid])) kinds.temp=1;
    });
    ["plain","part","dirAll","dirSome","temp"].forEach(k=>{const t=LT(k);
      if(!kinds[k]) return;
      const [ic,h]=symIcon(x,y,k), hh=Math.max(26,h);
      o+=ic+`<text x="${x+54}" y="${y+hh/2}" ${ts(TT)} dominant-baseline="central">${esc(t)}</text>`; y+=hh+6;
    });
    if(Object.keys(S.zig||{}).length){ // Kopplung nur, wenn im Plan vorhanden
      const gp=Math.max(...S.design.cats.map(c=>c.w))+3, h=gp+14, y1=y+6, y2=y1+gp, c0=(S.lines[0]||{}).color||"#8a8a8a", c1=(S.lines[1]||{}).color||"#b5b5b5", pz=[0,1,2,3,4,5,6,7].map(i=>`${x+6+i*4} ${i%2?y2:y1}`).join(" ");
      o+=`<path d="M${x} ${y1}h40" stroke="${c0}" stroke-width="5" fill="none"/><path d="M${x} ${y2}h40" stroke="${c1}" stroke-width="5" fill="none"/><polyline points="${pz}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><polyline points="${pz}" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/><text x="${x+54}" y="${y+h/2}" ${ts(TT)} dominant-baseline="central">${esc(LT("zig"))}</text>`;
      y+=h+6;
    }
    const usedO=new Set((S.objs||[]).filter(b=>!b.noLeg).map(b=>b.style));
    OSt().filter(st=>usedO.has(st.id)).sort((a,b)=>b.w-a.w).forEach(st=>{
      const h=Math.max(26,st.w+14);
      o+=(st.area?`<rect x="${x}" y="${y+h/2-8}" width="40" height="16" fill="${st.color}" fill-opacity=".5"/>`:`<path d="M${x} ${y+h/2}h40" stroke="${st.color}" stroke-width="${st.w}" fill="none" stroke-linecap="${st.dash==="dash"?"butt":"round"}"${dashOf(st.dash)?` stroke-dasharray="${dashOf(st.dash)}"`:""}/>`)+`<text x="${x+54}" y="${y+h/2}" ${ts(TT)} dominant-baseline="central">${esc(st.name)}</text>`;
      y+=h;
    });
    const xo=x,sepL=!!S.legend.sep;let ye=y;if(S.legend.ov!==0&&S.lines.length){const x=sepL?(S.legend.lx==null?xo/G:S.legend.lx)*G:xo;let y=sepL?(S.legend.ly==null?12:S.legend.ly)*G:ye;y+=T2.size*.7; o+=head(x,y,LT("list"),tr.list); y+=T2.size*1.8;
      const fs=TP("badge").size, bh=fs+6, bw=l=>Math.max(bh*1.5,l.name.length*fs*.62+10), cw=Math.max(...S.lines.map(bw));
      sortLines(S.lines).forEach(l=>{
        const w=bw(l), h=Math.max(bh,TT.size);
        o+=`<rect x="${x}" y="${y+(h-bh)/2}" width="${w}" height="${bh}" rx="${l.shape==="rect"?2:bh/2}" fill="${l.color}"/><text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" dominant-baseline="central" font-family="${ff(TP("badge").font)}" font-size="${fs}" font-weight="${TP("badge").b?700:400}" fill="${ink(l.color)}">${esc(l.name)}</text>`;
        o+=`<text x="${x+cw+10}" y="${y+h/2}" dominant-baseline="central" ${ts(TT)}>${esc(routeTxt(l))}</text>`;
        y+=h+8;
      });
      if(!sepL)ye=y;
    }
    y=ye;
    const fl=Object.entries(FN).sort((a,b)=>a[1]-b[1]);
    if(fl.length){y+=T2.size*.7;o+=head(x,y,LT("notes"),tr.notes);y+=T2.size*1.8;fl.forEach(([i,n])=>{o+=tx(TT,x,y,n+"  "+stop(i).fn);y+=TT.size+10})}
  }
  return o;
}
function svgMarkup(ui){
  const W=CW()*G, H=CH()*G, B=build(ui); info=B.I; LB=B; FN=fnMap();
  let out="";
  if(ui) out+=`<defs><pattern id="gd" x="-16" y="-16" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1.2" fill="#ccc"/></pattern></defs><rect x="-16" y="-16" width="${W+32}" height="${H+32}" fill="url(#gd)"/>`;
  out+=imgSvg(ui,0);out+=objSvg(ui);
  if(ui&&hl&&hl.l)B.paths.filter(p=>p.lid===hl.l).forEach(p=>out+=`<path d="${p.d}" fill="none" stroke="#ffc400" stroke-opacity=".55" stroke-width="${p.w+14}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const PP=[...B.paths].sort((x,y)=>x.z-y.z), same=p=>q=>q.lid===p.lid&&q.z===p.z; // Ebene je Linie bzw. Abschnitt (stabil: Standard = Reihenfolge der Linien)
  const lay=p=>strokes(p.d,p,p.join?"":dashOf(p.dash)); // Einmündungsbogen: durchgezogen, gerade Enden
  const pth=(p,ol)=>{const dd=p.join?"":dashOf(p.dash);
    if(!ol) return lay(p).join("");
    return `<path d="${p.d}" fill="none" stroke="#fff" stroke-width="${p.w+4}" stroke-linejoin="round" stroke-linecap="${p.dash==="dash"?"butt":"round"}"${dd?` stroke-dasharray="${dd}"`:""}${p.off?` stroke-dashoffset="${p.off}"`:""}/>`};
  const merged=(own,ol)=>{const L=own.map(lay);let r=ol?own.map(q=>pth(q,1)).join(""):"";for(let i=0;i<2;i++)r+=L.map(x=>x[i]||"").join("");return r};
  /* Linie mit Einmündung: erst alle Ränder, dann die Bögen samt Rand, zuletzt die Farbe der Strecken darüber */
  const joined=p=>PP.some(q=>q.join&&same(p)(q)), junction=own=>{const R=own.filter(q=>!q.join),J=own.filter(q=>q.join);return R.map(q=>pth(q,1)).join("")+J.map(q=>pth(q,1)).join("")+merged(J.concat(R),0)};
  if(S.lineOutline){const split=id=>((line(id)||{}).sections||[]).flat().some(e=>locsOf(e).length>1)||PP.some(q=>q.lid===id&&q.style);
    PP.forEach((p,i)=>{if(joined(p)){if(PP.findIndex(same(p))===i)out+=junction(PP.filter(same(p)));return} if(!split(p.lid)){out+=pth(p,1)+pth(p,0);return} if(PP.findIndex(same(p))!==i)return; const own=PP.filter(same(p));out+=merged(own,1)})} // jede Linie mit eigenem weißen Rahmen: oben liegende Linien trennen sich sichtbar von den unteren
  else{PP.forEach(p=>{out+=pth(p,1)});PP.forEach((p,i)=>{if(!PP.some(q=>q.lid===p.lid&&q.style))out+=pth(p,0);else if(PP.findIndex(same(p))===i)out+=merged(PP.filter(same(p)),0)})} // wie bisher: erst alle Umrandungen, dann alle Linien
  out+=eZig(B);out+=eBadges(B);const gw=Math.max(...S.design.cats.map(c=>c.w))+3;
  if(ui) B.hl.forEach(h=>out+=`<polyline data-e="${h.e}~${esc(h.a)}"${B.hits[h.e]&&B.hits[h.e].m?' data-m="1"':''} points="${h.p}" fill="none" stroke="transparent" stroke-width="${Math.max(14,h.w+8)}" stroke-linejoin="round" stroke-linecap="round" style="cursor:pointer"/>`);
  const sp=SP();
  S.stops.forEach(s=>{const ns=nodes(s).filter(n=>n.x!=null);
    for(let i=1;i<ns.length;i++){if(B.hits[ek(ns[i-1],ns[i])])continue; // Linie fährt direkt zwischen den Standorten
      const r=route(ns[i-1],ns[i]).map((p,j,ar)=>({x:p.x*G,y:p.y*G,r:j&&j<ar.length-1?RAD:0}));out+=`<path d="${connector(s,ns[i-1],ns[i])||pathD(r,false)}" fill="none" stroke="${sp.cc}" stroke-width="${sp.cw}" stroke-linejoin="round"/>`}});
  let sg=""; NB=[];
  S.stops.forEach(s=>{const own=n=>{const a=n.id!==s.id&&(s.alt||[])[locOf(n.id)-1];return a&&a.name&&a.name.trim()?a:null};let main=false;nodes(s).filter(n=>n.x!=null&&!(ui&&B.hid&&!s.wp&&!B.used.has(s.id))&&(s.wp||!(B.thru.has(n.id)&&!B.I[n.id]))).forEach(n=>{
    if(s.wp){if(ui){const x=n.x*G,y=n.y*G;sg+=`<g data-s="${n.id}" style="cursor:move"><path d="M${x-7} ${y}L${x} ${y-7}L${x+7} ${y}L${x} ${y+7}Z" fill="#fff" stroke="${sel===n.id?"#0f6cbd":"#999"}" stroke-width="2"/></g>`}return}
    const o=own(n);let lab=null;
    if(o) lab={own:o,ends:B.endN[n.id]||[]};
    else if(!main){main=true;lab={ends:[...new Set(nodes(s).filter(m=>!own(m)).flatMap(m=>B.endN[m.id]||[]))]}}
    sg+=stopSvg(n,ui,lab)})});
  out+=NB.join("")+sg; // Namenshinterlegungen liegen unter allen Haltestellen und Beschriftungen
  out+=imgSvg(ui,1);out+=freeSvg(ui)+imgHandles(ui);
  if(ui&&hl&&hl.s){const p=posOf(hl.s);if(p&&p.x!=null)out+=`<circle cx="${p.x*G}" cy="${p.y*G}" r="30" fill="none" stroke="#ffc400" stroke-width="5"><animate attributeName="r" values="14;34;14" dur="1s" repeatCount="2"/></circle>`}
  if(ui) out+=selSvg();
  out+=extras();
  const z=ui?zoom:1;
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W*z}" height="${H*z}"><rect width="${W}" height="${H}" fill="#fff"/>${out}</svg>`;
}
function demo(){
  const P=[["Nordhausen",6,4],["Sondershausen",12,8],["Erfurt",20,12],["Weimar",26,12],["Jena",32,8],["Gera",40,8],["Gotha",12,16],["Eisenach",6,20],["Arnstadt",20,18],["Ilmenau",26,18]];
  const st=P.map(p=>({id:id(),name:p[0],x:p[1],y:p[2],label:"N"})), i=n=>st.find(s=>s.name===n).id, d=empty();
  d.stops=st;
  d.lines=[
    {id:id(),name:"RE 1",color:"#d62828",shape:"pill",closed:false,cats:["c1","c2"],dir:{[i("Gera")]:1},sections:[["Nordhausen","Sondershausen","Erfurt","Weimar","Jena"].map(i),["Jena","Gera"].map(i)]},
    {id:id(),name:"RE 2",color:"#1d6fb8",shape:"rect",closed:false,cats:["c1"],dir:{[i("Weimar")]:1},sections:[["Eisenach","Gotha","Erfurt","Weimar","Jena"].map(i)]},
    {id:id(),name:"S 1",color:"#2a9d4a",shape:"pill",closed:true,cats:["c1"],dir:{},sections:[["Erfurt","Weimar","Ilmenau","Arnstadt"].map(i)]}];
  return d;
}
/* Ast zu einem gespeicherten Schlüssel (neu: "Rasterschritt#Linien", alt: Verbindungsschlüssel) */
const astKeyOf=(B,key)=>{if(B.asts[key])return key;if(key.indexOf("#")<0){const e=B.est&&B.est[key];if(e&&e.a.length)return B.astOf[e.a[Math.floor((e.a.length-1)/2)].k]}return null};
/* längster geradliniger Abschnitt (ähnlich lang: der zur Mitte nächste), nur Schritte, die ok() erfüllen */
function runPick(a,ok){
  const mid=(a.length-1)/2, runs=[]; let best=null;
  a.forEach((t,i)=>{if(!ok(t))return;const r=runs[runs.length-1];if(r&&r.b===i-1&&r.dx===t.dx&&r.dy===t.dy)r.b=i;else runs.push({a:i,b:i,dx:t.dx,dy:t.dy})});
  const sc=r=>[r.b-r.a+1,-Math.abs((r.a+r.b)/2-mid)];
  runs.forEach(r=>{if(!best)best=r;else{const x=sc(r),y=sc(best);if(x[0]>y[0]||(x[0]===y[0]&&x[1]>y[1]))best=r}});
  return best;
}
function runGeo(a,best){
  const f0=a[best.a], l0=a[best.b], h=Math.hypot(best.dx,best.dy), u={x:best.dx/h,y:best.dy/h};
  return{u,n:{x:-u.y,y:u.x},sg:(u.x>1e-6||(Math.abs(u.x)<1e-6&&u.y>0))?1:-1,c:{x:(f0.p.x+l0.q.x)/2,y:(f0.p.y+l0.q.y)/2},ms:a[Math.floor((best.a+best.b)/2)]};
}
/* Spurposition (in Spurabständen, quer zur Richtung u) einer Linie auf einem Rasterschritt */
function laneM(B,ms,l){
  const [ka,kb]=ms.k.split("|").map(z=>z.split(",").map(Number)), s=(Math.sign(kb[0]-ka[0])*ms.dx+Math.sign(kb[1]-ka[1])*ms.dy)>0?1:-1, i=B.use[ms.k].findIndex(e=>e.l===l);
  return i<0?null:s*(i+B.off[ms.k]);
}
/* Alle Linien, die auf dem Abschnitt einer Verbindung verlaufen, auch ohne Zwischenhalt */
const secLines=(B,k)=>{const e=B.est[k],best=e&&runPick(e.a,()=>true);return best?B.use[runGeo(e.a,best).ms.k].map(x=>x.l):[]};
export{secLines};
function eBadges(B){
  let o=""; const gap=Math.max(...S.design.cats.map(c=>c.w))+3, bf=TP("badge"), fs=bf.size, bh=fs+7, seen=new Set();
  /* Badges je ganzem Ast (ebadge) und je Abschnitt zwischen zwei Haltestellen (sbadge) */
  const items=[];
  Object.entries(S.ebadge||{}).forEach(([key,v])=>{
    const id=astKeyOf(B,key); if(!id||seen.has(id))return; seen.add(id);
    items.push({v,T:B.asts[id].steps,inside:(sc,j)=>sc.aid[j]===id});
  });
  Object.entries(S.sbadge||{}).forEach(([key,v])=>{
    const e=B.est[key]; if(!e)return; const ks=new Set(e.a.map(t=>t.k));
    items.push({v,T:e.a,inside:(sc,j)=>ks.has(sc.steps[j].k)});
  });
  items.forEach(({v,T,inside})=>{
    const best=runPick(T,()=>true); if(!best)return;
    const g=runGeo(T,best), L=B.use[g.ms.k].map(e=>({l:e.l,m:laneM(B,g.ms,e.l)})).sort((x,y)=>x.m-y.m);
    const bw=l=>Math.max(bh*1.4,l.name.length*fs*.62+10), mw=Math.max(...L.map(e=>bw(e.l)))+4;
    const hid=v.hide||[], nG=Math.max(1,Math.min(8,Math.round(v.n||1))), gapC=Math.max(0,+v.gap||0), runKeys=new Set(T.slice(best.a,best.b+1).map(t=>t.k));
    L.forEach(({l},i)=>{
      if(hid.includes(l.id))return;
      const sc=B.sl.find(e=>e.l===l&&e.steps.some((_,j)=>inside(e,j))); if(!sc)return;
      /* Jedes Badge läuft auf dem Weg seiner eigenen Linie (Bogenlänge der Rasterschritte), auch über das Astende hinaus; es dreht sich mit dem Verlauf */
      const St=sc.steps, cum=[0]; St.forEach(t=>cum.push(cum[cum.length-1]+Math.hypot(t.q.x-t.p.x,t.q.y-t.p.y)));
      const Lt=cum[cum.length-1]; let ja=-1,jb=-1,xa=Infinity,xb=-1;
      St.forEach((t,j)=>{if(!inside(sc,j))return;if(j<xa)xa=j;if(j>xb)xb=j;if(runKeys.has(t.k)){if(ja<0)ja=j;jb=j}});
      if(xb<0)return; if(ja<0){ja=xa;jb=xb}
      const rel=(St[ja].dx===best.dx&&St[ja].dy===best.dy)?1:-1, s0=(cum[ja]+cum[jb+1])/2, A0=cum[xa], A1=cum[xb+1];
      /* Spur: je Schritt um die Spurlage versetzt, an Knicken am Schnittpunkt verbunden */
      const sg=St.map(t=>{const h=Math.hypot(t.dx,t.dy),ux=t.dx/h,uy=t.dy/h;
        return{ux,uy,ax:t.p.x-uy*t.so,ay:t.p.y+ux*t.so,bx:t.q.x-uy*t.so,by:t.q.y+ux*t.so}});
      for(let j=0;j<sg.length-1;j++){const p=sg[j],q=sg[j+1],c=p.ux*q.uy-p.uy*q.ux;
        if(Math.abs(c)>.05){const dx=q.ax-p.ax,dy=q.ay-p.ay,t=(dx*q.uy-dy*q.ux)/c,ix=p.ax+p.ux*t,iy=p.ay+p.uy*t;p.bx=ix;p.by=iy;q.ax=ix;q.ay=iy}}
      const w=bw(l), col=(L.length>1?(i%2?.5:-.5)*mw:0)*rel, shift=g.sg*(v.o||0)*16*rel;
      for(let c=0;c<nG;c++){
        /* Abstand der Gruppen: automatisch gleichmäßig über den Ast, oder fest in Rasterkästchen um die Astmitte */
        const base=nG===1?s0:gapC>0?s0+(c-(nG-1)/2)*gapC*G:A0+(c+.5)/nG*(A1-A0), raw=base+col+shift;
        if(nG>1&&(raw<0||raw>Lt))continue; // Gruppen jenseits des Linienendes entfallen (statt sich am Ende zu stapeln)
        const pos=Math.max(0,Math.min(Lt,raw));
        let j=0; while(j<St.length-1&&pos>cum[j+1])j++;
        const d=cum[j+1]-cum[j], f=d>0?Math.max(0,Math.min(1,(pos-cum[j])/d)):0, q=sg[j], x=q.ax+(q.bx-q.ax)*f, y=q.ay+(q.by-q.ay)*f;
        let ang=Math.atan2(q.uy,q.ux)*180/Math.PI; if(ang>90)ang-=180; if(ang<=-90)ang+=180;
        o+=`<g transform="translate(${x} ${y}) rotate(${ang})"><rect x="${-w/2}" y="${-bh/2}" width="${w}" height="${bh}" rx="${l.shape==="rect"?2:bh/2}" fill="${l.color}" stroke="#fff" stroke-width="1.5"/><text text-anchor="middle" dominant-baseline="central" font-family="${ff(bf.font)}" font-size="${fs}" font-weight="${bf.b?700:400}" fill="${ink(l.color)}">${esc(l.name)}</text></g>`;
      }
    });
  });
  return o;
}
function eZig(B){ // Kopplung: Zickzack zwischen zwei benachbarten Spuren
  let o=""; const gap=Math.max(...S.design.cats.map(c=>c.w))+3;
  Object.entries(S.zig||{}).forEach(([key,v])=>{
    const [k,i]=key.split("#"), Ls=B.lanes[k], e=B.est[k]; if(!Ls||!e||+i+1>=Ls.length)return;
    const la=Ls[+i], lb=Ls[+i+1], has=(t,l)=>B.use[t.k].some(x=>x.l===l);
    const best=runPick(e.a,t=>has(t,la)&&has(t,lb))||runPick(e.a,()=>true); if(!best)return;
    const g=runGeo(e.a,best), m0=laneM(B,g.ms,la), m1=laneM(B,g.ms,lb); if(m0==null||m1==null)return;
    const {u,n,c}=g, h=v.len*G, N=Math.max(2,Math.round(h/6)), pts=[];
    for(let t=0;t<=N;t++){const d=-h/2+h*t/N+g.sg*(v.o||0)*16, m=t%2?m1:m0;pts.push(`${c.x+u.x*d+n.x*m*gap} ${c.y+u.y*d+n.y*m*gap}`)}
    o+=`<polyline points="${pts.join(" ")}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linejoin="round"/><polyline points="${pts.join(" ")}" fill="none" stroke="#222" stroke-width="1.8" stroke-linejoin="round"/>`;
  });
  return o;
}
const labelsOf=b=>b.labels||(b.label?[{text:b.label,tpl:b.ltpl||"water",side:b.lside||"on",gap:b.lgap||0,pos:50}]:[]);
function objLabSvg(b,P,st){
  const labs=labelsOf(b).filter(q=>q.text); if(!labs.length)return"";
  const same=P.length>2&&P[0].x===P[P.length-1].x&&P[0].y===P[P.length-1].y, cl=!!st.area||same, Q=st.area&&!same?[...P,P[0]]:P, seg=[]; let L=0,A=0;
  for(let i=0;i<Q.length-1;i++){const l=Math.hypot(Q[i+1].x-Q[i].x,Q[i+1].y-Q[i].y);seg.push(l);L+=l;A+=Q[i].x*Q[i+1].y-Q[i+1].x*Q[i].y}
  if(!L)return"";
  let o="";
  labs.forEach(lb=>{
    if(lb.side==="mid"){const R2=(st.area||same)?Q:[...Q,Q[0]];let cx=0,cy=0,a2=0;for(let i=0;i<R2.length-1;i++){const f=R2[i].x*R2[i+1].y-R2[i+1].x*R2[i].y;a2+=f;cx+=(R2[i].x+R2[i+1].x)*f;cy+=(R2[i].y+R2[i+1].y)*f}
      const ok=Math.abs(a2)>1e-6,mx=ok?cx/(3*a2):R2.reduce((t,p)=>t+p.x,0)/R2.length,my=ok?cy/(3*a2):R2.reduce((t,p)=>t+p.y,0)/R2.length,tm=TP(lb.tpl||"water");
      o+=`<g${lb.rot?` transform="rotate(${lb.rot} ${mx} ${my})"`:""}>${mlines(mx,my,brk(lb.text),tm.size*1.2,`text-anchor="middle" dominant-baseline="middle" ${ts(tm)} paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round"`)}</g>`;return}
    const tp=TP(lb.tpl||"water"), sd=lb.side||"on", sg=sd==="on"?0:(sd==="in"?1:-1)*(cl&&A<0?-1:1), off=sg*(st.w/2+tp.size*.7+2), ds=[], p0=(lb.pos==null?50:lb.pos)/100*L;
    if(lb.gap>0){const step=lb.gap*G;for(let d=p0%step;d<=L&&ds.length<300;d+=step)ds.push(d)}else ds.push(p0);
    ds.forEach(d0=>{
      let d=d0,i=0; while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++}
      if(!seg[i])return;
      const p=Q[i],q=Q[i+1],u={x:(q.x-p.x)/seg[i],y:(q.y-p.y)/seg[i]}, x=p.x+u.x*d-u.y*off, y=p.y+u.y*d+u.x*off;
      let a=Math.atan2(u.y,u.x)*180/Math.PI; if(a>90)a-=180; if(a<=-90)a+=180;
      o+=`<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${a} ${x} ${y})" ${ts(tp)} paint-order="stroke" stroke="#fff" stroke-width="3" stroke-linejoin="round">${esc(lb.text)}</text>`;
    });
  });
  return o;
}
function selSvg(){
  let o=""; const m=msel, ring=(x,y)=>`<circle cx="${x*G}" cy="${y*G}" r="18" fill="#0f6cbd" fill-opacity=".12" stroke="#0f6cbd" stroke-dasharray="4 3" pointer-events="none"/>`;
  if(m){
    m.s.forEach(i=>{const p=posOf(i);if(p&&p.x!=null)o+=ring(p.x,p.y)});
    m.t.forEach(i=>{const t=(S.texts||[]).find(x=>x.id===i);if(t)o+=ring(t.x,t.y)});
    m.a.forEach(i=>{const a=(S.anns||[]).find(x=>x.id===i);if(a)o+=ring(a.x,a.y)+ring(a.tx,a.ty)});
    m.o.forEach(i=>{const b=obj(i);if(b)o+=`<polyline points="${b.pts.map(p=>p.x*G+","+p.y*G).join(" ")}" fill="none" stroke="#0f6cbd" stroke-opacity=".35" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" pointer-events="none"/>`});
  }
  if(rb) o+=`<rect x="${Math.min(rb.x0,rb.x1)}" y="${Math.min(rb.y0,rb.y1)}" width="${Math.abs(rb.x1-rb.x0)}" height="${Math.abs(rb.y1-rb.y0)}" fill="#0f6cbd" fill-opacity=".12" stroke="#0f6cbd" stroke-dasharray="4 3" pointer-events="none"/>`;
  return o;
}
function pageSync(f){ // festes Seitenformat: Seitenverhältnis des Rasters
  const pg=S.page; if(!pg||pg.fmt==="free") return;
  const r=pg.orient==="port"?297/210:210/297;
  if(f==="rows") S.cols=Math.min(300,Math.max(5,Math.round(S.rows/r))); else S.rows=Math.min(300,Math.max(5,Math.round(CW()*r)));
  const c=document.querySelector('[data-f="cols"]'), w=document.querySelector('[data-f="rows"]'); if(c)c.value=S.cols; if(w)w.value=S.rows;
}
const emptySel=()=>({s:[],o:[],t:[],a:[]});
const pageCss=()=>S.page&&S.page.fmt!=="free"?";size:"+S.page.fmt+" "+(S.page.orient==="port"?"portrait":"landscape"):"";

export const setS=v=>{S=v};export const getS=()=>S;
export const setUi=o=>{if("sel" in o)sel=o.sel;if("zoom" in o)zoom=o.zoom;if("selX" in o)selX=o.selX;if("msel" in o)msel=o.msel;if("rb" in o)rb=o.rb;};
export{svgMarkup,demo,empty,defDesign,stop as stopOf,line as lineOf,posOf,PAL,DIRS,G,ink,CW,CH,pageSync,SP,esc,id as newId};

const s45c=(o,c,j)=>{const p=o.s45&&o.pts[j==null?o.pts.length-1:j-1];if(!p)return c;const dx=c.x-p.x,dy=c.y-p.y,ax=Math.abs(dx),ay=Math.abs(dy);if(ay<=ax*.4142)return{x:c.x,y:p.y};if(ax<=ay*.4142)return{x:p.x,y:c.y};const m=Math.round((ax+ay)/2);return{x:p.x+Math.sign(dx)*m,y:p.y+Math.sign(dy)*m}};
export{s45c,catOf,OSt,obj};export const getLB=()=>LB;

export{TN,LT,TR,TP,astKeyOf};

export{labelsOf};

const brk=s=>{const L=String(s).split("\n").map(x=>x.replace(/\s+$/,""));return L.map((a,i)=>i<L.length-1&&/[A-Za-zÀ-ÿ0-9]$/.test(a)&&/^[A-Za-zÀ-ÿ0-9]/.test(L[i+1])?a+"-":a)};
const mlines=(x,y,L,lh,at,first="")=>L.map((t,i)=>`<text x="${x}" y="${y+(i-(L.length-1)/2)*lh}" ${at}>${esc(t)}${i===0?first:""}</text>`).join("");
function objOrder(){const bk=b=>(b.back||(S.areasBack&&(OSt().find(x=>x.id===b.style)||{}).area))?0:1;return [...(S.objs||[])].sort((p,q)=>bk(p)-bk(q))}
function imgSvg(ui,front){return (S.imgs||[]).filter(i=>i.src&&!!i.front===!!front).map(i=>`<image href="${i.src}" xlink:href="${i.src}" x="${i.x*G}" y="${i.y*G}" width="${i.w*G}" height="${i.h*G}" preserveAspectRatio="none" opacity="${(i.op==null?100:i.op)/100}"/>`).join("")}
function imgHandles(ui){if(!ui||!selX||selX.t!=="i")return"";const i=(S.imgs||[]).find(q=>q.id===selX.id);if(!i)return"";
  return `<rect x="${i.x*G}" y="${i.y*G}" width="${i.w*G}" height="${i.h*G}" fill="none" stroke="#0f6cbd" stroke-dasharray="6 4" stroke-width="2" pointer-events="none"/><circle data-h="i:${i.id}:0" cx="${i.x*G}" cy="${i.y*G}" r="7" fill="#0f6cbd" style="cursor:move"/><circle data-h="i:${i.id}:1" cx="${(i.x+i.w)*G}" cy="${(i.y+i.h)*G}" r="7" fill="#fff" stroke="#0f6cbd" stroke-width="2.5" style="cursor:nwse-resize"/>`}
const TNs=()=>({...TN,...(S.design.tplNames||{})});
export{TNs};
