import React from "react";
import {Card,Button,Text} from "@fluentui/react-components";
import {useStore} from "./store.js";
import {getLB,astKeyOf,posName,secLines} from "./core/engine.js";
import {t} from "./i18n.js";
import {IB} from "./icons.jsx";
import {ChevronLeft16Regular as L16,ChevronRight16Regular as R16,ChevronUp16Regular as U16,ChevronDown16Regular as D16,Add16Regular as Plus,Subtract16Regular as Minus,Dismiss16Regular as X16} from "@fluentui/react-icons";
export function Pop(){
  const {pop,S,edit}=useStore(); if(!pop)return null;
  const LB=getLB(),[k,astRaw]=pop.k.split("~"),h=LB.hits[k],L=LB.lanes[k]||[],nm=i=>{const [id,k]=i.split("#"),s=S.stops.find(x=>x.id===id);return s&&posName(s,+k||0)},close=()=>useStore.setState({pop:null});
  const mv=(i,d)=>{const ids=L.map(l=>l.id),a=ids.indexOf(i),b=a+d;if(b<0||b>=ids.length)return;[ids[a],ids[b]]=[ids[b],ids[a]];edit(D=>{(D.order=D.order||{})[k]=ids})};
  const [a,b]=k.split("|");
  /* Abzweigung: mindestens ein Ende der Verbindung hat drei oder mehr Verbindungen */
  const deg={};Object.keys(LB.hits).forEach(q=>q.split("|").forEach(n=>{deg[n]=(deg[n]||0)+1}));
  /* Ast: zusammenhängende Strecke mit gleichbleibender Linienmenge (unabhängig von dazwischenliegenden Halten); Badges gehören zum Ast */
  const astId=astRaw&&LB.asts&&LB.asts[astRaw]?astRaw:null, bk=astId?Object.keys(S.ebadge||{}).filter(q=>astKeyOf(LB,q)===astId):[], bon=bk.length>0,
    astL=astId?LB.use[LB.asts[astId].steps[0].k].map(e=>e.l):[], astLines=astL.map(l=>l.name).join(", "), hide=bon?((S.ebadge[bk[0]]||{}).hide||[]):[], nG=bon?Math.max(1,(S.ebadge[bk[0]]||{}).n||1):1, gC=bon?Math.max(0,(S.ebadge[bk[0]]||{}).gap||0):0;
  const sb=(S.sbadge||{})[k], sL=secLines(LB,k), sHide=(sb&&sb.hide)||[];
  const branch=(deg[a]||0)>=3||(deg[b]||0)>=3, straightOn=!!(S.str||{})[k];
  return <Card className="pop" style={{position:"fixed",left:Math.max(0,Math.min(pop.x,innerWidth-300)),top:Math.max(0,Math.min(pop.y,innerHeight*.2)),width:280,maxHeight:"80vh",overflowY:"auto",zIndex:10}}>
    <style>{".pop>*{flex-shrink:0}"}</style><Text weight="semibold">{nm(a)} – {nm(b)}</Text>
    {h&&h.diag&&<div style={{display:"flex",gap:4,flexWrap:"wrap"}}><Button size="small" onClick={()=>edit(D=>{D.mode=D.mode||{};if(D.mode[k])delete D.mode[k];else D.mode[k]="rect";if(D.flip)delete D.flip[k];if(D.kink)delete D.kink[k]})}>{h.rect?t("Verlauf: rechtwinklig"):t("Verlauf: schräg")}</Button>
      {h.rect&&h.flipOk&&<Button size="small" onClick={()=>edit(D=>{D.flip=D.flip||{};if(D.flip[k])delete D.flip[k];else D.flip[k]=1})}>{t("Knick umlegen")}</Button>}</div>}
    {h&&h.kn>0&&<div style={{display:"flex",gap:4,flexWrap:"wrap",alignItems:"center"}}><Text size={200} style={{width:"100%"}}>{t("Schräge verschieben (Richtung {a} / {b})",{a:nm(a),b:nm(b)})}</Text>
      <IB icon={L16} tip={t("Schräge Richtung {a}",{a:nm(a)})} disabled={h.kn1<=0} onClick={()=>edit(D=>{(D.kink=D.kink||{})[k]=h.kn1-1})}/>
      <IB icon={R16} tip={t("Schräge Richtung {a}",{a:nm(b)})} disabled={h.kn1>=h.kn} onClick={()=>edit(D=>{(D.kink=D.kink||{})[k]=h.kn1+1})}/>
      <Button size="small" disabled={(S.kink||{})[k]==null&&!(S.flip||{})[k]} onClick={()=>edit(D=>{if(D.kink)delete D.kink[k];if(D.flip)delete D.flip[k]})}>{t("Automatisch")}</Button></div>}
    {branch&&S.lanes==="straight"&&<div style={{display:"flex",flexDirection:"column",gap:2}}>
      <Button size="small" appearance={straightOn?"primary":"secondary"} onClick={()=>edit(D=>{D.str=D.str||{};if(D.str[k])delete D.str[k];else D.str[k]=1})}>{straightOn?t("Gerade weiterführen: an"):t("Gerade weiterführen: aus")}</Button>
      <Text size={200}>{t("Abzweigung: Die Linien dieses Astes laufen ab hier ohne Knick geradeaus weiter, auch wenn das Bündel dadurch nicht mehr mittig liegt. Bei mehreren Ästen kann jeder einzeln markiert werden.")}</Text></div>}
    {sL.length>0&&<div style={{display:"flex",flexDirection:"column",gap:2}}>
      <Button size="small" appearance={sb?"primary":"secondary"} onClick={()=>edit(D=>{D.sbadge=D.sbadge||{};if(D.sbadge[k])delete D.sbadge[k];else D.sbadge[k]={o:0}})}>{sb?t("Badges dieses Abschnitts entfernen"):t("Badges auf diesen Abschnitt setzen")}</Button>
      {sb&&<div style={{display:"flex",gap:4,flexWrap:"wrap",alignItems:"center"}}>
        <IB icon={L16} tip={t("Nach links verschieben")} onClick={()=>edit(D=>{D.sbadge[k].o=(D.sbadge[k].o||0)-1})}/><IB icon={R16} tip={t("Nach rechts verschieben")} onClick={()=>edit(D=>{D.sbadge[k].o=(D.sbadge[k].o||0)+1})}/>
        {sL.length>1&&sL.map(l=>{const off=sHide.includes(l.id);return <span key={l.id} style={{display:"inline-flex",alignItems:"center",gap:2,opacity:off?.5:1}}><span style={{background:l.color,color:"#fff",borderRadius:l.shape==="rect"?3:99,padding:"1px 10px",textDecoration:off?"line-through":"none"}}>{l.name}</span><IB icon={off?Plus:X16} appearance="subtle" tip={off?t("Badge wieder anzeigen"):t("Badge entfernen")} onClick={()=>edit(D=>{const e=D.sbadge[k],h=e.hide||[];e.hide=off?h.filter(i=>i!==l.id):[...h,l.id]})}/></span>})}</div>}</div>}
    {astId&&<div style={{display:"flex",flexDirection:"column",gap:2}}>
      <Text size={200}>{t("Ast mit: {lines}",{lines:astLines})}</Text>
      <Button size="small" onClick={()=>edit(D=>{D.ebadge=D.ebadge||{};if(bon)bk.forEach(q=>delete D.ebadge[q]);else D.ebadge[astId]={o:0}})}>{bon?t("Badges des ganzen Astes entfernen"):t("Badges auf den ganzen Ast setzen")}</Button></div>}
    {bon&&<div><IB icon={L16} tip={t("Nach links verschieben")} onClick={()=>edit(D=>{D.ebadge[bk[0]].o=(D.ebadge[bk[0]].o||0)-1})}/><IB icon={R16} tip={t("Nach rechts verschieben")} onClick={()=>edit(D=>{D.ebadge[bk[0]].o=(D.ebadge[bk[0]].o||0)+1})}/></div>}
    {bon&&<div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}><Text size={200}>{t("Badge-Gruppen auf diesem Ast:")}</Text>
      <IB icon={Minus} tip={t("Verringern")} disabled={nG<=1} onClick={()=>edit(D=>{const e=D.ebadge[bk[0]];e.n=Math.max(1,nG-1);if(e.n===1)delete e.n})}/><span>{nG}</span>
      <IB icon={Plus} tip={t("Erhöhen")} disabled={nG>=8} onClick={()=>edit(D=>{D.ebadge[bk[0]].n=Math.min(8,nG+1)})}/>
      {nG===1&&<Text size={200} style={{opacity:.7,width:"100%"}}>{t("Bei langen Ästen mit vielen Halten: mehrere Gruppen werden gleichmäßig verteilt.")}</Text>}</div>}
    {bon&&nG>1&&<div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}><Text size={200}>{t("Abstand der Gruppen:")}</Text>
      <IB icon={Minus} tip={t("Verringern")} disabled={gC<1} onClick={()=>edit(D=>{const e=D.ebadge[bk[0]];if(gC<=1)delete e.gap;else e.gap=gC-1})}/><span>{gC?t("{n} Kästchen",{n:gC}):t("automatisch")}</span>
      <IB icon={Plus} tip={t("Erhöhen")} disabled={gC>=60} onClick={()=>edit(D=>{D.ebadge[bk[0]].gap=gC?gC+1:6})}/>
      <Button size="small" disabled={!gC} onClick={()=>edit(D=>{delete D.ebadge[bk[0]].gap})}>{t("Automatisch")}</Button></div>}
    {bon&&astL.length>1&&<><Text size={200}>{t("Einzelne Badges entfernen oder wieder anzeigen")}</Text>
      <div style={{display:"flex",flexWrap:"wrap",gap:4}}>{astL.map(l=>{const off=hide.includes(l.id);return <span key={l.id} style={{display:"inline-flex",alignItems:"center",gap:2,opacity:off?.5:1}}><span style={{background:l.color,color:"#fff",borderRadius:l.shape==="rect"?3:99,padding:"1px 10px",textDecoration:off?"line-through":"none"}}>{l.name}</span><IB icon={off?Plus:X16} appearance="subtle" tip={off?t("Badge wieder anzeigen"):t("Badge entfernen")} onClick={()=>edit(D=>{const e=D.ebadge[bk[0]],hh=e.hide=e.hide||[],i=hh.indexOf(l.id);if(i>=0)hh.splice(i,1);else hh.push(l.id);if(!hh.length)delete e.hide})}/></span>})}</div></>}
    {L.length>1&&<><Text size={200}>{t("Reihenfolge (Richtung {a} → {b})",{a:nm(a),b:nm(b)})}</Text>{L.map((l,i)=><div key={l.id} style={{display:"flex",gap:4,alignItems:"center"}}><span style={{background:l.color,color:"#fff",borderRadius:l.shape==="rect"?3:99,padding:"1px 10px",minWidth:40,textAlign:"center"}}>{l.name}</span><IB icon={U16} tip={t("Nach oben")} disabled={!i} onClick={()=>mv(l.id,-1)}/><IB icon={D16} tip={t("Nach unten")} disabled={i===L.length-1} onClick={()=>mv(l.id,1)}/></div>)}
      <Button size="small" onClick={()=>edit(D=>{if(D.order)delete D.order[k]})}>{t("Automatisch")}</Button></>}
    {L.length>1&&<><Text size={200}>{t("Kopplung (Züge fahren zusammen)")}</Text>{L.slice(1).map((l,i)=>{const q=k+"#"+i,z=(S.zig||{})[q],adj=(f,dv)=>edit(D=>{D.zig[q][f]=Math.max(f==="len"?.5:-99,(D.zig[q][f]||0)+dv)});return <div key={q} style={{display:"flex",gap:2,alignItems:"center",flexWrap:"wrap"}}><span style={{fontSize:12}}>{L[i].name}+{l.name}</span><Button size="small" onClick={()=>edit(D=>{D.zig=D.zig||{};if(D.zig[q])delete D.zig[q];else D.zig[q]={len:2,o:0}})}>{z?t("entfernen"):t("markieren")}</Button>{z&&<><IB icon={Minus} tip={t("Verringern")} onClick={()=>adj("len",-.5)}/><IB icon={Plus} tip={t("Erhöhen")} onClick={()=>adj("len",.5)}/><IB icon={L16} tip={t("Nach links verschieben")} onClick={()=>adj("o",-1)}/><IB icon={R16} tip={t("Nach rechts verschieben")} onClick={()=>adj("o",1)}/></>}</div>})}</>}
    <Button onClick={close}>{t("Schließen")}</Button></Card>;
}