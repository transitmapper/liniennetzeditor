import React,{useRef,useEffect} from "react";
import {FluentProvider,webLightTheme,webDarkTheme,TabList,Tab,Button,Select,Label,Tooltip,Menu,MenuTrigger,MenuPopover,MenuList,MenuItem} from "@fluentui/react-components";
import {ArrowUndo16Regular,ArrowRedo16Regular,ZoomIn16Regular,ZoomOut16Regular,Circle16Filled,Checkmark16Regular} from "@fluentui/react-icons";
import {useStore} from "./store.js";
import Canvas from "./Canvas.jsx";
import Wizard from "./Wizard.jsx";import {Pop} from "./Pop.jsx";
import {LinesDialog,CheckDialog} from "./Dialogs.jsx";
import {PlanDialog,StopDialog,DesignDialog} from "./Dialogs2.jsx";
import {DrawPanel,DrawDialog} from "./DrawPanel.jsx";
import {Shell,R,Tx,Ck} from "./ui.jsx";
import {autoLabels,csvStops,csvLines,csvIn,exportSel,importSel,exportMsel,dl,addRecent,fname} from "./tools.js";
import {svgMarkup,setS,demo,CW,CH,sidOf} from "./core/engine.js";
import {canFS,openProject,savePick,writeTo,perm,autoPref} from "./files.js";
import {siteUrl,t,locale} from "./i18n.js";
const Gp=({t,children})=><div style={{display:"flex",flexDirection:"column",padding:"0 12px",borderRight:"1px solid var(--colorNeutralStroke2)"}}><div style={{display:"flex",gap:6,alignItems:"flex-end",flex:1}}>{children}</div><div style={{fontSize:11,textAlign:"center",opacity:.7,marginTop:4}}>{t}</div></div>;
const set=useStore.setState, dlg=n=>()=>set({dlg:n}), dsg=(n,tab)=>()=>set({dlg:"design",dtab:tab});
export default function App(){
  const st=useStore(),{S,sel,tab,selMode,msel,bg,edit,setTab,setSel}=st,fileRef=useRef(),bgRef=useRef(),xRef=useRef(),cRef=useRef(),dRef=useRef(),dark=matchMedia("(prefers-color-scheme: dark)").matches;
  useEffect(()=>{const k=e=>{if(!(e.ctrlKey||e.metaKey)||/INPUT|SELECT/.test(e.target.tagName))return;const c=e.key.toLowerCase();
    if(c==="z"){e.preventDefault();e.shiftKey?st.redo():st.undo()}else if(c==="y"){e.preventDefault();st.redo()}else if(c==="s"){e.preventDefault();save()}};
    addEventListener("keydown",k);return()=>removeEventListener("keydown",k)});
  const auto=st.auto==null?autoPref():st.auto;
  /* Speichern: mit File System Access API in dieselbe Datei, sonst Download. as===true: „Speichern unter“ */
  const save=async as=>{
    const S0=useStore.getState().S,j=JSON.stringify(S0,null,1),name=fname(S0,"json");
    if(!canFS){dl(name,"application/json",j);addRecent(name,j);set({dirty:false});return}
    try{
      let h=st.fh;
      if(h&&as!==true&&!(await perm(h,true)))h=null;
      if(!h||as===true){h=await savePick(as===true&&st.fh?st.fh.name:name);if(!h)return}
      await writeTo(h,j);addRecent(h.name,j);
      set(useStore.getState().S===S0?{fh:h,dirty:false}:{fh:h});
    }catch(e){alert(t("Speichern fehlgeschlagen: {m}",{m:e&&e.message||e}))}
  };
  /* Autospeichern: zwei Sekunden nach der letzten Änderung, nur in eine bereits verknüpfte Datei */
  useEffect(()=>{
    if(!canFS||!auto||!st.fh||!st.dirty)return;
    const tm=setTimeout(async()=>{
      const {fh,S:S0}=useStore.getState();if(!fh)return;
      try{if(!(await perm(fh,false)))return;await writeTo(fh,JSON.stringify(S0,null,1));if(useStore.getState().S===S0)set({dirty:false})}catch{}
    },2000);
    return()=>clearTimeout(tm);
  },[st.S,st.dirty,st.fh,auto]);
  useEffect(()=>{const b=e=>{if(useStore.getState().dirty){e.preventDefault();e.returnValue=""}};addEventListener("beforeunload",b);return()=>removeEventListener("beforeunload",b)},[]);
  const rd=(ref,fn)=>e=>{const f=e.target.files[0];e.target.value="";f&&f.text().then(tx=>{try{fn(tx)}catch{alert(t("Datei konnte nicht gelesen werden."))}})};
  const svg=()=>{setS(S);dl(fname(S,"svg"),"image/svg+xml",svgMarkup(false))};
  const png=()=>{setS(S);const u=URL.createObjectURL(new Blob([svgMarkup(false)],{type:"image/svg+xml"})),im=new Image();im.onload=()=>{const c=document.createElement("canvas"),k=Math.min(+S.pngk||2,16000/(32*Math.max(CW(),CH())));c.width=CW()*32*k;c.height=CH()*32*k;const x=c.getContext("2d");x.scale(k,k);x.drawImage(im,0,0);c.toBlob(b=>{const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=fname(S,"png");a.click()})};im.src=u};
  const pdf=()=>{const w=window.open("");if(!w)return alert(t("Pop-ups erlauben."));setS(S);const pg=S.page&&S.page.fmt!=="free"?";size:"+S.page.fmt+" "+(S.page.orient==="port"?"portrait":"landscape"):"";w.document.write("<title>"+fname(S).replace(/[<&]/g,"")+"</title><style>@page{margin:0"+pg+"}body{margin:0}svg{width:100%;height:auto}</style>"+svgMarkup(false));w.document.close();setTimeout(()=>w.print(),400)};
  const sorted=[...S.stops].sort((a,b)=>a.name.localeCompare(b.name,locale()));
  const delSel=()=>{edit(D=>{const m=msel;D.stops=D.stops.filter(s=>!m.s.includes(s.id));D.lines.forEach(l=>{l.sections=l.sections.map(c=>c.filter(i=>!m.s.includes(sidOf(i))))});D.objs=(D.objs||[]).filter(o=>!m.o.includes(o.id));D.texts=(D.texts||[]).filter(o=>!m.t.includes(o.id));D.anns=(D.anns||[]).filter(o=>!m.a.includes(o.id))});set({msel:null})};
  const panels={
   start:<>
    <Gp t={t("Datei")}><Button onClick={()=>{if(!st.dirty||confirm(t("Ungespeicherte Änderungen gehen verloren. Trotzdem zum Startbildschirm?")))set({wiz:"start"})}}>{t("Neu")}</Button><Button onClick={()=>canFS?openProject():fileRef.current.click()}>{t("Öffnen")}</Button><Button onClick={()=>save()}>{t("Speichern")}</Button>{canFS&&<Button onClick={()=>save(true)}>{t("Speichern unter…")}</Button>}<Button onClick={()=>st.load(demo(st.lang))}>{t("Beispielnetz")}</Button>{canFS&&<Ck v={auto} on={v=>{try{localStorage["liniennetz-auto"]=v?"1":"0"}catch{}set({auto:!!v})}} t={t("Autospeichern")}/>}</Gp>
    <Gp t={t("Export")}><Button appearance="primary" onClick={svg}>SVG</Button><Button appearance="primary" onClick={png}>PNG</Button><Button appearance="primary" onClick={pdf}>PDF</Button></Gp>
    <Gp t={t("Auswahl")}><Button appearance={selMode?"primary":"secondary"} onClick={()=>set({selMode:!selMode,msel:null,rb:null,sel:null,selX:null})}>{t("Auswahlmodus")}</Button><Button disabled={!msel||!msel.s.length} onClick={()=>exportMsel(S,msel)}>{t("Exportieren")}</Button><Button disabled={!msel} onClick={delSel}>{t("Löschen")}</Button><Button onClick={()=>xRef.current.click()}>{t("Importieren")}</Button></Gp>
    <Gp t={t("Hintergrund")}><Button onClick={dlg("bg")}>{t("Hintergrundbild…")}</Button></Gp></>,
   plan:<Gp t={t("Plan")}><Button onClick={dlg("plan")}>{t("Plan-Einstellungen…")}</Button></Gp>,
   net:<>
    <Gp t={t("Netz")}><Button onClick={dlg("stop")}>{t("Haltestellen…")}</Button><Button onClick={dlg("lines")}>{t("Linien bearbeiten…")}</Button>
      <div style={{display:"flex",flexDirection:"column"}}><Label size="small">{t("Zum Platzieren wählen")}</Label><Select style={{width:190}} value={sel?(((S.stops.find(x=>x.id===sidOf(sel))||{}).alt||[])[+sel.split("#")[1]-1]?.name?sel:sidOf(sel)):""} onChange={(_,d)=>setSel(d.value||null)}><option value="">–</option>{sorted.flatMap(x=>[x,...(x.alt||[]).map((a,i)=>a.name?{...a,id:x.id+"#"+(i+1)}:null).filter(Boolean)]).map(x=><option key={x.id} value={x.id}>{x.name}{x.x==null?" "+t("(nicht gesetzt)"):""}</option>)}</Select></div></Gp>
    <Gp t={t("Werkzeuge")}><Button onClick={dlg("check")}>{t("Prüfung…")}</Button><Button onClick={()=>edit(D=>autoLabels(D))}>{t("Labels automatisch")}</Button>
      <Menu><MenuTrigger disableButtonEnhancement><Button>{t("CSV…")}</Button></MenuTrigger><MenuPopover><MenuList><MenuItem onClick={()=>cRef.current.click()}>{t("Importieren")}</MenuItem><MenuItem onClick={()=>csvStops(S)}>{t("Haltestellen exportieren")}</MenuItem><MenuItem onClick={()=>csvLines(S)}>{t("Linien exportieren")}</MenuItem></MenuList></MenuPopover></Menu>
      <Menu><MenuTrigger disableButtonEnhancement><Button>{t("Badges entfernen…")}</Button></MenuTrigger><MenuPopover><MenuList>
        <MenuItem onClick={()=>{const n=Object.keys(S.ebadge||{}).length+Object.keys(S.sbadge||{}).length;if(confirm(t("Alle Linienbadges auf Verbindungen entfernen ({n} gesetzt)?",{n})))edit(D=>{D.ebadge={};delete D.sbadge})}}>{t("Alle Linienbadges auf Verbindungen")}</MenuItem>
        <MenuItem onClick={()=>{const n=S.stops.filter(x=>(x.badges||[]).length).length;if(confirm(t("Alle zusätzlich gesetzten Linienbadges an Haltestellen entfernen ({n} Haltestellen)?",{n})))edit(D=>{D.stops.forEach(x=>{delete x.badges})})}}>{t("Alle Linienbadges an Haltestellen")}</MenuItem></MenuList></MenuPopover></Menu></Gp></>,
   draw:<DrawPanel/>,
   design:<>
    <Gp t={t("Entwurf bearbeiten")}><Button onClick={dsg(0,"sym")}>{t("Haltestellensymbol…")}</Button><Button onClick={dsg(0,"cats")}>{t("Kategorien…")}</Button><Button onClick={dsg(0,"tpl")}>{t("Textvorlagen…")}</Button><Button onClick={dsg(0,"ost")}>{t("Zeichenstile…")}</Button><Button onClick={dsg(0,"leg")}>{t("Legendentexte…")}</Button><Button onClick={dsg(0,"ann")}>{t("Astanmerkung…")}</Button></Gp>
    <Gp t={t("Datei")}><Button onClick={()=>dl(t("entwurf.json"),"application/json",JSON.stringify(S.design,null,1))}>{t("Entwurf speichern")}</Button><Button onClick={()=>dRef.current.click()}>{t("Entwurf laden")}</Button></Gp></>
  };
  return <FluentProvider theme={dark?webDarkTheme:webLightTheme} style={{height:"100%",display:"grid",gridTemplateRows:"auto auto minmax(0,1fr) auto"}}>
    <div style={{display:"flex",alignItems:"center",padding:"4px 12px 0"}}>
      <TabList selectedValue={tab} onTabSelect={(_,d)=>setTab(d.value)}>{[["start","Start"],["plan","Plan"],["net","Netz"],["draw","Zeichnen"],["design","Entwurf"]].map(([k,n])=><Tab key={k} value={k}>{t(n)}</Tab>)}</TabList><span style={{flex:1}}/>
      <Button appearance="subtle" onClick={dlg("info")}>Info</Button>
      <Button appearance="subtle" onClick={()=>st.setLang(st.lang==="en"?"de":"en")}>{st.lang==="en"?"Deutsch":"English"}</Button>
      <Tooltip content={t("Rückgängig (Strg+Z)")} relationship="label"><Button appearance="subtle" icon={<ArrowUndo16Regular/>} disabled={!st.past.length} onClick={st.undo}/></Tooltip>
      <Tooltip content={t("Wiederholen (Strg+Y)")} relationship="label"><Button appearance="subtle" icon={<ArrowRedo16Regular/>} disabled={!st.future.length} onClick={st.redo}/></Tooltip>
      <Tooltip content={t("Verkleinern")} relationship="label"><Button appearance="subtle" icon={<ZoomOut16Regular/>} onClick={()=>st.setZoom(st.zoom-.2)}/></Tooltip><span>{Math.round(st.zoom*100)} %</span><Tooltip content={t("Vergrößern")} relationship="label"><Button appearance="subtle" icon={<ZoomIn16Regular/>} onClick={()=>st.setZoom(st.zoom+.2)}/></Tooltip></div>
    <div style={{display:"flex",padding:"8px 0",overflowX:"auto",borderTop:"1px solid var(--colorNeutralStroke2)",borderBottom:"1px solid var(--colorNeutralStroke2)",minHeight:72}}>{panels[tab]}</div>
    <Canvas/>
    <div style={{padding:"3px 12px",fontSize:12,opacity:.8,borderTop:"1px solid var(--colorNeutralStroke2)",display:"flex",gap:14}}><a href={siteUrl("impressum.html")} target="_blank" rel="noreferrer">{t("Impressum")}</a><a href={siteUrl("datenschutz.html")} target="_blank" rel="noreferrer">{t("Datenschutz")}</a><a href="#" onClick={e=>{e.preventDefault();set({dlg:"info"})}}>Info</a><span style={{flex:1}}/>{canFS&&(st.fh||st.dirty)&&<span style={{display:"inline-flex",alignItems:"center",gap:4}}>{st.dirty?<Circle16Filled/>:<Checkmark16Regular/>}{st.dirty?(st.fh?t("ungespeicherte Änderungen"):t("noch nicht gespeichert")):t("gespeichert: {name}",{name:st.fh.name})}</span>}<a href={siteUrl(st.lang==="en"?"en/changelog/":"changelog/")} target="_blank" rel="noreferrer">Version {__APP_VERSION__}</a></div>
    <Shell open={st.dlg==="info"} title={t("Liniennetz-Editor · Info")}>
      <p>{t("Version {v}. Editor für Liniennetzpläne im Browser. Alle Daten bleiben auf deinem Rechner.",{v:__APP_VERSION__})}</p>
      <p><b>{t("Sprache:")}</b> {t("Der Editor ist auf Deutsch und Englisch verfügbar, umschaltbar oben rechts. Die Sprache des Plans (Legende, Standardnamen) legst du je Plan unter „Plan-Einstellungen“ fest.")}</p>
      <p><b>{t("Fehler gefunden oder eine Idee?")}</b> {t("Bitte melde sie auf GitHub:")} <a href="https://github.com/transitmapper/liniennetzeditor/issues/new/choose" target="_blank" rel="noreferrer">{t("Fehler melden oder Funktion vorschlagen")}</a>. {t("Hilfreich sind die Schritte zum Nachstellen und möglichst eine Projektdatei oder ein Screenshot (bitte ohne personenbezogene Daten).")}</p>
      <p><b>{t("Hinweis zu KI:")}</b> {t("Dieses Programm wurde mit Unterstützung von KI (Claude von Anthropic) entwickelt und vom Autor geprüft und getestet.")}</p>
      <p><a href="https://github.com/transitmapper/liniennetzeditor" target="_blank" rel="noreferrer">{t("Quellcode auf GitHub")}</a> · {t("Lizenz: MIT")} · <a href={siteUrl("impressum.html")} target="_blank" rel="noreferrer">{t("Impressum")}</a> · <a href={siteUrl("datenschutz.html")} target="_blank" rel="noreferrer">{t("Datenschutz")}</a></p></Shell>
    <LinesDialog/><CheckDialog/><PlanDialog/><StopDialog/><DesignDialog/><DrawDialog/><Pop/><Wizard/>
    <Shell side open={st.dlg==="bg"} title={t("Hintergrundbild (Pause, nicht im Export)")}><R><Button onClick={()=>bgRef.current.click()}>{bg?t("Ersetzen"):t("Bild laden")}…</Button>{bg&&<Button onClick={()=>set({bg:null})}>{t("Entfernen")}</Button>}</R>
      {bg&&<R>{[["o","Deckkraft %",0],["s","Größe %",5],["x","X (px)",-9999],["y","Y (px)",-9999]].map(([f,l])=><Tx key={f} l={t(l)} t="number" w={90} v={bg[f]} on={v=>set({bg:{...bg,[f]:v}})}/>)}</R>}<p style={{opacity:.7,fontSize:12}}>{t("Das Bild wird nicht in der Projektdatei gespeichert.")}</p></Shell>
    <input ref={bgRef} type="file" accept="image/*" hidden onChange={e=>{const f=e.target.files[0];if(f)set({bg:{url:URL.createObjectURL(f),o:35,s:100,x:0,y:0}});e.target.value=""}}/>
    <input ref={cRef} type="file" accept=".csv,.txt" hidden onChange={rd(0,tx=>{let n;edit(D=>{n=csvIn(D,tx)});n<0?alert(t("Unbekanntes Format. Kopfzeile „Name;Spalte;Zeile“ oder „Linie;Farbe;Verlauf“ erwartet.")):alert(t("{n} Zeilen importiert.",{n}))})}/>
    <input ref={xRef} type="file" accept=".json" hidden onChange={rd(0,tx=>{const j=JSON.parse(tx);if(!j.fragment)throw 0;const dx=+prompt(t("Verschiebung in Spalten (0 = keine):"),"0")||0,dy=+prompt(t("Verschiebung in Zeilen:"),"0")||0;edit(D=>importSel(D,j,dx,dy))})}/>
    <input ref={dRef} type="file" accept=".json" hidden onChange={rd(0,tx=>{const d=JSON.parse(tx);if(!d.cats||!d.tpl)throw 0;edit(D=>{D.design=d})})}/>
    <input ref={fileRef} type="file" accept=".json" hidden onChange={e=>{const f=e.target.files[0];e.target.value="";f&&f.text().then(tx=>{try{const d=JSON.parse(tx);if(!d.design||!d.stops)throw 0;st.load(d);addRecent(f.name,tx)}catch{alert(t("Datei konnte nicht gelesen werden."))}})}}/>
  </FluentProvider>;
}