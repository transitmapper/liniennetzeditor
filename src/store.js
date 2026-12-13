import {create} from "zustand";
import {empty,demo,setS,migrate} from "./core/engine.js";
import {getLang,setLang as setUiLang,appPath,t} from "./i18n.js";
const clone=o=>JSON.parse(JSON.stringify(o));
export const useStore=create((set,get)=>({
  lang:getLang(),
  S:empty(null,getLang()),wiz:"start",past:[],future:[],sel:null,zoom:1,tab:"start",line:null,dirty:false,selX:null,tool:null,pop:null,dlg:null,bg:null,xsel:[],selMode:false,msel:null,rb:null,dtab:"sym",fh:null,auto:null,
  edit(fn,push=true){const S=clone(get().S);setS(S);fn(S);set(s=>({S,dirty:true,past:push?[...s.past.slice(-99),s.S]:s.past,future:push?[]:s.future}))},
  undo(){const {past,S,future}=get();if(past.length)set({S:past[past.length-1],past:past.slice(0,-1),future:[S,...future],dirty:true})},
  redo(){const {past,S,future}=get();if(future.length)set({S:future[0],future:future.slice(1),past:[...past,S],dirty:true})},
  load(S){set({S:migrate(S),past:[],future:[],sel:null,selX:null,tool:null,pop:null,msel:null,rb:null,line:null,dirty:false,fh:null})},
  fresh(){get().load(empty(null,get().lang))},
  /* UI-Sprache wechseln, ohne Reload: das Projekt bleibt im Speicher, die URL folgt der Sprache */
  setLang(l){
    if(l===get().lang)return;
    setUiLang(l);const nl=getLang(),p=appPath(nl);
    if(p){try{history.replaceState(history.state,"",p+location.search+location.hash)}catch{}}
    document.title=t("Liniennetz-Editor – Liniennetzpläne im Browser zeichnen");
    set({lang:nl});
  },
  setSel(sel){set({sel})},setZoom(z){set({zoom:Math.min(2.5,Math.max(.4,z))})},setTab(tab){const {tool,S,dlg}=get();let S2=S;if(tool){const o=(S.objs||[]).find(x=>x.id===tool);if(o&&o.pts.length<2)S2={...S,objs:S.objs.filter(x=>x!==o)}}
    set({tab,S:S2,tool:null,selX:null,sel:null,pop:null,msel:null,rb:null,selMode:false,dlg:dlg==="draw"||dlg==="stop"?null:dlg})},setLine(line){set({line})}
}));