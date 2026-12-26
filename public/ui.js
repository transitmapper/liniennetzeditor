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
  document.querySelectorAll(".shot img,.plan img").forEach(function(img){
    if(img.complete)return;
    img.classList.add("laedt");
    function fertig(){img.classList.remove("laedt")}
    img.addEventListener("load",fertig);img.addEventListener("error",fertig);
  });
})();
