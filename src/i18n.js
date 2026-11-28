/* Übersetzung: Schlüssel sind die deutschen Originaltexte.
   t(text, vars)       -> in der aktuellen UI-Sprache (Dialoge, Buttons, alert/confirm)
   tr(text, lang, vars) -> in einer festen Sprache (Planinhalte: Legende, Standardnamen; Sprache = S.lang)
   Platzhalter: "{n} Zeilen importiert." mit {n:5}. Fehlt ein englischer Eintrag, erscheint der deutsche Text. */
import EN from "./en.js";

const htmlLang=typeof document!=="undefined"&&document.documentElement.lang;
let L=htmlLang==="en"?"en":"de";
const warned=new Set();

export const getLang=()=>L;
export const locale=()=>L;
export const setLang=l=>{L=l==="en"?"en":"de";if(typeof document!=="undefined")document.documentElement.lang=L};

const fmt=(s,v)=>v?s.replace(/\{(\w+)\}/g,(m,k)=>k in v?v[k]:m):s;

export function tr(text,lang,vars){
  let s=text;
  if(lang==="en"){
    const e=EN[text];
    if(e==null){
      if(import.meta.env&&import.meta.env.DEV&&!warned.has(text)){warned.add(text);console.warn("[i18n] englischer Eintrag fehlt:",text)}
    } else s=e;
  }
  return fmt(s,vars);
}
export const t=(text,vars)=>tr(text,L,vars);

/* Site-Wurzel: absolut, einmal beim Laden aus data-root berechnet (vor jedem replaceState),
   damit Links auch nach einem Sprachwechsel ohne Reload stimmen. */
const root=typeof document!=="undefined"&&document.documentElement.dataset.root;
const SITE=root?new URL(root,location.href).href:"";
export const siteUrl=p=>SITE+p;
export const appPath=l=>SITE?SITE+(l==="en"?"en/":"")+"app/":null;
