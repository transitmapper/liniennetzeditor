// Erzeugt aus changelog.json die deutsche und englische Versionsseite.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
const data=JSON.parse(readFileSync("changelog.json","utf8"));
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const L={
  de:{dir:"public/changelog",up:"../",title:"Versionsverlauf",loc:"de-DE",open:"Editor öffnen",home:"Start",k:{neu:"Neu",verbessert:"Verbessert",behoben:"Behoben",info:"Info"}},
  en:{dir:"public/en/changelog",up:"../../",title:"Changelog",loc:"en-GB",open:"Open the editor",home:"Home",k:{neu:"New",verbessert:"Improved",behoben:"Fixed",info:"Info"}}};
const sorted=[...data].sort((a,b)=>String(b.version).localeCompare(String(a.version),"en",{numeric:true}));
for(const [lang,c] of Object.entries(L)){
  const date=d=>d?new Date(d).toLocaleDateString(c.loc,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):"";
  const list=sorted.map(v=>`<li><h2>Version ${esc(v.version)}</h2><p class="datum">${esc(date(v.date))}</p><ul>${(v.changes||[]).map(x=>`<li><b class="${esc(x.type)}">${c.k[x.type]||esc(x.type)}</b> ${esc(x[lang])}</li>`).join("")}</ul></li>`).join("\n");
  mkdirSync(c.dir,{recursive:true});
  writeFileSync(c.dir+"/index.html",`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title} | Liniennetz-Editor</title><link rel="icon" href="${c.up}favicon.svg"><link rel="stylesheet" href="${c.up}landing.css"><link rel="stylesheet" href="${c.up}seite.css">
<style>.zeit{list-style:none;margin:30px 0;padding:0}.doc .zeit>li{position:relative;padding:0 0 30px 40px;margin:0;border-left:8px solid var(--rot)}.zeit>li::before{content:"";position:absolute;left:-16px;top:2px;width:14px;height:14px;border:5px solid var(--tinte);border-radius:50%;background:#fff}.doc .zeit h2{margin:0;font-size:24px}.datum{margin:0;color:var(--grau)}.zeit ul{list-style:none;padding:0}.zeit ul b{display:inline-block;min-width:6.5em;color:var(--blau)}.zeit ul b.neu{color:var(--gruen)}.zeit ul b.behoben{color:var(--rot)}</style></head><body>
<header class="kopf"><a class="marke" href="../"><svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 24H16L26 14H38" fill="none" stroke="#d62828" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="16" r="5" fill="#fff" stroke="#1c2024" stroke-width="3"/></svg>Liniennetz-Editor</a>
<nav>${(lang==="de"?[["anleitung","Anleitung"],["ratgeber","Ratgeber"],["faq","FAQ"]]:[["guide","Guide"],["design-guide","Design guide"],["faq","FAQ"]]).map(([p,n])=>`<a class="text" href="../${p}/">${n}</a>`).join("")}<span class="sprache">${lang==="de"?'<a href="./" aria-current="page">DE</a> <a href="../en/changelog/">EN</a>':'<a href="../../changelog/">DE</a> <a href="./" aria-current="page">EN</a>'}</span><a class="knopf" href="../app/">${c.open}</a></nav></header>
<main class="doc"><nav class="krumen"><a href="../">${c.home}</a> › ${c.title}</nav><h1>${c.title}</h1><ol class="zeit">
${list}
</ol></main></body></html>
`);
}
