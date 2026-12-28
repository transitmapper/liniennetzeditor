import React,{useState} from "react";
import {Button,TabList,Tab,Label,Slider} from "@fluentui/react-components";
import {useStore} from "./store.js";
import {Shell,R,Tx,Sl,Ck,Co,Ta} from "./ui.jsx";
import {setS,SP,TP,TN,LT,TR,OSt,defDesign,newId,pageSync,DIRS,getLB,TNs,sidOf,remapLoc,strokes} from "./core/engine.js";
import {t,tr,locale} from "./i18n.js";
function BadgeEditor({id}){
  const {S,edit}=useStore(),s=S.stops.find(x=>x.id===id),ends=((getLB().ends||{})[id]||[]).map(l=>l.id),ids=[...ends,...(s.badges||[]).filter(i=>!ends.includes(i))],ln=i=>S.lines.find(l=>l.id===i);
  const bo=i=>edit(D=>{const L=D.lines.find(x=>x.id===i),m=L.bo=L.bo||{};if(m[id])delete m[id];else m[id]=1});
  return <><Label size="small">{t("Linienbadges an dieser Haltestelle (an Endhaltestellen automatisch)")}</Label>
    {ids.map(i=>{const l=ln(i);return l?<R key={i}><span style={{background:l.color,color:"#fff",borderRadius:l.shape==="rect"?3:99,padding:"2px 12px"}}>{l.name}</span><Ck v={(l.bo||{})[id]} on={()=>bo(i)} t={t("umrandet (Linienfarbe, weiß gefüllt)")}/>{!ends.includes(i)&&!!(s.bpos||{})[i]&&<Button size="small" onClick={()=>edit(D=>{delete D.stops.find(x=>x.id===id).bpos[i]})}>{t("Position automatisch")}</Button>}{!ends.includes(i)&&<Button size="small" onClick={()=>edit(D=>{const q=D.stops.find(x=>x.id===id);q.badges=(q.badges||[]).filter(z=>z!==i);if(q.bpos)delete q.bpos[i]})}>{t("Entfernen")}</Button>}</R>:null})}
    {!!(s.alt||[]).length&&!!(s.badges||[]).length&&<div style={{fontSize:12,opacity:.7}}>{t("Hinzugefügte Badges lassen sich im Plan mit der Maus verschieben.")}</div>}
    <Sl l={t("Linienbadge hinzufügen")} v="" on={v=>v&&edit(D=>{const q=D.stops.find(x=>x.id===id);q.badges=[...(q.badges||[]),v]})} o={[["",t("wählen…")],...S.lines.filter(l=>!ids.includes(l.id)).map(l=>[l.id,l.name])]}/></>;
}
/* Layout-Bausteine für die Plan-Einstellungen: Abschnitt mit Überschrift und CSS-Grid */
const Sec=({t,hint,children})=><section style={{margin:"0 0 20px"}}>
  <div style={{fontWeight:600,fontSize:14,paddingBottom:4,marginBottom:hint?4:10,borderBottom:"1px solid var(--colorNeutralStroke2)"}}>{t}</div>
  {hint&&<div style={{fontSize:12,opacity:.7,marginBottom:10}}>{hint}</div>}
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(170px,1fr))",gap:"10px 14px",alignItems:"end"}}>{children}</div></section>;
const Full=({children})=><div style={{gridColumn:"1 / -1"}}>{children}</div>;
const Cb=({children})=><div style={{paddingBottom:6}}>{children}</div>;
export function PlanDialog(){
  const {S,dlg,edit}=useStore(),pg=S.page||{},u=(f,v)=>edit(D=>{D[f]=v},false),e=(fn,p)=>edit(fn,p);
  if(dlg!=="plan")return <Shell open={false}/>;
  const pa=(f,v)=>edit(D=>{D.page={fmt:(D.page||{}).fmt||"free",orient:(D.page||{}).orient||"land"};D.page[f]=v;setS(D);pageSync("cols")});
  return <Shell open title={t("Plan-Einstellungen")}>
    <Sec t={t("Texte")} hint={t("Die Plansprache bestimmt Legendentexte und Standardnamen neuer Elemente. Bereits vorhandene Texte bleiben unverändert.")}>
      <Tx l={t("Titel")} v={S.title.text} on={v=>e(D=>{D.title.text=v},false)}/>
      <Tx l={t("Untertitel")} v={S.title.sub} on={v=>e(D=>{D.title.sub=v},false)}/>
      <Tx l={t("Fußzeile / Quelle")} v={S.foot||""} on={v=>u("foot",v)}/>
      <Sl l={t("Plansprache")} v={S.lang||"de"} on={v=>e(D=>{D.lang=v})} o={[["de","Deutsch"],["en","English"]]}/>
    </Sec>
    <Sec t={t("Seite und Raster")} hint={t("Bei A4/A3 ergeben sich die Zeilen aus den Spalten.")}>
      <Sl l={t("Seitenformat")} v={pg.fmt||"free"} on={v=>pa("fmt",v)} o={[["free",t("Frei")],["A4","A4"],["A3","A3"]]}/>
      <Sl l={t("Ausrichtung")} v={pg.orient||"land"} on={v=>pa("orient",v)} o={[["land",t("Querformat")],["port",t("Hochformat")]]}/>
      <Tx l={t("Spalten")} t="number" v={S.cols||56} on={v=>e(D=>{D.cols=Math.max(5,v);setS(D);pageSync("cols")},false)}/>
      <Tx l={t("Zeilen")} t="number" v={S.rows||36} on={v=>u("rows",Math.max(5,v))}/>
      <Sl l={t("PNG-Auflösung")} v={String(+S.pngk||2)} on={v=>u("pngk",+v)} o={[["1","1×"],["2","2×"],["4","4×"]]}/>
      <Cb><Ck v={S.frame} on={v=>u("frame",v)} t={t("Rahmen um den Plan")}/></Cb>
    </Sec>
    <Sec t={t("Titel auf dem Plan")} hint={t("Position in Rasterkästchen.")}>
      <Cb><Ck v={S.title.on} on={v=>e(D=>{D.title.on=v})} t={t("Titel anzeigen")}/></Cb>
      <Tx l={t("Spalte")} t="number" v={S.title.x} on={v=>e(D=>{D.title.x=v},false)}/>
      <Tx l={t("Zeile")} t="number" v={S.title.y} on={v=>e(D=>{D.title.y=v},false)}/>
    </Sec>
    <Sec t={t("Legende und Linienübersicht")} hint={t("Position in Rasterkästchen.")}>
      <Cb><Ck v={S.legend.on} on={v=>e(D=>{D.legend.on=v})} t={t("Legende anzeigen")}/></Cb>
      <Tx l={t("Spalte")} t="number" v={S.legend.x} on={v=>e(D=>{D.legend.x=v},false)}/>
      <Tx l={t("Zeile")} t="number" v={S.legend.y} on={v=>e(D=>{D.legend.y=v},false)}/>
      <Cb><Ck v={S.legend.ov!==0} on={v=>e(D=>{D.legend.ov=v})} t={t("Linienübersicht anzeigen")}/></Cb>
      <Cb><Ck v={S.legend.en} on={v=>e(D=>{D.legend.en=v})} t={t("Zweisprachige Überschriften")}/></Cb>
      <Full><Ck v={S.legend.sep} on={v=>e(D=>{D.legend.sep=v})} t={t("Linienübersicht unabhängig von der Legende platzieren")}/></Full>
      {!!S.legend.sep&&<>
        <Tx l={t("Übersicht: Spalte")} t="number" v={S.legend.lx==null?S.legend.x:S.legend.lx} on={v=>e(D=>{D.legend.lx=v},false)}/>
        <Tx l={t("Übersicht: Zeile")} t="number" v={S.legend.ly==null?12:S.legend.ly} on={v=>e(D=>{D.legend.ly=v},false)}/></>}
    </Sec>
    <Sec t={t("Linien und Linienbündel")}>
      <Sl l={t("Linienbündel")} v={S.lanes||"center"} on={v=>e(D=>{D.lanes=v})} o={[["center",t("zentriert (wie bisher)")],["straight",t("geradlinig bevorzugen")]]}/>
      {S.lanes==="straight"&&<Sl l={t("Max. Abweichung von der Rasterlinie")} v={String(S.laneMax==null?1.5:S.laneMax)} on={v=>e(D=>{D.laneMax=+v})} o={[["0.5",t("0,5 Spuren")],["1",t("1 Spur")],["1.5",t("1,5 Spuren")],["2",t("2 Spuren")],["3",t("3 Spuren")],["99",t("unbegrenzt")]]}/>}
      <Full><Ck v={S.lineOutline} on={v=>u("lineOutline",v)} t={t("Überlagerte Linien mit weißem Rahmen abgrenzen (die oben liegende Linie trennt sich sichtbar von der unteren; Ebene je Linie unter „Linien bearbeiten“)")}/></Full>
      <Full><Ck v={S.sortImp} on={v=>u("sortImp",v)} t={t("Linien in Legende und Übersicht nach Wichtigkeit sortieren")}/></Full>
    </Sec>
    <Sec t={t("Haltestellenbeschriftung und Linienbadges")}>
      <Full><Label size="small">{t("Hinterlegung der Haltestellennamen (weiß, Deckkraft): {n} %",{n:S.nameBg||0})}</Label>
        <Slider min={0} max={100} step={10} value={S.nameBg||0} onChange={(_,d)=>u("nameBg",d.value)} style={{width:"100%"}}/>
        <div style={{fontSize:12,opacity:.7}}>{t("Stärke für den ganzen Plan; 0 % = keine Hinterlegung. Ob ein Name hinterlegt wird, lässt sich je Haltestelle festlegen.")}</div></Full>
      <Full><Ck v={S.nameBgAll!==0} on={v=>u("nameBgAll",v)} t={t("Standardmäßig alle Haltestellennamen hinterlegen (je Haltestelle änderbar)")}/></Full>
      <Tx l={t("Badges pro Zeile (Endstationen)")} t="number" v={S.bpr||6} on={v=>u("bpr",Math.max(1,Math.min(20,v)))}/>
      <Full><Ck v={S.bUnder} on={v=>u("bUnder",v)} t={t("Linienbadges unter dem Haltestellennamen (global, alle Ausrichtungen)")}/></Full>
      <Full><Ck v={S.bCenter} on={v=>u("bCenter",v)} t={t("Name und Badges zur Haltestelle zentrieren (links/rechts)")}/></Full>
    </Sec>
    <Sec t={t("Zeichenobjekte")}>
      <Full><Ck v={S.areasBack} on={v=>u("areasBack",v)} t={t("Alle Flächen in den Hintergrund (hinter alle anderen Zeichenobjekte)")}/></Full>
    </Sec></Shell>;
}
const caOpts=()=>[["",t("Mitte (Standard)")],["W",t("Kurze Seite links")],["E",t("Kurze Seite rechts")],["N",t("Kurze Seite oben")],["S",t("Kurze Seite unten")]];
export function StopDialog(){
  const {S,sel,dlg,edit}=useStore(),set=useStore.setState,[nn,setNn]=useState("");
  const id=sel&&sel.split("#")[0],s=S.stops.find(x=>x.id===id),srt=[...S.stops].sort((a,b)=>a.name.localeCompare(b.name,locale())),up=(f,v)=>edit(D=>{D.stops.find(x=>x.id===id)[f]=v},false);
  const add=wp=>{const o={id:newId(),name:nn.trim()||(wp?tr("Wegpunkt",S.lang):tr("Neue Haltestelle",S.lang)),x:null,y:null,label:"E",...(wp?{wp:1}:{})};edit(D=>D.stops.push(o));set({sel:o.id});setNn("")};
  return <Shell side open={dlg==="stop"} title={t("Haltestellen und Wegpunkte")}>
    <R><Tx l={t("Neuer Name")} v={nn} on={setNn}/><Button onClick={()=>add()}>{t("Haltestelle")}</Button><Button onClick={()=>add(1)}>{t("Wegpunkt")}</Button></R>
    <Sl l={t("Haltestelle wählen (danach auf den Plan klicken zum Setzen)")} v={id||""} on={v=>set({sel:v||null})} o={[["","–"],...srt.map(x=>[x.id,(x.wp?t("Wegpunkt")+": ":"")+x.name+(x.x==null?" "+t("(nicht gesetzt)"):"")])]}/>
    {s&&<><R><Ta l={t("Name (Enter = Zeilenumbruch, mitten im Wort mit automatischem Bindestrich)")} v={s.name} on={v=>up("name",v)}/></R>
      {!s.wp&&<><R><Sl l={t("Beschriftung")} v={s.label||"E"} on={v=>up("label",v)} o={Object.keys(DIRS).map(k=>[k,k])}/><Tx l={t("Textabstand (Linien)")} t="number" w={90} v={s.ld||0} on={v=>up("ld",v)}/><Ck v={s.bold} on={v=>up("bold",v)} t={t("Fett")}/><Sl l={t("Linienbadges")} v={s.bu==null?"":String(s.bu)} on={v=>up("bu",v===""?undefined:+v)} o={[["",t("wie global")],["1",t("unter dem Namen")],["0",t("über dem Namen")]]}/><Sl l={t("Namenshinterlegung")} v={s.nb==null?"":String(s.nb)} on={v=>up("nb",v===""?undefined:+v)} o={[["",t("wie Plan-Standard")],["1",t("an")],["0",t("aus")]]}/></R>
        <R><Tx l={t("Anmerkung (Fußnote)")} v={s.fn||""} on={v=>up("fn",v)}/></R>
        <BadgeEditor id={id}/>
        <R><Button onClick={()=>{edit(D=>{const q=D.stops.find(x=>x.id===id);(q.alt=q.alt||[]).push({x:null,y:null});set({sel:id+"#"+q.alt.length})})}}>{t("Standort aufsplitten")}</Button></R>
        {!!(s.alt||[]).length&&<R><Sl l={t("Verbindung ansetzen (Standort {n})",{n:1})} v={s.ca||""} on={v=>up("ca",v||undefined)} o={caOpts()}/></R>}
        {(s.alt||[]).map((a,k)=>{const ua=(f,v)=>edit(D=>{const q=D.stops.find(x=>x.id===id).alt[k];if(v===""||v===undefined)delete q[f];else q[f]=v},false);return <R key={k}><span>{t("Standort {n}",{n:k+2})}{a.x==null?" "+t("(nicht gesetzt)"):""}</span><Button onClick={()=>set({sel:id+"#"+(k+1)})}>{t("Setzen")}</Button><Button onClick={()=>{edit(D=>{const q=D.stops.find(x=>x.id===id);q.alt.splice(k,1);D.lines.forEach(l=>remapLoc(l,id,n=>n===k+1?0:n>k+1?n-1:n))});set({sel:id})}}>{t("Löschen")}</Button><Sl l={t("Verbindung ansetzen (Standort {n})",{n:k+2})} v={a.ca||""} on={v=>ua("ca",v)} o={caOpts()}/><Ta l={t("Eigener Name (leer = wie Haltestelle)")} v={a.name||""} on={v=>ua("name",v)}/>{!!a.name&&<><Sl l={t("Beschriftung")} v={a.label||s.label||"E"} on={v=>ua("label",v)} o={Object.keys(DIRS).map(q=>[q,q])}/><Tx l={t("Textabstand (Linien)")} t="number" w={90} v={a.ld??s.ld??0} on={v=>ua("ld",v)}/></>}</R>})}</>}
      <R><Button onClick={()=>{edit(D=>{D.stops=D.stops.filter(x=>x.id!==id);D.lines.forEach(l=>{l.sections=l.sections.map(c=>c.filter(i=>sidOf(i)!==id))})});set({sel:null})}}>{t("Haltestelle löschen")}</Button></R></>}</Shell>;
}
export function DesignDialog(){
  const {S,dlg,dtab,edit}=useStore(),set=useStore.setState;
  if(dlg!=="design")return <Shell open={false}/>;
  setS(S);const sp=SP(),D0=S.design,os=D0.ostyles||defDesign(S.lang).ostyles;
  const sf=(f,v)=>edit(X=>{(X.design.stop=X.design.stop||{})[f]=v},false),ct=(i,f,v,p)=>edit(X=>{X.design.cats.find(c=>c.id===i)[f]=v},p),
   tp=(k,f,v)=>edit(X=>{(X.design.tpl[k]=X.design.tpl[k]||{...TP(k)})[f]=v},false),oss=(i,f,v,p)=>edit(X=>{OSt().find(o=>o.id===i)[f]=v},p),lt=(k,v)=>edit(X=>{(X.design.legtxt=X.design.legtxt||{})[k]=v},false),trn=(k,v)=>edit(X=>{(X.design.tr=X.design.tr||{})[k]=v},false);
  const AN={w:2,head:12,gap:10,color:"",...(D0.ann||{})},sa=(f,v)=>edit(X=>{(X.design.ann=X.design.ann||{})[f]=v},false);
  const newTpl=()=>{const nm=prompt(t("Name der neuen Textvorlage (z. B. Landesname groß):"));if(!nm)return;const k="c_"+newId();edit(X=>{X.design.tpl[k]={...TP("text")};(X.design.tplNames=X.design.tplNames||{})[k]=nm})};
  const dash=[["",t("durchgezogen")],["dash",t("gestrichelt")],["dot",t("gepunktet")]];
  const body={
   sym:<><R><Sl l={t("Größe")} v={sp.size} on={v=>sf("size",v)} o={[["s",t("Klein")],["m",t("Mittel")],["l",t("Groß")]]}/><Tx l={t("Kontur")} t="number" w={70} v={sp.bw} on={v=>sf("bw",v)}/><Co l={t("Konturfarbe")} v={sp.color} on={v=>sf("color",v)}/><Co l={t("Füllung")} v={sp.fill} on={v=>sf("fill",v)}/></R>
     <R><Tx l={t("Verbindung aufgesplittet")} t="number" w={90} v={sp.cw} on={v=>sf("cw",v)}/><Co l={t("Farbe")} v={sp.cc} on={v=>sf("cc",v)}/><Co l={t("Umrandung zeitweise")} v={sp.tc} on={v=>sf("tc",v)}/></R></>,
   cats:<>{D0.cats.map(c=><R key={c.id}><Tx l={t("Name")} v={c.name} on={v=>ct(c.id,"name",v,false)}/><Tx l={t("Stärke")} t="number" w={70} v={c.w} on={v=>ct(c.id,"w",Math.max(1,v),false)}/><Sl l={t("Strichart")} v={c.dash} on={v=>ct(c.id,"dash",v)} o={dash}/><Sl l={t("Linienaufbau")} v={c.style||""} on={v=>ct(c.id,"style",v||undefined)} o={[["",t("Voll")],["hollow",t("Hohl")],["edged",t("Konturiert")],["center",t("Mittellinie")],["two",t("Zweifarbig")],["pale",t("Blass")]]}/>{c.style==="two"&&<Co l={t("Zweite Farbe")} v={c.c2||"#ffffff"} on={v=>ct(c.id,"c2",v,false)}/>}<svg width="60" height={c.w+4} dangerouslySetInnerHTML={{__html:strokes(`M${c.w/2+1} ${c.w/2+2}H${59-c.w/2}`,{...c,color:"#1d6fb8"},c.dash==="dash"?"14 9":c.dash==="dot"?"1 10":"").join("")}}/><Button disabled={D0.cats.length<2} onClick={()=>edit(X=>{X.design.cats=X.design.cats.filter(q=>q.id!==c.id)})}>{t("Löschen")}</Button></R>)}<Button onClick={()=>edit(X=>{X.design.cats.push({id:newId(),name:tr("Neue Kategorie",X.lang),w:6,dash:""})})}>{t("Kategorie hinzufügen")}</Button></>,
   tpl:<>{Object.entries(TNs()).map(([k,n])=>{const tv=TP(k);return <R key={k}><b style={{width:200}}>{n}</b><Tx l={t("Schrift")} v={tv.font} on={v=>tp(k,"font",v)} w={120}/><Tx l={t("Größe")} t="number" w={64} v={tv.size} on={v=>tp(k,"size",Math.max(6,v))}/><Co l={t("Farbe")} v={tv.color} on={v=>tp(k,"color",v)}/><Ck v={tv.b} on={v=>tp(k,"b",v)} t={t("Fett")}/><Ck v={tv.i} on={v=>tp(k,"i",v)} t={t("Kursiv")}/><Ck v={tv.u} on={v=>tp(k,"u",v)} t={t("Unterstrichen")}/>{!!(D0.tplNames&&D0.tplNames[k])&&<Button size="small" onClick={()=>edit(X=>{delete X.design.tpl[k];delete X.design.tplNames[k]})}>{t("Löschen")}</Button>}</R>})}<Button onClick={newTpl}>{t("Neue Textvorlage…")}</Button></>,
   ost:<>{os.map(o=><R key={o.id}><Tx l={t("Name")} v={o.name} on={v=>oss(o.id,"name",v,false)}/><Co l={t("Farbe")} v={o.color} on={v=>oss(o.id,"color",v,false)}/><Tx l={t("Breite")} t="number" w={64} v={o.w} on={v=>oss(o.id,"w",v,false)}/><Sl l={t("Strichart")} v={o.dash||""} on={v=>oss(o.id,"dash",v)} o={dash}/><Ck v={o.area} on={v=>oss(o.id,"area",v)} t={t("Fläche")}/><Button disabled={os.length<2} onClick={()=>edit(X=>{X.design.ostyles=OSt().filter(q=>q.id!==o.id)})}>{t("Löschen")}</Button></R>)}<Button onClick={()=>edit(X=>{OSt().push({id:newId(),name:tr("Neuer Stil",X.lang),color:"#888888",w:4,dash:"",smooth:0,area:0})})}>{t("Zeichenstil hinzufügen")}</Button></>,
   leg:<>{["legend","list","notes","plain","part","dirAll","dirSome","temp","zig"].map(k=><R key={k}><Tx l={k} v={LT(k)} on={v=>lt(k,v)} w={460}/></R>)}<R>{["legend","list","notes"].map(k=><Tx key={k} l={t("Zweite Sprache: {k}",{k})} v={TR()[k]} on={v=>trn(k,v)}/>)}</R></>,
   ann:<R><Tx l={t("Strichstärke")} t="number" w={90} v={AN.w} on={v=>sa("w",Math.max(.5,v))}/><Tx l={t("Pfeilspitze (Größe)")} t="number" w={100} v={AN.head} on={v=>sa("head",Math.max(2,v))}/><Tx l={t("Abstand zur Linie (px)")} t="number" w={120} v={AN.gap} on={v=>sa("gap",Math.max(0,v))}/><Ck v={!AN.color} on={v=>sa("color",v?"":"#222222")} t={t("Farbe der ersten Linie übernehmen")}/>{!!AN.color&&<Co l={t("Farbe")} v={AN.color} on={v=>sa("color",v)}/>}</R>
  }[dtab||"sym"];
  return <Shell open title={t("Entwurf")}><TabList selectedValue={dtab||"sym"} onTabSelect={(_,d)=>set({dtab:d.value})}>{[["sym","Haltestellensymbol"],["cats","Kategorien"],["tpl","Textvorlagen"],["ost","Zeichenstile"],["leg","Legendentexte"],["ann","Astanmerkung"]].map(([k,n])=><Tab key={k} value={k}>{t(n)}</Tab>)}</TabList><div style={{marginTop:10}}>{body}</div></Shell>;
}