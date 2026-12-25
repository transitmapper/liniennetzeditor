// Erzeugt aus changelog.json die deutsche und englische Versionsseite.
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
const data=JSON.parse(readFileSync("changelog.json","utf8"));
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Fluent System Icons (MIT), 20 px regular
const I={neu:"M7.4 12.8a1.04 1.04 0 0 0 1.59-.51l.45-1.37a2.34 2.34 0 0 1 1.47-1.48l1.4-.45A1.04 1.04 0 0 0 12.25 7l-1.37-.45A2.34 2.34 0 0 1 9.4 5.08L8.95 3.7a1.03 1.03 0 0 0-.82-.68 1.04 1.04 0 0 0-1.15.7l-.46 1.4a2.34 2.34 0 0 1-1.44 1.45L3.7 7a1.04 1.04 0 0 0 .02 1.97l1.37.45a2.33 2.33 0 0 1 1.48 1.48l.46 1.4c.07.2.2.37.38.5Zm.08-7.4.53-1.38.44 1.37a3.33 3.33 0 0 0 2.12 2.12l1.4.53-1.38.45a3.34 3.34 0 0 0-2.11 2.11l-.53 1.38-.45-1.38a3.34 3.34 0 0 0-2.1-2.12L4 7.96 5.4 7.5a3.36 3.36 0 0 0 2.08-2.12Zm6.06 11.45a.8.8 0 0 0 1.22-.4l.25-.76a1.09 1.09 0 0 1 .68-.68l.77-.25a.8.8 0 0 0-.02-1.52l-.77-.25a1.08 1.08 0 0 1-.68-.68l-.25-.77a.8.8 0 0 0-1.52.01l-.24.76a1.1 1.1 0 0 1-.67.68l-.77.25a.8.8 0 0 0 0 1.52l.77.25a1.09 1.09 0 0 1 .68.68l.25.77c.06.16.16.3.3.4Zm-.92-2.8-.18-.05.19-.06a2.09 2.09 0 0 0 1.3-1.32l.06-.18.05.18a2.08 2.08 0 0 0 1.32 1.32l.2.06-.18.06a2.08 2.08 0 0 0-1.32 1.32l-.06.18-.06-.18a2.07 2.07 0 0 0-1.32-1.32Z",verbessert:"M16.5 3c.28 0 .5.22.5.5v4a.5.5 0 0 1-1 0V4.7l-4.65 4.65a.5.5 0 0 1-.7 0L9 7.71l-5.15 5.14a.5.5 0 0 1-.7-.7l5.5-5.5a.5.5 0 0 1 .7 0L11 8.29 15.3 4h-2.8a.5.5 0 0 1 0-1h4ZM19 14.5a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Zm-1.62-1.83a.5.5 0 0 0-.7-.05l-3.15 2.7-1.18-1.17a.5.5 0 0 0-.7.7l1.5 1.5c.18.19.48.2.68.03l3.5-3a.5.5 0 0 0 .05-.7Z",behoben:"M9 6.5a4.5 4.5 0 0 1 6.35-4.1.5.5 0 0 1 .15.8l-2.3 2.3 1.3 1.3 2.3-2.3a.5.5 0 0 1 .8.15A4.49 4.49 0 0 1 13.5 11a4.5 4.5 0 0 1-1.1-.14l-6.37 6.45a2.36 2.36 0 0 1-3.37-3.3l6.42-6.65A4.52 4.52 0 0 1 9 6.5ZM13.5 3a3.5 3.5 0 0 0-3.39 4.39.5.5 0 0 1-.12.47L3.38 14.7a1.36 1.36 0 0 0 1.94 1.9l6.57-6.66a.5.5 0 0 1 .51-.12 3.5 3.5 0 0 0 4.53-4.05l-2.08 2.07a.5.5 0 0 1-.7 0l-2-2a.5.5 0 0 1 0-.7l2.07-2.08A3.52 3.52 0 0 0 13.5 3Z",info:"M10.5 8.91a.5.5 0 0 0-1 .09v4.6a.5.5 0 0 0 1-.1V8.91Zm.3-2.16a.75.75 0 1 0-1.5 0 .75.75 0 0 0 1.5 0ZM18 10a8 8 0 1 0-16 0 8 8 0 0 0 16 0ZM3 10a7 7 0 1 1 14 0 7 7 0 0 1-14 0Z",chev:"M7.65 4.15c.2-.2.5-.2.7 0l5.49 5.46c.21.22.21.57 0 .78l-5.49 5.46a.5.5 0 0 1-.7-.7L12.8 10 7.65 4.85a.5.5 0 0 1 0-.7Z"};
const icon=(n,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" stroke-width="1" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const L={
  de:{dir:"public/changelog",up:"../",title:"Versionsverlauf",cur:"Aktuell",loc:"de-DE",open:"Editor öffnen",home:"Start",k:{neu:"Neu",verbessert:"Verbessert",behoben:"Behoben",info:"Info"}},
  en:{dir:"public/en/changelog",up:"../../",title:"Changelog",cur:"Latest",loc:"en-GB",open:"Open the editor",home:"Home",k:{neu:"New",verbessert:"Improved",behoben:"Fixed",info:"Info"}}};
