// öffnet die verlinkte Frage (#f1 …) und markiert das gewählte Thema
(function(){
  function zeige(){
    var el=location.hash&&document.getElementById(location.hash.slice(1));
    if(el&&el.tagName==="DETAILS"){el.open=true;el.scrollIntoView()}
    var gruppe=el&&el.closest(".gruppe");
    document.querySelectorAll(".reiter a").forEach(function(a){
      if(gruppe&&a.hash==="#"+gruppe.id)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
    });
  }
  addEventListener("hashchange",zeige);zeige();
})();
