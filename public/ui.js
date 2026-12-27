// Klappmenüs schließen (Außenklick, Esc, Linkwahl) und Platzhalter für ladende Bilder
(function(){
  var menues=document.querySelectorAll("details.klappe");
  function zu(ausser){menues.forEach(function(m){if(m!==ausser)m.open=false})}
  document.addEventListener("click",function(e){
    zu(e.target.closest("a")?null:e.target.closest("details.klappe"));
  });
  document.addEventListener("keydown",function(e){
    if(e.key!=="Escape")return;
    menues.forEach(function(m){if(m.open){m.open=false;m.querySelector("summary").focus()}});
  });
  var en=document.documentElement.lang==="en";
  // wechselnde Überschrift (nicht bei reduzierter Bewegung)
  var h=document.querySelector(".wechsel"),knopf=document.querySelector(".pause");
  if(h&&knopf&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
    var texte=h.children,i=0,steht=false;
    function titel(){knopf.setAttribute("aria-label",knopf.dataset[steht?"aus":"an"]);knopf.classList.toggle("steht",steht)}
    knopf.hidden=false;titel();
    knopf.addEventListener("click",function(){steht=!steht;titel();document.body.classList.toggle("steht",steht)});
    setInterval(function(){
      if(steht||h.matches(":hover")||document.hidden)return;
      texte[i].classList.remove("an");texte[i].setAttribute("aria-hidden","true");
      i=(i+1)%texte.length;
      texte[i].classList.add("an");texte[i].removeAttribute("aria-hidden");
    },4500);
  }
  // Hinweis vor dem Verlassen der Seite
  document.addEventListener("click",function(e){
    var a=e.target.closest("a[href]");
    if(!a||a.closest(".hinweis")||e.button!==0||!/^https?:$/.test(a.protocol))return;
    if(a.host===location.host||a.host==="transitmapper.github.io"||!window.HTMLDialogElement)return;
    e.preventDefault();
    var T=en?["You are leaving Liniennetz-Editor","You are about to open an external website. I am not responsible for its content.","Cancel","Continue"]
            :["Du verlässt den Liniennetz-Editor","Du rufst eine externe Seite auf. Für deren Inhalt bin ich nicht verantwortlich.","Abbrechen","Weiter"];
    var d=document.createElement("dialog");d.className="hinweis";d.setAttribute("aria-label",T[0]);
    d.innerHTML='<h2></h2><p></p><code></code><div><button type="button" class="knopf leise"></button><a class="knopf" rel="noopener noreferrer"></a></div>';
    d.querySelector("h2").textContent=T[0];d.querySelector("p").textContent=T[1];d.querySelector("code").textContent=a.href;
    var nein=d.querySelector("button"),ja=d.querySelector("div a");
    nein.textContent=T[2];ja.textContent=T[3];ja.href=a.href;if(a.target)ja.target=a.target;
    nein.onclick=function(){d.close()};ja.onclick=function(){setTimeout(function(){d.close()})};
    d.addEventListener("close",function(){d.remove()});
    document.body.appendChild(d);d.showModal();
  });
  document.querySelectorAll(".shot img,.plan img").forEach(function(img){
    if(img.complete)return;
    img.classList.add("laedt");
    function fertig(){img.classList.remove("laedt")}
    img.addEventListener("load",fertig);img.addEventListener("error",fertig);
  });
})();
