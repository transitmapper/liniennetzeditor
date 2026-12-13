/* Deutsch (Schlüssel = deutscher Originaltext) -> Englisch.
   Begriffe stimmen mit Guide, Design guide und FAQ der englischen Landingpages überein. */
export default {
  /* Seite, Reiter */
  "Liniennetz-Editor – Liniennetzpläne im Browser zeichnen":"Liniennetz-Editor – draw transit maps in your browser",
  "Start":"Start","Plan":"Plan","Netz":"Network","Zeichnen":"Draw","Entwurf":"Design",

  /* Allgemein */
  "Schließen":"Close","Name":"Name","Titel":"Title","Untertitel":"Subtitle","Text":"Text","Position":"Position","Icon":"Icon",
  "Löschen":"Delete","Entfernen":"Remove","Ersetzen":"Replace","Zurück":"Back","Weiter":"Next","Fertig":"Finish",
  "Exportieren":"Export","Importieren":"Import","Setzen":"Place","an":"on","aus":"off","und":"and",
  "Fett":"Bold","Kursiv":"Italic","Unterstrichen":"Underlined","Farbe":"Colour","Größe":"Size","Breite":"Width","Höhe":"Height",
  "Klein":"Small","Mittel":"Medium","Groß":"Large","Frei":"Free","Querformat":"Landscape","Hochformat":"Portrait",
  "durchgezogen":"solid","gestrichelt":"dashed","gepunktet":"dotted","Strichart":"Line style","Stärke":"Thickness",
  "wählen…":"select…","(nicht gesetzt)":"(not placed)","Kästchen":"squares","Spalte":"Column","Zeile":"Row","Zeilen":"Rows","Spalten":"Columns",

  /* Datei, Export, Fehler */
  "Datei":"File","Neu":"New","Öffnen":"Open","Speichern":"Save","Speichern unter…":"Save as…","Autospeichern":"Autosave",
  "Beispielnetz":"Sample network","Export":"Export",
  "Ungespeicherte Änderungen gehen verloren. Trotzdem zum Startbildschirm?":"Unsaved changes will be lost. Go to the start screen anyway?",
  "Speichern fehlgeschlagen: {m}":"Saving failed: {m}",
  "Datei konnte nicht gelesen werden.":"The file could not be read.",
  "Datei konnte nicht geöffnet werden.":"The file could not be opened.",
  "Pop-ups erlauben.":"Please allow pop-ups.",
  "Liniennetz-Projekt (JSON)":"Transit network project (JSON)",
  "● ungespeicherte Änderungen":"● unsaved changes","✓ gespeichert: {name}":"✓ saved: {name}","● noch nicht gespeichert":"● not saved yet",
  "Rückgängig (Strg+Z)":"Undo (Ctrl+Z)","Wiederholen (Strg+Y)":"Redo (Ctrl+Y)",
  "haltestellen.csv":"stops.csv","linien.csv":"lines.csv","auswahl.json":"selection.json","entwurf.json":"design.json",
"Beschriftung":"Label","Wegpunkt":"Waypoint","Linie":"Line","Verlauf":"Route",

  /* Auswahl, Hintergrund */
  "Auswahl":"Selection","Auswahlmodus":"Selection mode","Hintergrund":"Background","Hintergrundbild…":"Background image…",
  "Hintergrundbild (Pause, nicht im Export)":"Background image (tracing template, not in export)",
  "Bild laden":"Load image","Deckkraft %":"Opacity %","Größe %":"Size %","X (px)":"X (px)","Y (px)":"Y (px)",
  "Das Bild wird nicht in der Projektdatei gespeichert.":"The image is not saved in the project file.",
  "Verschiebung in Spalten (0 = keine):":"Shift in columns (0 = none):","Verschiebung in Zeilen:":"Shift in rows:",

  /* Netz */
  "Plan-Einstellungen…":"Plan settings…","Haltestellen…":"Stops…","Linien bearbeiten…":"Edit lines…","Zum Platzieren wählen":"Select to place",
  "Werkzeuge":"Tools","Prüfung…":"Check…","Labels automatisch":"Automatic labels","CSV…":"CSV…",
  "Haltestellen exportieren":"Export stops","Linien exportieren":"Export lines","Badges entfernen…":"Remove badges…",
  "Alle Linienbadges auf Verbindungen":"All line badges on connections","Alle Linienbadges an Haltestellen":"All line badges at stops",
  "Alle Linienbadges auf Verbindungen entfernen ({n} gesetzt)?":"Remove all line badges on connections ({n} set)?",
  "Alle zusätzlich gesetzten Linienbadges an Haltestellen entfernen ({n} Haltestellen)?":"Remove all additionally placed line badges at stops ({n} stops)?",
  "Unbekanntes Format. Kopfzeile „Name;Spalte;Zeile“ oder „Linie;Farbe;Verlauf“ erwartet.":"Unknown format. Expected header row “Name;Column;Row” or “Line;Colour;Route”.",
  "{n} Zeilen importiert.":"{n} rows imported.",

  /* Entwurf-Reiter */
  "Entwurf bearbeiten":"Edit design","Haltestellensymbol…":"Stop symbol…","Kategorien…":"Categories…","Textvorlagen…":"Text styles…",
  "Zeichenstile…":"Drawing styles…","Legendentexte…":"Key texts…","Astanmerkung…":"Branch annotation…",
  "Entwurf speichern":"Save design","Entwurf laden":"Load design",

  /* Info, Fußzeile */
  "Impressum":"Legal notice (German)","Datenschutz":"Privacy (German)","Fehler melden":"Report a bug",
  "Liniennetz-Editor · Info":"Liniennetz-Editor · Info",
  "Version 1.2. Editor für Liniennetzpläne im Browser. Alle Daten bleiben auf deinem Rechner.":"Version 1.2. Editor for transit network maps in your browser. All data stays on your computer.",
  "Sprache:":"Language:",
  "Der Editor ist auf Deutsch und Englisch verfügbar, umschaltbar oben rechts. Die Sprache des Plans (Legende, Standardnamen) legst du je Plan unter „Plan-Einstellungen“ fest.":"The editor is available in German and English; switch at the top right. The plan language (key, default names) is set per plan under “Plan settings”.",
  "Fehler gefunden oder eine Idee?":"Found a bug or have an idea?",
  "Bitte melde sie auf GitHub:":"Please report it on GitHub:",
  "Fehler melden oder Funktion vorschlagen":"Report a bug or suggest a feature",
  "Hilfreich sind die Schritte zum Nachstellen und möglichst eine Projektdatei oder ein Screenshot (bitte ohne personenbezogene Daten).":"Helpful are the steps to reproduce and, if possible, a project file or a screenshot (please without personal data).",
  "Hinweis zu KI:":"Note on AI:",
  "Dieses Programm wurde mit Unterstützung von KI (Claude von Anthropic) entwickelt und vom Autor geprüft und getestet.":"This program was developed with the support of AI (Claude by Anthropic) and reviewed and tested by the author.",
  "Quellcode auf GitHub":"Source code on GitHub","Lizenz: MIT":"Licence: MIT",

  /* Assistent */
  "Haltestellen setzen, Linien zuordnen – den Rest zeichnet das Programm.":"Place stops, assign lines – the program draws the rest.",
  "Neues Projekt":"New project","Datei öffnen…":"Open file…","Zuletzt verwendet":"Recently used","Noch keine Dateien.":"No files yet.",
  "Assistent schließen":"Close wizard",
  "Schritt 1 von 2 · Planeinstellungen":"Step 1 of 2 · Plan settings","Schritt 2 von 2 · Entwurf":"Step 2 of 2 · Design",
  "Plansprache":"Plan language","Seitenformat":"Page format","Ausrichtung":"Orientation",
  "Spalten (Kästchen)":"Columns (squares)",
  "Bei A4/A3 ergeben sich die Zeilen aus den Spalten.":"For A4/A3 the rows follow from the columns.",
  "Vorschau: Haltestellen, Linienstärken, Schrift":"Preview: stops, line thicknesses, font",
  "Haltestellensymbol":"Stop symbol","Stärke „{name}“":"Thickness “{name}”",
  "Schriftart (alle Textvorlagen)":"Font (all text styles)","Entwurf aus Datei laden…":"Load design from file…",

  /* Linien-Dialog */
  "Linien bearbeiten":"Edit lines","Linie hinzufügen":"Add line","Linie {n}":"Line {n}","Alle einblenden":"Show all",
  "Pille":"Pill","Rechteck":"Rectangle","Ringlinie":"Loop line","Ebene (höher = oben)":"Layer (higher = on top)",
  "Nur diese zeigen":"Show only this","Linie löschen":"Delete line","für Export markieren":"mark for export",
  "im Editor sichtbar":"visible in editor","Streckentext (leer = automatisch)":"Route text (empty = automatic)",
  "Ast {n}":"Branch {n}","Stamm":"Trunk","folgt keiner Linie":"follows no line","folgt {name}":"follows {name}",
  "Ast löschen":"Delete branch","Halt anhängen…":"Append stop…","Ast / Teilstück hinzufügen":"Add branch / section",
  "Halt / zeitweise / Durchfahrt":"Stop / temporary / pass-through","Richtungshalt":"Direction-only stop",
  "Zwischenhalt in Linienübersicht":"Intermediate stop in line overview",
  "Badge an Endhaltestelle umrandet (Linienfarbe, weiß gefüllt)":"Badge at terminal stop outlined (line colour, white fill)",
  "Standort":"Location","Standort dieses Halts":"Location of this call",
  "● Halt · ◐ zeitweise · ○ Durchfahrt · → ← Richtungshalt · ⚑ Zwischenhalt der Übersicht · Halte per Ziehen umsortieren. Ebene: Wo sich Linien überlagern, liegt die Linie mit der höheren Zahl oben (bei gleicher Zahl die weiter unten in der Liste).":"● stop · ◐ temporary · ○ pass-through · → ← direction-only stop · ⚑ intermediate stop of the overview · drag stops to reorder. Layer: where lines overlap, the line with the higher number is on top (with equal numbers, the one further down the list).",

  /* Prüfung */
  "Prüfung ({n})":"Check ({n})","Keine Auffälligkeiten.":"No issues found.",
  "{name}: keiner Linie zugeordnet":"{name}: not assigned to any line","{name}: nicht platziert":"{name}: not placed",
  "{name}: ein Standort ist nicht gesetzt":"{name}: one location is not placed","{names}: gleiche Position":"{names}: same position",
  "{name}: weniger als 2 platzierte Halte":"{name}: fewer than 2 placed stops",
  "{a} und {b}: Beschriftungen überlappen":"{a} and {b}: labels overlap","{a}: Beschriftung liegt auf {b}":"{a}: label covers {b}",

  /* Haltestellen-Dialog */
  "Haltestellen und Wegpunkte":"Stops and waypoints","Neuer Name":"New name","Haltestelle":"Stop","Neue Haltestelle":"New stop",
  "Haltestelle wählen (danach auf den Plan klicken zum Setzen)":"Select stop (then click on the plan to place it)",
  "Name (Enter = Zeilenumbruch, mitten im Wort mit automatischem Bindestrich)":"Name (Enter = line break, mid-word with automatic hyphen)",
  "Textabstand (Linien)":"Text distance (lines)","Linienbadges":"Line badges","wie global":"as global",
  "unter dem Namen":"below the name","über dem Namen":"above the name","Namenshinterlegung":"Name background",
  "wie Plan-Standard":"as plan default","Anmerkung (Fußnote)":"Note (footnote)",
  "Standort aufsplitten":"Split location","Standort {n}":"Location {n}","Haltestelle löschen":"Delete stop",
  "Linienbadges an dieser Haltestelle (an Endhaltestellen automatisch)":"Line badges at this stop (automatic at terminal stops)",
  "umrandet (Linienfarbe, weiß gefüllt)":"outlined (line colour, white fill)","Linienbadge hinzufügen":"Add line badge",

  /* Plan-Einstellungen */
  "Plan-Einstellungen":"Plan settings","Texte":"Texts",
  "Die Plansprache bestimmt Legendentexte und Standardnamen neuer Elemente. Bereits vorhandene Texte bleiben unverändert.":"The plan language determines key texts and default names of new elements. Existing texts stay unchanged.",
  "Fußzeile / Quelle":"Footer / source","Seite und Raster":"Page and grid","PNG-Auflösung":"PNG resolution","Rahmen um den Plan":"Frame around the plan",
  "Titel auf dem Plan":"Title on the plan","Position in Rasterkästchen.":"Position in grid squares.","Titel anzeigen":"Show title",
  "Legende und Linienübersicht":"Key and line overview","Legende anzeigen":"Show key","Linienübersicht anzeigen":"Show line overview",
  "Zweisprachige Überschriften":"Bilingual headings",
  "Linienübersicht unabhängig von der Legende platzieren":"Place line overview independently of the key",
  "Übersicht: Spalte":"Overview: column","Übersicht: Zeile":"Overview: row",
  "Linien und Linienbündel":"Lines and line bundles","Linienbündel":"Line bundles",
  "zentriert (wie bisher)":"centred (as before)","geradlinig bevorzugen":"prefer straight",
  "Max. Abweichung von der Rasterlinie":"Max. deviation from the grid line",
  "0,5 Spuren":"0.5 lanes","1 Spur":"1 lane","1,5 Spuren":"1.5 lanes","2 Spuren":"2 lanes","3 Spuren":"3 lanes","unbegrenzt":"unlimited",
  "Überlagerte Linien mit weißem Rahmen abgrenzen (die oben liegende Linie trennt sich sichtbar von der unteren; Ebene je Linie unter „Linien bearbeiten“)":"Separate overlapping lines with a white outline (the top line is visibly set apart from the one below; layer per line under “Edit lines”)",
  "Linien in Legende und Übersicht nach Wichtigkeit sortieren":"Sort lines in key and overview by importance",
  "Haltestellenbeschriftung und Linienbadges":"Stop labels and line badges",
  "Hinterlegung der Haltestellennamen (weiß, Deckkraft): {n} %":"Stop name background (white, opacity): {n} %",
  "Stärke für den ganzen Plan; 0 % = keine Hinterlegung. Ob ein Name hinterlegt wird, lässt sich je Haltestelle festlegen.":"Strength for the whole plan; 0 % = no background. Whether a name gets a background can be set per stop.",
  "Standardmäßig alle Haltestellennamen hinterlegen (je Haltestelle änderbar)":"Add a background to all stop names by default (changeable per stop)",
  "Badges pro Zeile (Endstationen)":"Badges per row (terminal stops)",
  "Linienbadges unter dem Haltestellennamen (global, alle Ausrichtungen)":"Line badges below the stop name (global, all alignments)",
  "Name und Badges zur Haltestelle zentrieren (links/rechts)":"Centre name and badges on the stop (left/right)",
  "Zeichenobjekte":"Drawing objects",
  "Alle Flächen in den Hintergrund (hinter alle anderen Zeichenobjekte)":"Send all areas to the background (behind all other drawing objects)",

  /* Entwurf-Dialog */
  "Kontur":"Outline","Konturfarbe":"Outline colour","Füllung":"Fill","Verbindung aufgesplittet":"Split connection","Umrandung zeitweise":"Outline, temporary",
  "Kategorie hinzufügen":"Add category","Neue Kategorie":"New category","Schrift":"Font","Neue Textvorlage…":"New text style…",
  "Name der neuen Textvorlage (z. B. Landesname groß):":"Name of the new text style (e.g. state name, large):",
  "Fläche":"Area","Zeichenstil hinzufügen":"Add drawing style","Neuer Stil":"New style",
  "Zweite Sprache: {k}":"Second language: {k}",
  "Strichstärke":"Line thickness","Pfeilspitze (Größe)":"Arrowhead (size)","Abstand zur Linie (px)":"Distance to line (px)",
  "Farbe der ersten Linie übernehmen":"Use colour of the first line",
  "Haltestellensymbol":"Stop symbol","Kategorien":"Categories","Textvorlagen":"Text styles","Zeichenstile":"Drawing styles",
  "Legendentexte":"Key texts","Astanmerkung":"Branch annotation",

  /* Zeichnen */
  "Einfügen":"Insert","Bearbeiten":"Edit","sperren":"lock","Freier Text":"Free text","Erklärung":"Explanation",
  "Bild einfügen…":"Insert image…","– Objekt wählen –":"– select object –","Objekt ({n} Punkte)":"Object ({n} points)",
  "Text: {text}":"Text: {text}","Anm.: {text}":"Note: {text}","Bild: {name}":"Image: {name}",
  "Eigenschaften…":"Properties…","Eigenschaften":"Properties",
  "Nichts gewählt. Klicke ein Objekt im Plan an oder wähle es in der Liste.":"Nothing selected. Click an object in the plan or choose it from the list.",
  "Stil":"Style","laut Stil":"as per style","Pfeil am Ende":"Arrow at end","nur 0°/45°/90°":"only 0°/45°/90°",
  "In den Hintergrund (hinter alle anderen Zeichenobjekte)":"To the background (behind all other drawing objects)",
  "Nicht in der Legende":"Not in the key",
  "Beschriftung der Pfeilspitze (Enter = Zeilenumbruch)":"Arrowhead label (Enter = line break)",
  "Beschriftung {n}":"Label {n}","Vorlage":"Style","Lage":"Placement","auf der Linie":"on the line",
  "rechts (in Zeichenrichtung)":"right (in drawing direction)","links (in Zeichenrichtung)":"left (in drawing direction)",
  "Mitte der Fläche":"centre of the area","Startposition (% der Länge)":"Start position (% of length)",
  "Wiederholen alle … Kästchen (0 = nicht)":"Repeat every … squares (0 = no)","Drehung (°)":"Rotation (°)",
  "Beschriftung hinzufügen":"Add label","Weiterzeichnen":"Continue drawing","Letzten Punkt löschen":"Delete last point",
  "Rechtsbündig":"Right-aligned","X (Kästchen)":"X (squares)","Y (Kästchen)":"Y (squares)",
  "Seitenverhältnis frei":"Free aspect ratio","Ebene":"Layer",
  "Hintergrund (hinter dem Netz)":"Background (behind the network)","Vordergrund (vor dem Netz)":"Foreground (in front of the network)",
  "Im Plan: blauer Punkt oben links verschiebt, weißer Punkt unten rechts ändert die Größe.":"In the plan: the blue dot at the top left moves the image, the white dot at the bottom right resizes it.",

  /* Verbindungsmenü */
  "Verlauf: rechtwinklig":"Routing: right-angle","Verlauf: schräg":"Routing: diagonal","Knick umlegen":"Flip bend",
  "Gerade weiterführen: an":"Continue straight: on","Gerade weiterführen: aus":"Continue straight: off",
  "Abzweigung: Die Linien dieses Astes laufen ab hier ohne Knick geradeaus weiter, auch wenn das Bündel dadurch nicht mehr mittig liegt. Bei mehreren Ästen kann jeder einzeln markiert werden.":"Fork: the lines of this branch continue straight from here without a bend, even if the bundle is then no longer centred. With several branches, each can be marked individually.",
  "Ast mit: {lines}":"Branch with: {lines}",
  "Linienbadges dieses Astes entfernen":"Remove line badges of this branch","Linienbadges auf diesen Ast setzen":"Place line badges on this branch",
  "Badge-Gruppen auf diesem Ast:":"Badge groups on this branch:",
  "Bei langen Ästen mit vielen Halten: mehrere Gruppen werden gleichmäßig verteilt.":"For long branches with many stops: several groups are distributed evenly.",
  "Abstand der Gruppen:":"Spacing of the groups:","{n} Kästchen":"{n} squares","automatisch":"automatic","Automatisch":"Automatic",
  "Einzelne Badges entfernen (×) oder wieder anzeigen (+)":"Remove individual badges (×) or show them again (+)",
  "Badge wieder anzeigen":"Show badge again","Badge entfernen":"Remove badge",
  "Reihenfolge (Richtung {a} → {b})":"Order (direction {a} → {b})",
  "Kopplung (Züge fahren zusammen)":"Coupling (trains run together)","entfernen":"remove","markieren":"mark",

  /* Plan-Standardnamen (Plansprache) */
  "Häufig bedient":"Frequent service","Selten bedient":"Infrequent service",
  "Fluss":"River","Ländergrenze":"State border","Bahnstrecke (nicht bedient)":"Railway line (no service)",
  "Liniennetz":"Transit network","Regionalverkehr":"Regional services","(Ringlinie)":"(loop line)",

  /* Legendentexte */
  "Legende":"Key","Linienübersicht":"List of lines","Anmerkungen":"Notes",
  "Haltestelle von allen Linien bedient":"Stop served by all lines",
  "Haltestelle nur von den markierten Linien bedient":"Stop served only by the marked lines",
  "Haltestelle von allen Linien nur in Pfeilrichtung bedient":"Stop served by all lines in the direction of the arrow only",
  "Haltestelle von den markierten Linien nur in Pfeilrichtung bedient":"Stop served by the marked lines in the direction of the arrow only",
  "Zeitweise Bedienung":"Temporary service",
  "Kopplung (Züge fahren zusammen, Flügelung)":"Coupling (trains run together, portion working)",

  /* Textvorlagen */
  "Station normal":"Stop","Endstation":"Terminus","Überschrift 1":"Heading 1","Überschrift 2":"Heading 2",
  "Normaler Text und Legende":"Normal text and key","Übersetzung der Legendenüberschriften":"Translation of key headings",
  "Gewässerbeschriftung":"Water label","Gebietsbeschriftung (Ländernamen)":"Area label (state names)",
  "Text im Linienbadge":"Text in line badge","Legendentext":"Key text","Pfeilspitzenbeschriftung":"Arrowhead label"
};