const sorted=[...data].sort((a,b)=>String(b.version).localeCompare(String(a.version),"en",{numeric:true}));
for(const [lang,c] of Object.entries(L)){
  const date=d=>d?new Date(d).toLocaleDateString(c.loc,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}):"";
  const badge=t=>{const k=c.k[t]?t:"info";return `<span class="marken ${k}">${icon(k,14)}${esc(c.k[t]||t)}</span>`};
  const list=sorted.map((v,i)=>{
    const changes=`<ul>${(v.changes||[]).map(x=>`<li>${badge(x.type)}<span>${esc(x[lang])}</span></li>`).join("")}</ul>`;
    const head=`<h2>Version ${esc(v.version)}</h2>${i?"":`<span class="marken aktuell">${c.cur}</span>`}<span class="datum">${esc(date(v.date))}</span>`;
    return i?`<li><details><summary>${icon("chev",16)}${head}</summary>${changes}</details></li>`:`<li><div class="titel">${head}</div>${changes}</li>`;
  }).join("\n");
  mkdirSync(c.dir,{recursive:true});
  writeFileSync(c.dir+"/index.html",`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${c.title} | Liniennetz-Editor</title><link rel="icon" href="${c.up}favicon.svg"><link rel="stylesheet" href="${c.up}landing.css"><link rel="stylesheet" href="${c.up}seite.css">
<style>
.doc ol.zeit{list-style:none;margin:24px 0;padding:0 0 0 28px;position:relative}
.zeit::before{content:"";position:absolute;left:5px;top:0;bottom:0;width:6px;border-radius:3px;background:var(--rot)}
.doc .zeit>li{position:relative;margin:0 0 16px;padding:16px 20px;background:var(--weiss);border-radius:8px;box-shadow:var(--schatten)}
.zeit>li::before{content:"";box-sizing:border-box;position:absolute;left:-30px;top:19px;width:20px;height:20px;border:4px solid var(--tinte);border-radius:50%;background:#fff}
.titel,.zeit summary{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}
.zeit summary{cursor:pointer;list-style:none}.zeit summary::-webkit-details-marker{display:none}
.zeit details[open]>summary>svg{transform:rotate(90deg)}
.doc .zeit h2{margin:0;font-size:18px}.datum{color:var(--grau);font-size:14px}
.doc .zeit ul{list-style:none;margin:12px 0 0;padding:0}
.zeit ul li{display:grid;grid-template-columns:112px 1fr;gap:8px;align-items:start;margin:0 0 8px}
.marken{display:inline-flex;justify-self:start;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:10px;font:600 12px/20px var(--text);color:#fff;background:#616161;white-space:nowrap}
.zeit ul .marken{margin-top:3px}
.marken.neu{background:var(--gruen)}.marken.verbessert,.marken.aktuell{background:var(--blau)}.marken.behoben{background:#b10e1c}
@media (max-width:480px){.zeit ul li{grid-template-columns:1fr;gap:2px}}
</style></head><body>
<header class="kopf"><a class="marke" href="../"><svg width="40" height="30" viewBox="0 0 40 30" aria-hidden="true"><path d="M2 24H16L26 14H38" fill="none" stroke="#d62828" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="24" cy="16" r="5" fill="#fff" stroke="#1c2024" stroke-width="3"/></svg>Liniennetz-Editor</a>
<nav>${(lang==="de"?[["anleitung","Anleitung"],["ratgeber","Ratgeber"],["faq","FAQ"]]:[["guide","Guide"],["design-guide","Design guide"],["faq","FAQ"]]).map(([p,n])=>`<a class="text" href="../${p}/">${n}</a>`).join("")}<span class="sprache">${lang==="de"?'<a href="./" aria-current="page">DE</a> <a href="../en/changelog/">EN</a>':'<a href="../../changelog/">DE</a> <a href="./" aria-current="page">EN</a>'}</span><a class="knopf" href="../app/">${c.open}</a></nav></header>
<main class="doc"><nav class="krumen" aria-label="${lang==="de"?"Brotkrumen":"Breadcrumb"}"><a href="../">${c.home}</a>${icon("chev",16)}<b>${c.title}</b></nav><h1>${c.title}</h1><ol class="zeit">
${list}
</ol></main></body></html>
`);
}
