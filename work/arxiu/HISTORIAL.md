# Historial i validacions de Relleu Obert

## RO-045 — Mapa ampliable

2026-12-19 · v0.25.23. «Amplia el mapa» trasllada el mapa, la cerca, el gir i l’escala a una finestra gran, a pantalla completa en mòbil. Tornar al taller, tancar o prémer Esc conserva els canvis. Obrir la finestra i tancar-la sense editar manté també el zoom de context. Es respecta la preferència de moviment reduït.

Comprovació local amb tessel·les de fons simulades i dades de terreny de l’Eixample desades. A 1280 × 720, el mapa passa de 269 × 202 a 1198 × 516 píxels. Revisió a 1536 × 864 i en vista mòbil vertical i horitzontal. S’han comprovat coordenades, resultats de cerca i Esc, roda, gir, escala, canvi de mida i retorn al taller. El retall girat a 10° i el panoràmic de 500 × 100 km a 45° conserven els valors de l’esborrany. Amb la maqueta carregada, obrir i tancar manté el model vigent. Desplaçar el mapa requereix generar-lo explícitament. Compilació local i 90 proves correctes.

## RO-068 — Rengleres d’arbres ornamentals

2026-12-19 · v0.25.22. A «Arbre individual», un clic selecciona la capçada i arrossegar-la mou l’arbre. La previsualització és transitòria. El gest conserva la capçada original i calcula la nova cota del peu. L’arbre desplaçat queda independent i la renglera conserva el buit. La retirada i la plantació formen una única acció per desfer. La plantilla local conserva les dimensions en metres.

Al visor de l’Eixample, una renglera de 18 ha quedat amb 17 arbres i un d’independent sobre la cruïlla. Comprovats Esc i destí fora de la peça. Per marge de memòria s’ha repetit la prova sense edificis per verificar dos moviments successius, desfer-los i eliminar l’arbre. Compilació local i 130 proves correctes. Sense exportar ni laminar.

2026-12-19 · v0.25.21. Selecció des del desplegable o tocant la capçada, dos tiradors i separació editable amb previsualització. «Arbre individual» permet seleccionar i eliminar un arbre o plantar-ne un sobre un camí, a la cota del paviment. Es mantenen les exclusions d’aigua, edificis i vores. Cada edició es desfà en un gest. Les plantilles locals guarden els extrems, la separació i les baixes per posició dins la renglera. Per a les anteriors, s’infereixen els extrems i la separació dels arbres desats.

Al visor local de l’Eixample s’han provat els dos tiradors i el canvi de separació (de 18 a 5 arbres en escurçar la línia i passar de 10 a 20 m), cancel·lar, desfer, eliminar-ne un, reobrir la renglera amb el buit i plantar i retirar un arbre a la cruïlla. Revisió a 1280 × 720 i 1536 × 864. Han passat 126 proves i la compilació local. Pendent de validació al laminador.

2026-12-19 · v0.25.20. Vegetació → Renglera al Model complet. El primer clic fixa l’inici i el segon confirma els punts de la previsualització semitransparent. Clic dret, Esc o el botó de cancel·lació abandonen el traçat. Separació inicial de 10 m, ajustable entre 6 i 20 m amb un mínim de 0,3 mm a la peça. El peu evita vies, aigua i edificis. La capçada, més petita que al bosc, pot tocar una façana. Les interrupcions mantenen la separació del traçat original.

Controls locals a l’Eixample de Barcelona, centre 41.3915, 2.1645, retall de 300 × 300 m a 1:2.000 amb OpenFreeMap i Mapzen. Al motor, 12 arbres previstos i 12 aplicats, una capçada a la façana, cap centre dins una calçada o edifici i la mateixa malla del terreny. En un altre traçat al navegador, 18 previstos i 18 aplicats. S’han comprovat cancel·lació i desfer en un sol gest a 1280 × 720 i 1536 × 864. La plantilla local i l’esborrany conserven els punts. Els enllaços compartits exclouen els traços manuals. Han passat 119 proves i la compilació local. Sense exportar ni laminar.

## RO-067 — Fonts internacionals d’edificis

2026-12-19 · v0.25.19. [Selecció automàtica i criteris d’altura](../../SOURCES.md#fonts-internacionals-dedificis-v02519). S’han consultat els serveis de l’IGN, del Govern d’Andorra i de Lisboa amb resposta GeoJSON accessible des del navegador. La consulta gran de París va retornar 1.455 identificadors únics en dues pàgines, 1.334 amb altura pròpia. La BTA i Edificado no donen cap altura relativa directament.

Controls del motor amb dades reals, 400 × 400 m, peça de 150 mm, resolució 24, exageració ×1, sense arbres. El canvi de font ha conservat la malla de terreny als quatre retalls. Les dues columnes de volums compten fragments generats després del retall. Les altures fan referència als contorns oficials consultats abans del retall final.

| Retall i centre | Volums OSM | Volums amb tria automàtica | Alçades |
|---|---:|---:|---|
| París 48.852, 2.3425 | 405 | 393 | 387 contorns, 339 IGN, 3 per plantes, 18 OpenFreeMap i 27 per defecte |
| Andorra la Vella 42.5065, 1.52 | 107 | 614 | 602 contorns, 3 OpenFreeMap, 22 Microsoft i 577 per defecte |
| Lisboa 38.7105, −9.1375 | 409 | 407 | 412 contorns, 339 OpenFreeMap i 73 per defecte |
| Porto 41.146, −8.613 | 957 | 964 | 11 deteccions complementàries amb altura estimada |

Microsoft aporta 7.369 deteccions a Andorra i 5.780.566 a Portugal. Després de quantificar a decímetres, 7.209 i 209.495 tenen altura positiva respectivament. S’han descodificat i verificat els límits dels 911 blocs dels tres països, 135.681.282 bytes en total. Els blocs nous ocupen 85.494.547 bytes. Han passat 160 proves locals, la compilació i la revisió del selector a 1280 × 720, inclosa la tria manual i el retorn a automàtica. Pendent de validació visual de l’usuari. Sense exportar 3MF.

2026-12-19 · v0.25.18. No s’ha localitzat cap servei obert equivalent al Catastre per a Tetuan. La tessel·la 0d1 de Google Open Buildings v3 no aporta petjades al centre consultat. Els PMTiles d’inspecció d’Overture no tenen garanties de producció. La [distribució de Microsoft del Marroc](../../SOURCES.md#petjades-complementàries-del-marroc-v02518) té 98 particions originals, 3.360.484 deteccions i cap altura positiva. Els 370 blocs es descodifiquen amb els límits correctes. Ocupen 50.186.735 bytes en total. El bloc dels tres controls ocupa 316.070 bytes.

Controls locals de 500 × 500 m amb OpenFreeMap del 14 de desembre, elevació Mapzen, peça de 150 mm, resolució 24 i exageració ×1. El canvi de font conserva el mateix terreny. Es compten volums generats, no immobles reals.

| Retall aproximat | Centre | OSM | OSM + Microsoft |
|---|---|---:|---:|
| Medina | 35.5726, −5.3625 | 144 | 261 |
| Mohammed V | 35.5707, −5.3730 | 325 | 364 |
| Sector oest | 35.5710, −5.3820 | 101 | 201 |

El recompte de deteccions complementàries es fa abans del retall final de la malla i pot diferir dels volums. En una consulta de 3 × 3 km al centre (35.572, −5.371) s’han conservat 4.679 de 5.887 deteccions. Aquesta prova gran és de dades, sense generar malla. Pendent de revisió visual de l’usuari sobre el seu retall exacte. No s’han exportat 3MF.

Han passat 98 proves de fonts, edificis, recuperació, enllaços, idiomes, historial i analítica, i la compilació local. Selector revisat a 1280 × 720 abans i després, amb canvi de Tetuan a Barcelona. La prova d’altures queda limitada al valor supletori perquè les dades marroquines no n’inclouen.

## RO-066 — Recuperar una impressió interrompuda

2026-12-18 · v0.25.17. «Tria peces al visor» permet descartar o recuperar cada conjunt per clic, toc o llista numerada. La tria preval sobre el filtre fins a restablir-la, sortir del mode manual o canviar la cota, l’escala o el model. En una prova local al navegador s’han descartat les 305 peces del tall de 17,64 mm i s’han seleccionat les dues muntanyes des de la vista superior. Els quatre STL coincideixen byte per byte amb el ZIP anterior del filtre de 10 mm². Pendent d’encaix físic.

2026-12-18 · v0.25.16. «Descarta peces petites aïllades» és opcional. Després del tall, el recuperador agrupa els volums units en 3D entre tots els materials. Mesura en mm² la unió de les bases de cada conjunt a l’escala d’impressió. El llindar inicial de 10 mm² es pot variar sense tornar a tallar. La previsualització i la descàrrega utilitzen la mateixa selecció. Les peces soltes sense contacte amb la base també es descarten amb el filtre actiu.

**Comprovació local.** A 17,64 mm, el filtre conserva dos conjunts de 3.827,13 i 492,53 mm² i en descarta 303. El tercer fa 6,29 mm². Els quatre STL exportats des del navegador coincideixen byte per byte amb els del motor i s’han comprovat les arestes del resultat. La prova visual 3D i l’exportació al navegador s’han fet per separat per limitar el consum de memòria. La connexió geomètrica no garanteix que el laminador conservi totes les unions fines.

2026-12-18 · v0.25.15. El recuperador llegeix localment el `.gcode` o les plaques laminades d’un `.gcode.3mf`. La primera capa és la 1. S’utilitza la Z declarada a cada canvi de capa, sense comptar salts del broquet, purgues ni gruixos nominals. Les plaques múltiples requereixen tria explícita. Si l’alçada total difereix en més d’una capa, cal revisar l’escala i els fitxers. Aquesta comprovació no pot identificar dues maquetes diferents amb la mateixa alçada. Si falten les marques compatibles o es detecta una bassa, desplaçament Z o impressió seqüencial, cal mesurar a mà. Es tornen a laminar els STL retallats i el G-code original queda intacte.

**Comprovació local.** En una placa de 186 capes amb primera capa de 0,20 mm i la resta de 0,16 mm, el tall de la capa 110 i el manual a 17,64 mm produeixen quatre STL idèntics byte per byte. Proves de gruix variable, numeració, diverses plaques, errors, escala i descàrrega. Revisió del navegador a 1.280 × 720 i 390 × 844. Queden pendents el laminat de la reparació i la prova física.

2026-12-18 · v0.25.14. A «Extres → Recupera una impressió» es poden obrir els STL d’una placa o el ZIP corresponent, indicar l’alçada impresa i descarregar la peça superior. El formulari demana mil·límetres reals des de la base fins a l’última capa completa. Si la peça es va reescalar uniformement, cal indicar el percentatge original i laminar la reparació al 100 %. Queden fora d’abast les rotacions que canvien l’eix vertical, les deformacions i les escales diferents per eix.

El visor retalla visualment la malla en directe. En descarregar, el procés local conserva els triangles superiors, talla les cares que travessen el pla, triangula les illes amb les seves obertures i comprova les arestes orientades. Tots els materials es traslladen amb el mateix origen vertical. Els que queden sota el tall s’ometen. El límit per placa és de 150 MiB, 32 STL i 3 milions de triangles, amb un màxim de 400.000 punts de tall per material. En exportacions dividides cal obrir el ZIP interior d’una sola placa.

Els STL de Relleu Obert no inclouen la geolocalització. Els ZIP compatibles contenen `provenance.json` amb els ajustos del retall. Es pot obrir també tot sol. La regeneració al taller consulta les fonts actuals, recalcula el zoom del mapa i exclou les edicions manuals. El tall directe conserva la geometria que es va exportar. Els nous ZIP afegeixen els talls manuals a la procedència.

**Comprovació local.** Proves amb caixes, illes, una obertura, pendents, materials a diferents cotes, escala, STL de text i binaris, ZIP i errors. Els quatre STL originals de Stromboli s’han tallat a 4,35, 5, 15, 23,54 i 30,22 mm. A 15 mm queden 20,89 mm i tres materials. Revisió del visor a 1.280 × 720, 1.550 × 855 i 390 × 844, amb descàrrega i reobertura del ZIP. El JSON antic recupera el retall de 5.920 m en una peça de 20 × 20 cm.

**Pendent de validació física.** En contorns amb parets coincidents poden quedar triangles de superfície nul·la al pla del tall. La comprovació de tancament no garanteix la interpretació del laminador. Revisar la primera capa, l’alineació de materials, els possibles cims separats i l’encaix en sec abans d’enganxar.

## RO-065 — Rendiment del motor

2026-12-18 · v0.25.13. El motor preselecciona els obstacles de cada pilar i els contorns que poden solapar-se amb un tram de calçada. Manté la intersecció de polígons quan hi pot haver un contacte ambigu. Evita retallar els triangles interiors contra el rectangle de la peça, reutilitza la màscara verda i munta els paviments i els suports amb menys còpies.

Comparació amb `0bb128c` (v0.25.12). Medianes de tres processos Node 24 per lloc i versió, amb les mateixes dades locals descrites a continuació. Model complet de 150 × 150 mm, detall Equilibrat (64), exageració ×1,5, densitat 2,5, perfils suaus i túnels. Sense descàrregues, visor ni laminació. Els temps parcials corresponen a fases seleccionades de la generació.

| Retall | Pla de vies (ms) | Malla regional (ms) | Pilars (ms) | Unió de sòlids dels ponts (ms) | Generació (ms) | Pic del procés (MiB) |
|---|---:|---:|---:|---:|---:|---:|
| Nus del Llobregat, 1 km | 1.273 → 505 | 5.074 → 4.197 | 2.276 → 150 | 213 → 206 | 11.760 → 7.366 | 228 → 216 |
| Rajadell, 1,5 km | 1.897 → 742 | 6.010 → 5.040 | 157 → 25 | 221 → 192 | 12.265 → 8.907 | 273 → 255 |

En les dotze execucions coincideixen, per lloc, les empremtes de vèrtexs i cares de les vies, del terreny inicial, del model per capes, de l’agrupació en un material i de l’edició amb pinzell. També coincideixen els registres de perfils, connexions, pilars i omissions. El Llobregat conserva 749.352 triangles, 29 estructures, 43 pilars i 50 enllaços. Rajadell conserva 803.120 triangles, 4 estructures, 11 pilars i 6 enllaços. Tots dos mantenen dues connexions de boca de túnel.

**Revisió pendent de RO-033 i RO-052.** Les incidències següents també apareixen a la versió de referència. Els identificadors corresponen a aquests retalls.

- Llobregat. Dels vuit extrems sense transició, cinc corresponen a la vora, inclòs l’accés exterior del pont 0023. A `proc-bridge-0004` falta un enllaç suau i una continuació compatible. A `proc-bridge-0028` falta una altra continuació compatible. Els ponts 0003 i 0005 tenen dos components cadascun. Els 0003, 0005, 0006, 0007 i 0009 acumulen set llums de 12,75 a 15,08 mm, per sobre de l’objectiu de 10 mm.
- Rajadell. Dos extrems tallats a la vora, cap altre enllaç omès i cap llum per sobre de l’objectiu. L’estructura `ifc-132561` té 15 components. Cal comprovar-ne el contacte amb la resta del model abans de concloure si hi ha peces soltes.

Reproducció amb `node --max-old-space-size=256 --max-semi-space-size=4 scripts/benchmark-engine.mjs llobregat balanced` i el mateix comandament amb `rajadell balanced`. El camp `transport.review` identifica els extrems a revisar, els components i les llums llargues. Les comparacions de temps són locals i corresponen a aquesta sèrie de proves.

2026-12-18 · v0.25.12. El retall del Model complet preselecciona els polígons i els anells interiors per columna i després per fila. Manté l’ordre original i un marge conservador en els contactes. Si la cel·la retallada conté un sol polígon íntegrament dins d’un triangle, s’estalvia tornar a tallar-lo per la diagonal.

Comparació amb `e81ab24` (v0.25.11). Medianes de tres processos Node 24 per cas i versió, alternant l’ordre. Peces de 150 mm, resolució de control 24, exageració ×1,5, densitat 1. La fase `terrain.surfaces` mesura la primera coberta. La generació inclou els retalls posteriors de vies i edificis, sense xarxa, visor ni laminació.

| Retall | Edificis | Triangles | Superfícies (ms) | Generació (ms) | Pic del procés (MiB) |
|---|---:|---:|---:|---:|---:|
| Rajadell | 16 | 300.640 | 1.249 → 620 | 4.315 → 2.734 | 326 → 326 |
| L’Hospitalet, trama urbana de 600 m | 862 | 157.812 | 949 → 431 | 4.367 → 3.001 | 318 → 310 |
| L’Hospitalet, nus del Llobregat d’1 km | 9 | 272.680 | 698 → 472 | 4.988 → 5.032 | 286 → 361 |

En tots tres casos coincideixen les empremtes de vèrtexs i cares del terreny inicial, del model final per capes, de l’agrupació en un material i de l’edició amb pinzell. Al nus viari el temps total és pràcticament igual i cal vigilar el pic de memòria. La prova independent de graella adaptativa contrasta les malles byte a byte amb el retall exhaustiu.

Reproducció amb `node scripts/benchmark-engine.mjs rajadell`, `hospitalet` o `llobregat`. El primer usa la mostra local. Els altres llegeixen les tessel·les 14/8288/6120 i 14/8285/6121, respectivament, a `output/ro-065/{z}-{x}-{y}.{pbf,webp}` (fora de Git). Fonts de la prova: [OpenFreeMap](https://tiles.openfreemap.org/planet) amb dades © OpenStreetMap, ruta `planet/20261214_190122_pt/{z}/{x}/{y}.pbf` descomprimida, i [Mapterhorn](https://tiles.mapterhorn.com/) amb `{z}/{x}/{y}.webp`. Els informes antics orienten la selecció. Les dades són les mateixes per a les dues versions, sense reproduir les peticions externes d’aquells informes.

Control addicional amb l’argument `balanced`, resolució 64, perfils suaus, túnels, edificis a l’altura de la font i densitat 2,5. Una passada per versió, Node amb `--max-old-space-size=192 --max-semi-space-size=4`. Els temps són orientatius perquè hi havia poca memòria disponible. No s’han de comparar directament amb les medianes anteriors.

| Retall | Triangles | Superfícies (ms) | Generació (ms) |
|---|---:|---:|---:|
| Rajadell | 803.120 | 7.264 → 1.449 | 46.693 → 22.927 |
| L’Hospitalet, trama urbana | 456.590 | 4.834 → 979 | 32.675 → 15.118 |
| L’Hospitalet, nus del Llobregat | 749.352 | 2.522 → 1.076 | 38.048 → 24.918 |

També coincideixen les quatre empremtes de malla de cada retall en detall Equilibrat. Al nus viari el pic del procés en aquesta passada ha baixat de 241 a 225 MiB. La pujada de la prova de resolució 24 no es reprodueix aquí.

2026-12-18 · v0.25.11. Els triangles simples s’extrudeixen directament, les capçades comparteixen la topologia i el pinzell reaprofita l’índex de posicions ocupades. El terreny només retalla les cel·les amb vores i el Relleu pur reutilitza les mostres de la fila anterior. Les agrupacions reserven els buffers finals d’una sola vegada.

Medianes de tres execucions en processos independents amb Node 24, comparades amb la v0.25.10. Repetir amb `node scripts/benchmark-engine.mjs rajadell` o substituir l’últim argument pel cas de la taula. Només Rajadell usa cartografia real local, amb 150 mm de costat i resolució 24. Generació sense descàrrega, visor ni laminació. Pic de memòria resident de tot el procés, incloses l’agrupació i l’edició.

| Cas | Triangles | Generació (ms) | Pinzell de 120 punts (ms) | Pic (MiB) |
|---|---:|---:|---:|---:|
| terrain | 294.912 | 803 → 110 | — | 255 → 106 |
| forest | 748.352 | 1.701 → 106 | 1.701 → 30 | 367 → 143 |
| mixed | 645.760 | 2.011 → 421 | 815 → 23 | 354 → 153 |
| pure | 1.204.152 | 358 → 303 | 112 → 92 | 168 → 175 |
| rajadell | 300.640 | 4.209 → 3.795 | 378 → 15 | 404 → 325 |

Coincideixen les empremtes de vèrtexs i cares per capa, agrupats en un material i després del traç quan s’aplica. El pic de Relleu pur puja 7 MiB en aquesta prova. A Rajadell la fase de superfícies encara triga uns 1.150 ms. El canvi d’edificis transmet al visor totes les capes modificades, incloses les pendents d’una resposta descartada. Els ferrocarrils sense perfil mesurat agrupen vèrtexs consecutius molt propers amb una tolerància màxima de 0,01 mm. Comprovat amb un revolt sintètic i amb el carrilet de la Garrotxa.

## RO-014 — Marc per penjar

2026-12-18 · v0.25.17. La prova física de l’expositor ha revelat massa joc. Les ranures es mantenen. Les papallones de 2,4 mm de gruix admeten de 0 a 0,30 mm de joc en planta per costat, amb passos de 0,01 mm. Es pot descarregar una sola clau. Començar amb una parella de 0,10 mm, reduir si balla i no forçar l’entrada. Si encara falta retenció, estudiar una clau desmuntable amb ales flexibles. La prova amb claus ajustades queda pendent. Per penjar marcs dividits cal reforçar les juntes amb adhesiu.

2026-12-18 · v0.25.11. Les claus de papallona i les pestanyes ocupen el buit dels marcs oberts quan hi caben sense envair el reforç del penjador. Amb pestanyes i placa de 200 mm, un marc obert per a una maqueta de 200 × 200 mm passa de sis plaques a quatre. Pendent de validació física.

2026-12-17 · v0.25.10. El costat útil de la placa determina els talls del marc. Es conserven les ranures, les pestanyes i els angles. El fons dividit requereix 4 mm o més. Les claus de papallona de 2,4 mm s’insereixen pel darrere en buits de 2,6 mm. Les unions dels marcs penjats requereixen adhesiu i una prova de resistència.

L’expositor és horitzontal i ampliable. Les 20 safates de 97,8 × 97,8 mm per a maquetes de 90 mm formen un conjunt de 391,2 × 489 mm. Amb 200 o 220 mm útils, cinc plaques de 198,6 × 198,6 mm inclouen les 62 claus. El ZIP inclou un esquema posterior i una clau independent per a ampliacions. Comprovats els STL, les mides, els allotjaments, les interferències i les vistes d’escriptori i mòbil. Pendent de prova física.

2026-12-17 · v0.25.9. Després de la prova física amb pes descentrat, el marc s’inicia i es restableix amb dues ranures a la mateixa altura. Es conserva la separació entre centres de mitja amplada de la maqueta, així com les opcions d’un sol cargol i de fons sense ranures.

2026-12-16 · v0.25.8. El visor feia servir una càmera ortogràfica fins i tot a «Perspectiva». Ara la vista 3D comença amb una càmera de perspectiva. El commutador conserva l’orientació, el centre i el zoom relatiu. Frontal i Darrere activen la projecció paral·lela. Proves de projecció, proporcions i enquadrament amb marcs quadrats, rectangulars i panoràmics. Revisió local a 1280 × 720, 1440 × 900 i 390 × 844. Sense canvis al sòlid imprimible.

2026-12-16 · v0.25.7. Reprenem el [marc antic](RO-014-IMPLEMENTACIO.md) amb un dissenyador de paret independent. El taller només li passa amplada, alçada, gruix de base i idioma. No s’hi envia la geometria ni la ubicació. El visor dibuixa un relleu sintètic. El marc i les pestanyes comparteixen malla entre previsualització i STL.

- Les mides exteriors sumen la vora i el joc als dos costats. El gruix total suma fons i fondària interior. La finestra deixa 10 mm de suport sota el perímetre centrat i conserva material al voltant dels cargols.
- El penjador té una entrada de 9 mm a baix, un coll de 4,5 mm i 10 mm de recorregut vertical. La cavitat interior comença a 2 mm del dors i té 3,5 mm de profunditat. Fons mínim de 7 mm amb penjador. Amb dos cargols, els centres disten la meitat de l’amplada de la maqueta.
- Les quatre pestanyes planes de 2 mm llisquen en ranures de 10 × 2,4 mm. S’estrenyen cap a la punta per retenir-se per fricció. Cal mesurar la vora real a un quart i tres quarts de l’alçada a cada costat. La fondària interior ha de superar aquest gruix en almenys 5 mm.
- Control local del traspàs de mides, vista posterior, avisos, mòbil i descàrregues. Les proves rellegeixen els STL de les dotze combinacions, comproven la connexió del marc, la separació de les pestanyes i el pas del cargol. Encara no hi ha validació de toleràncies impreses ni de càrrega admissible.

## RO-064

2026-12-14 · v0.25.6. El límit de 16 tessel·les es calcula sobre el retall sense gir. L’envolupant girada es carrega a zoom 14 amb un sostre independent de 64 tessel·les. A 38,79° N i 15,213° E, a 1:30.000 i 45°, les peces de 20 × 20 i 20 × 15 cm passen de 16 a 30 i 25 tessel·les respectivament. Han passat les 16 proves de selecció, escala i historial i la compilació local. Pendent de validació interactiva.

Actualitzat el 2026-11-18. Les entrades validades surten del [backlog actiu](../BACKLOG.md), mantenint identificadors i evidència. Una incidència nova es pot reobrir sense renumerar-la.

## v0.24.16 — Capacitat per al creixement del catàleg

RO-032 coordina amb Open Place Models un pressupost d'índex de 2 MiB. El catàleg actual ocupa 456.963 bytes amb 53 llocs i 77 features; la cua aprovada necessita més marge que els 512 KiB anteriors. El formatador conserva el llindar de compactació de 512 KiB i el fitxer actual és idèntic byte per byte. No es redueixen petjades ni es modifica l'esquema v1. Es mantenen els altres pressupostos de malla, sidecars, candidats i càrregues simultànies.

Les 66 regressions passen amb heap de 256 MiB i el build local és correcte. El carregador accepta un índex declarat de 600 KiB i un flux de 2 MiB exactes, i només demana la malla del retall. Els excessos declarats i transmesos es cancel·len abans de descodificar; el límit separat de 4 MiB de GLB es conserva. El formatador s'ha comprovat amb 634.198 bytes i amb un fitxer superior a 2 MiB, que rebutja sense sobreescriure. La web publicada i CI els revisa l'usuari.

## v0.24.15 — Ponts inclosos en models singulars

RO-032 incorpora una substitució opcional de trams de pont per identificador i àmbit geogràfic, condicionada a l'admissió real de la malla pròpia. Conserva els altres membres d'un agregat, els forats de petjada, els accessos i les parts exteriors de les línies. Els canvis a altura limitada o ocultació recuperen el transport ordinari. Les regressions cobreixen també una malla invàlida i els petits buits que el muntador de ponts podria tornar a unir.

La comprovació de Montjuïc identifica un pont genèric superposat: arriba a 177,338 m al tram curt, mentre el tauler propi és a 176,419 m. La malla final de 93.940 bytes passa tres generacions locals amb MET5/RTT: 220 × 220 mm a 1:3.000 / +10°, 220 × 200 mm a 1:4.000 / −23° i 100 × 110 mm a 1:1.500 / −19°. Els dos casos complets passen 27 peus, nou suports laterals, 38 columnes i 17 raigs de façana; el parcial passa quatre, dos, vuit i onze. La malla es regenera amb SHA idèntic. Es conserven les altres 21 identitats generals i tres columnes de construccions no modelades; només se substitueixen les dues contraparts RTT del castell i el tram de pont verificat.

Sis buits són clars als casos complets i cinc al parcial. El centre de l'arc exterior i el buit sota el tram llevadís tenen separacions residuals de 0–0,142 mm impresos amb aquest terreny, davant dels 4,46 i 5,27 m entre la malla i el DTM fi. Els dos centres es registren com a limitacions de terreny; no es declaren nets o imprimibles. La comprovació conserva el buit de maçoneria i descarta qualsevol altre volum independent superposat. Aquesta versió no modifica el terreny per compensar-ho. [Model i informes](https://github.com/aaronFortuno/open-place-models/tree/main/models/castell-de-montjuic/r1)

Les 65 regressions locals de carregador, catàleg, substitució de transport, ponts, retalls i historial passen amb heap de 256 MiB. Inclouen els marcadors de tall després d'unir continuacions d'altres identificadors, en tots dos ordres. Build local correcte. La revisió al visor, el laminat i la impressió física corresponen a l'usuari.

## v0.24.14 — Terrats conservats als retalls

RO-032 conserva els identificadors de cada cara triangular abans d'importar una malla al motor de retall. El cas real de Santa Maria del Mar reproduïa una elevació artificial del terrat lateral de 31,826 a 34,373 m ASL al retall parcial a 1:1.000. La màscara 2D ja era correcta i conservava els 111,67 m² d'annex nord; el canvi apareixia en reconstruir i tallar el sòlid 3D. La regressió amb l'esborrany anterior a la neteja falla abans de la correcció i passa després, contrastant cinc punts directament sobre els triangles exportats, el tancament i la immutabilitat dels buffers.

Les 19 proves locals de retalls, juntes, cobertura de ponts, catàleg i historial passen amb heap de 256 MiB. Build local correcte. Els tres controls reals de Santa Maria del Mar passen amb la malla neta: 140 × 140 mm a 1:1.000 / +10°, 160 × 140 mm a 1:2.500 / −23° i 65 × 80 mm a 1:1.000 / −19°. Els dos casos complets conserven sis contactes, 49 columnes de superfície, deu raigs de façana i set buits; el parcial conserva quatre, 37, quatre i cap buit de la llista. Quatre punts dels volums generals del nord continuen presents en els tres casos. Només es retiren les dues contraparts RTT dels campanars als casos complets. Queden la revisió de l'usuari, el laminat i la impressió. [Model i informes](https://github.com/aaronFortuno/open-place-models/tree/main/models/santa-maria-del-mar/r1)

## Protocol de memòria ajustat · 2026-11-18

L'usuari autoritza reduir l'exigència de memòria per continuar els models. Les proves individuals o els retalls amb dades carregades poden començar amb 1,25 GiB lliures i heap de 256 MiB; per a suites, builds o heap de 512 MiB es procura un marge inicial de 2 GiB. Es conserva una sola operació pesada i s'atura només la cua pròpia si el marge baixa de 0,75 GiB. Les dues proves especials amb heap de 1.536 MiB mantenen el requisit de 4 GiB. Es treballa per retalls seqüencials i es conserven els resultats parcials. El canvi és del protocol de desenvolupament, sense canvi de versió de l'aplicació.

## v0.24.13 — Conjunts de més de vuit components

RO-032 amplia el carregador de vuit a 32 components del catàleg per retall, amb quatre descàrregues i validacions simultànies i ordre estable. Sant Pau necessita tretze peces amb cotes pròpies sobre un desnivell de més de quinze metres. El mode opcional `replacement.mode: "footprint"` conserva les parts exteriors d'una petjada general encara que el model en cobreixi la majoria; els identificadors i les famílies verificats continuen substituint la contrapart completa.

Les 39 proves específiques de catàleg, edificis, cobertes, aïllament, relleus i historial passen localment el 18 de novembre de 2026. Inclouen tretze càrregues, un màxim de quatre treballadors, ordre estable, límit de 32, reintents, una ala no modelada amb un 80% de solapament i el comportament anterior sense el nou mode. Build local correcte. La primera reconstrucció real amb el mode explícit de petjada serà Santa Maria del Mar; queda pendent d'aquella integració. La revisió de la web publicada i de CI correspon a l'usuari.

Sant Pau passa tres casos locals amb MET5 i RTT: 240 × 260 mm a 1:2.000 / +10°, 200 × 180 mm a 1:3.500 / −23° i un retall parcial de 100 × 120 mm a 1:1.200 / −19°. S'integren tretze peces als casos complets i vuit al parcial. Els casos complets passen 50 contactes de fonament, 88 columnes de coberta, 37 raigs de façana i tres buits; el parcial passa 19, 28, 13 i dos respectivament. Es conserven les fonts veïnes, inclosa `icgc-1518054` al context ampli. Es retiren les catorze contraparts RTT i un fragment vectorial duplicat de Puríssima de 3,911 m², comprovat per polígon i sense convertir l'identificador agrupat en una substitució global. Malles de material tancades, límit de 5 m i ocultació correctes. Queden la revisió visual, el laminat i la impressió de l'usuari. [Model, diagnosi i informes](https://github.com/aaronFortuno/open-place-models/tree/main/models/recinte-modernista-sant-pau/r1)

## v0.24.12 — Substitució parcial de mançanes

RO-032 detecta a La Pedrera una petjada RTT que agrupa tota la mançana: `icgc-1518230` cobreix el 99,43% del monument, que només ocupa el 12,38% de la petjada general. La v0.24.11 conserva aquesta extrusió i el control real falla perquè tapa el primer pati. La v0.24.12 retalla només l'envolupant del model, inclosos els seus patis. La proporció per considerar una petjada com a edifici propi es calcula abans del retall de la maqueta. Les substitucions per identificadors verificats i les façanes excavades mantenen la seva política.

Proves locals del 18 de novembre de 2026 amb La Pedrera r1, MET5 i RTT: 140 × 140 mm a 1:1.000 / +10°, 160 × 140 mm a 1:2.500 / −23° i un retall parcial de 65 × 65 mm a 1:1.000 / −19°. Els quatre buits continuen oberts entre 45 i 80 m ASL. Tres columnes de coberta baixa coincideixen amb la malla original, sense el sostre pla de la mançana al damunt; al retall parcial se'n conserven dues. Els quatre contactes amb terreny passen als retalls complets i dos al parcial. La comparació amb el catàleg desactivat conserva els tres identificadors generals, inclosa la mançana retallada. També passen l'auditoria de materials, el límit de 5 m i els edificis ocults.

La suite específica de catàleg, edificis i relleus passa 32 casos, inclosos els controls de pati tallat a la vora i veí unit a la mateixa petjada. Build local correcte. Queden la revisió visual de l'usuari, el laminat i la impressió; el control del navegador d'aquest torn s'ha aturat perquè no podia determinar l'URL actual. [Model i informes](https://github.com/aaronFortuno/open-place-models/tree/main/models/la-pedrera-casa-mila/r1)

## v0.23.55 — Visita guiada validada

L’usuari dona la visita guiada per bona el 2026-11-12. Les versions 0.23.52 a 0.23.55 separen les eines del visor, incorporen la benvinguda interactiva, permeten reobrir la visita i hi inclouen Eines i els controls del visor. Els camps numèrics apliquen els canvis en acabar l’edició i canviar el retall manté la generació manual. Queda la prova del taller amb una persona nova. [RO-058](../BACKLOG.md#ro-058--auditoria-del-taller-abans-de-la-v024)

## v0.23.46 — Traçat ferroviari del catàleg

RO-050 utilitza una rasant ferroviària del catàleg compartida per la via de superfície, els taulers i el paviment dels túnels. S’han comprovat les dues boques del Roc del Dui, els ponts del Roc Roig i dels Tres Molins, la Fontnegra i l’arribada a Núria amb els dos ramals d’estació. Les obertures i cotes són estimades. Queden la revisió al visor de l’usuari i el laminat. [Model, fonts i controls](https://github.com/aaronFortuno/open-place-models/blob/main/models/cremallera-de-nuria/r1/README.md)

## v0.23.45 — Torres de pont a la capa ICGC

RO-046 valida el Pont Vell de Besalú amb MET5 a 1:850 (+8°), 1:1.600 (−14°) i amb un retall parcial a 1:1.100 (+19°). Els dos retalls complets mantenen oberts els set arcs i els dos portals, i la malla del pont substitueix la versió procedimental. El control amb els edificis de l’ICGC conserva els edificis veïns i elimina el volum duplicat del portal de la vila. [Model i fonts](https://github.com/aaronFortuno/open-place-models/blob/main/models/pont-vell-besalu/r1/README.md)

## v0.23.39 — Al-Khazneh al cingle

RO-035 integra la façana de Petra com a part del terreny. El control a 1:500 omet la petjada genèrica d’Al-Khazneh i conserva l’edifici veí. El retall girat 27° a 1:1.000 conserva la façana amb els edificis desactivats. Un segon retall a 1:1.000, girat −25°, talla un costat de la façana. Els tres retalls mantenen lliure la porta i donen malles tancades. La cota de la plaça i la forma del cingle són aproximades. Queden la revisió de l’usuari i el laminat. [Fonts i revisió](https://github.com/aaronFortuno/open-place-models/blob/main/models/petra-treasury/r1/README.md)

## v0.23.38 — Rasant ferroviària independent

RO-050 uneix els fragments compatibles i estima un pendent constant entre els extrems de cada eix de superfície. El tall i el reblert conserven la secció plana encara que es canviï el perfil de les carreteres. Al pas a nivell el material ferroviari preval a la intersecció. Si la secció ferroviària es plega o el sòlid no passa la comprovació, es conserva el terreny i s’anota el tram omès.

Control de vessant amb clot, ressalt i carretera transversal. Retall de la via del Bages centrat a 41,724° N, 1,788° E, a 400 i 800 m, amb les dades locals, la capa viària filtrada i detall reduït. Els dos retalls generen la via sense omissions i la seva malla passa l’auditoria. Queda comprovar al visor i al laminador els enllaços reals amb ponts i túnels i l’aspecte dels creuaments. [Controls inicials](RO-050-FERROCARRILS.md)

## v0.23.37 — Balma de Can Solà

RO-035 prova la primera balma oberta al vessant a Open Place Models. La cavitat local es conserva al retall de l’usuari i en dos retalls girats. El motor elimina els residus coplanars de les juntes de material abans d’excavar. L’usuari valida la càrrega i la fidelitat visual de la reconstrucció aproximada. Queda el laminat. Open Place Models documenta un primer lot de cinc cavitats catalanes. [Fonts i controls](../RELLEU-ROCOS.md#balma-de-can-solà) · [Cua de modelatge](https://github.com/aaronFortuno/open-place-models/blob/main/CAVITY-QUEUE.md)

## Tancament de RO-053 i RO-056 · 2026-11-08

### RO-053 — Flux de treball per etapes

L’usuari dona el flux per bo. El disseny queda arxivat i l’informe de mesures conserva el control d’Amsterdam de 10 × 10 cm. Les proves d’altres dispositius, el contrast de les guies al bosc i l’optimització d’Amsterdam a 25 × 25 cm es poden reprendre si apareix una incidència concreta. [Flux](RO-053-UX.md) · [Mesures](../RO-053-TEMPS.md)

### RO-056 — Base, talls i plaques

L’usuari dona la línia per tancada. Queden validats al laminador el projecte de quatre plaques de Tamariu i el cupó de dues plaques desiguals. La placa de referència del 3MF multiplaca fa 256 × 256 mm. Els perfils d’impressora i els avisos específics queden com a millora futura. [Resultats](../RO-024-RESULTATS.md#cupó-amb-talls-desiguals)

## Reordenació de la documentació · 2026-11-08

El [backlog actiu](../BACKLOG.md) conserva les tasques amb passos pendents. Els [ajornaments i les idees](AJORNATS.md) tenen un registre separat. Els informes de versions superades, les observacions originals i les seves mostres es guarden a l’arxiu. [Criteri d’arxiu](../README.md)

## v0.23.36 — Ancoratge en terrenys en pendent

RO-032 admet cotes d’ancoratge per a edificis que segueixen un vessant. L’abadia de Mont-Saint-Michel manté el cim a 157,27 m i conserva els edificis veïns a 1:2.500 i 1:5.000 amb Mapterhorn. Els 690 punts de la cara inferior queden dins del penyal a les dues escales. Un retall girat de 95 mm a 1:2.500 tanca la malla. El control de 160 mm i 13° exhaureix els 512 MB del procés de prova en delimitar la costa, també amb el catàleg desactivat. Queden la revisió de l’usuari al visor i el laminat. [RO-032](../BACKLOG.md#ro-032--cobertes-i-volums-singulars)

## v0.23.35 — Cerca, exageració vertical i Foradada r3

En Model complet, l’exageració vertical torna a calcular la maqueta amb les dades del retall carregat i conserva la vista i els traços del pinzell. La cerca mostra un indicador tan bon punt s’edita el text i espera un segon abans de consultar els resultats. Retorn envia la cerca al moment.

L’usuari confirma la millora en mòbil i el laminat de les quatre plaques de Tamariu. En l’últim retall d’Amsterdam sembla que hi són tots els ponts. L’obertura de la Foradada r2 es veu bé, amb marge de millora en la carena i la Cadireta. [Backlog actiu](../BACKLOG.md)

La Foradada r3 amplia el pedaç local i recupera el voladís de la Cadireta. El motor comprova les dues boques i el buit sota el cap en dos retalls girats. Queda comparar la silueta integrada al visor. [Fonts i controls](../RELLEU-ROCOS.md#carena-i-cadireta--v02335)

## v0.23.34 — Cota de base dels models singulars

RO-032 admet la cota del paviment quan el model d’elevacions ja inclou part del monument. A Guiza, el relleu general hauria situat el cim a 243,73 m. El model es col·loca sobre el paviment de 59,90 m i arriba a 198,40 m. Les proves amb Mapzen i les dues fonts d’edificis OSM conserven els veïns a 1:2.000 i 1:5.000 i tanquen el retall parcial girat. Queden la revisió al visor i el laminat de l’usuari. [RO-032](../BACKLOG.md#ro-032--cobertes-i-volums-singulars)

## v0.23.33 — Retirada del pilot de sectors de Montserrat

El catàleg actiu retira el model del massís i els fitxers de detall. Relleu Obert elimina el carregador de sectors i conserva el relleu general amb la Foradada com a cavitat del catàleg. La comparativa es manté com a referència de RO-023. [Mesures](../RELLEU-ROCOS.md#comparativa-amb-el-relleu-general--v02332)

## v0.23.32 — Montserrat torna al relleu general

L’usuari observa menys fluïdesa al visor i una qualitat similar o inferior amb els dos sectors actius. El control de Model complet passa de 176.298 a 331.310 triangles amb els sectors. Es desactiva la càrrega normal dels GeoTIFF i es conserva l’obertura singular de la Foradada. El pilot queda disponible per a proves locals. [Comparativa](../RELLEU-ROCOS.md#comparativa-amb-el-relleu-general--v02332)

## v0.23.31 — Montserrat per sectors

RO-023 i RO-035 connecten el catàleg de Montserrat al motor. Dos retalls girats, un per mode, baixen els GeoTIFF de la Foradada nord i les Agulles nord. Les 193 cotes de la unió coincideixen i el pas i la volta de la Foradada es conserven en la malla. Pendent de contrast al visor. [Mesures i reproducció](../RELLEU-ROCOS.md#pilot-del-massís-de-montserrat)

## v0.23.30 — Sortida de la Roca Foradada

La revisió de l’usuari ha detectat una paret després del final de la prova axial de la r1. La r2 amplia el pedaç d’elevacions i comprova el pas des de fora de la roca. El Model complet refina localment el terreny al voltant de la cavitat. A Open Place Models, la branca `montserrat-pilot` prepara una vista general i dos sectors de detall de Montserrat. [Controls](../RELLEU-ROCOS.md#correcció-de-la-sortida--v02330)

## v0.23.29 — Pilot de la Roca Foradada

RO-035 integra un pedaç de carena i una cavitat aproximada d’Open Place Models. Els 3MF de Model complet a 1:2.000 i Relleu pur a 1:10.000 passen l’auditoria de malla. La revisió posterior ha confirmat que la prova inicial acabava dins del buit i no detectava la paret del fons. [Control inicial](../RELLEU-ROCOS.md#roca-foradada--control-dobertura-passant)

## v0.23.28 — Viaducte singular de Millau

RO-033 incorpora Millau des d’Open Place Models. El control conserva set piles de projecte i dos enllaços a l’A75 als dos retalls sencers. Un tercer retall, girat i parcial, conserva tres piles i tanca el tauler als límits. L’usuari valida el laminat del cupó de Tamariu de dues plaques. [Controls de Millau](../RO-033-CONTROLS-PROCEDIMENTALS.md#pilot-de-millau-al-catàleg--v02328)

## 2026-11-07 — Controls d’Amsterdam i del relleu de Montserrat

Al centre d’Amsterdam, l’usuari només detecta tres ponts absents en la revisió visual. El control local de 10 × 10 cm a 1:10.000 es completa en 32,16 s, amb 10,09 s fins al primer relleu i 83 taulers procedimentals. El muntatge del paviment regional ocupa 14,02 s. La maqueta de 25 × 25 cm s’atura durant vies en els tres intents per memòria. [Informe i reproducció](../RO-053-TEMPS.md#amsterdam-amb-totes-les-capes--v02327)

El Cavall Bernat té un primer control de detall a 1:2.000 amb cotes del MDT de 50 cm de l’ICGC i un anell de transició al MET5. Els tres 3MF superen l’auditoria, també amb el retall girat 35°. Es documenta l’ús del catàleg per a futurs pedaços d’elevació, malles amb cavitats i infraestructures. Queden el contrast visual i el laminat del cupó, i la integració automàtica. [Pilot de relleu rocós](../RELLEU-ROCOS.md#pilot-de-detall-local-amb-el-mdt-de-50-cm)

Per a RO-056 s’exporta un cupó de Tamariu de 10 × 10 cm amb dues plaques de 100 × 60 i 100 × 40 mm. Els quatre filaments coincideixen al tall dins de la tolerància de l’auditoria i el mar arriba a la base de les dues peces. Pendent de laminar. [Ajustos d’impressió](#ro-056--base-talls-i-plaques)

## v0.23.27 — Pilot de la Torre Glòries

RO-032 integra la Torre Glòries des del repositori independent Open Place Models. Prova local amb el catàleg publicat, el MET5 i les tres fonts d’edificis a dues escales. Els dos 3MF contenen la malla del catàleg i la seva atribució. Queden pendents la revisió de l’usuari al visor i el laminat. [Retalls i comprovacions](../RO-032-INTEGRACIO.md#pilot-de-la-torre-glòries--v02327)

## 2026-11-07 — Catàleg independent de llocs singulars

S’aparca GlobalBuildingAtlas i es prioritzen les malles singulars. RO-032 recull la proposta de repositori separat amb índex GeoJSON, models GLB en metres, referència geogràfica i llicència per model. Queden pendents el repositori i la prova d’integració. [Proposta de catàleg](../RO-032-INTEGRACIO.md#proposta-de-catàleg-independent)

## 2026-11-07 — Estudi de GlobalBuildingAtlas

RO-026 registra les llicències separades, el límit de detall LoD1 i la comprovació HTTP 206 amb CORS a Source Cooperative. Les estimacions de lectura de 7,1 MB a Tamariu i 10,2 MB a Glòries es basen en metadades de GeoParquet. La comparació d’edificis i la integració queden pendents. [Estudi de viabilitat](../RO-026-FONTS-EDIFICIS.md#globalbuildingatlas--estudi-de-viabilitat)

## v0.23.26 — Cerca automàtica i estudi de malles singulars

La cerca de llocs espera dos segons de pausa i conserva l’acció immediata amb Retorn. «Projecte nou» passa a la capçalera, al costat de la galeria. RO-032 documenta el pes i la topologia de dues malles de la Torre Eiffel, el CAD 3D de Barcelona i el primer control per retall de 3DBAG. [Fonts i criteris del cupó](../RO-032-INTEGRACIO.md#catàleg-de-geometries-singulars--v02326)

Al navegador, la cerca mostra el darrer text introduït després de la pausa i Retorn aplica les coordenades de seguida. Capçalera comprovada a 1.280, 1.024 i 390 px. «Projecte nou» retorna al selector de mides des de la vista mòbil. Compilació i 29 proves acotades correctes.

## v0.23.25 — Altures d’edificis i fonts fora d’Espanya

Els projectes nous i les fitxes de la galeria utilitzen l’altura disponible de la font. El límit de 5 m queda com a ajust voluntari. S’ha comprovat el selector en un projecte nou i en obrir Zumaia després d’activar el límit. RO-026 documenta les proves WFS de l’IGN a Perpinyà i Tolosa i la disponibilitat de dades d’Andorra i Portugal. La primera integració internacional queda pendent. [Fonts i mesures](../RO-026-FONTS-EDIFICIS.md#fonts-fora-despanya--v02325)

## v0.23.24 — Detall automàtic, cobertes de muntanya i talls individuals

RO-046 i RO-055 passen totes les fitxes a detall alt, incorporen les cobertes WorldCover dels Alps, Lavaredo, el Fuji i Geiranger i ajusten les Bardenas i el Colorado. El control de les Bardenas conserva les 21.025 cotes i elimina la capa grisa del mosaic regional. S’han regenerat les miniatures dels cinc retalls ajustats i del panoràmic. Al navegador, un canvi de detall regenera Tamariu i el botó d’exportació torna a estar disponible en acabar. El panoràmic en detall alt genera 5.005.740 triangles en quatre peces a 1:500.000. El visor mostra mar als dos extrems i habilita l’exportació.

RO-056 permet restablir un tall individual amb doble clic o Supr. Comprovat al navegador amb els dos talls desplaçats en una maqueta de 40 × 40 cm. [Cua de revisió](../RO-046-CATALEG.md#revisió-per-a-maquetes-daula)

## v0.23.23 — Sis enquadraments revisats i cobertes dels Pirineus

RO-046 incorpora els sis JSON de revisió. L’istme d’O Vao i Zumaia passen a Model complet. El panoràmic incorpora un retall de 500 × 100 km i una màscara WorldCover de sòl nu i neu o gel. La columna «Estat» identifica els ajustos incorporats, els pendents i les validacions de l’usuari. [Cua de revisió](../RO-046-CATALEG.md#revisió-per-a-maquetes-daula)

## v0.23.22 — Mont Fuji i Geirangerfjord

RO-046 aplica l’exageració ×1,25 als dos retalls i el nou centre i escala de Geirangerfjord. Es recuperen els estats i enquadraments de la revisió anterior al Markdown. [Cua de revisió](../RO-046-CATALEG.md#grans-formes-del-relleu)

## v0.23.21 — Accés a la galeria i relleu proper

RO-046 incorpora els ajustos de Roses, el Croscat, els dos retalls de l’Aneto i el Teide. Tamariu, Tenerife i Santorini queden validats. Tamariu es pot tornar a provar a 1:15.000. La galeria queda a la capçalera i selecciona la cerca anterior en obrir-se. [Cua de revisió](../RO-046-CATALEG.md#revisió-per-a-maquetes-daula)

## v0.23.20 — Sis fitxes noves i revisió per blocs

RO-046 incorpora sis fitxes a la galeria i aplica cinc correccions a partir dels diagnòstics de l’usuari. Cap de Creus queda validat. Els cinc retalls ajustats i les noves incorporacions queden a la [cua de revisió](../RO-046-CATALEG.md#revisió-per-a-maquetes-daula) amb la resta de fitxes.

## v0.23.19 — Talls locals sota les rasants a l’Hospitalet

En repetir el retall dens, el motor conserva 19 perfils suaus i retorna al paviment habitual en un sol tram que falla. Les tres malles per material passen l’auditoria. Els 39 enllaços registrats dels taulers cartografiats es mantenen. El pas de vianants tapat i els 13 extrems sense enllaç continuen pendents. [Control](../RO-052-CONTINUITAT.md#talls-locals-sota-els-taulers-v02319)

La comprovació posterior diferencia els dos fitxers `regional.3mf` per la geometria exportada i afegeix un 3MF de 80 × 80 mm amb retall girat 45°. El fitxer girat conté 16 perfils suaus i passa l’auditoria. [Retall girat](../RO-052-CONTINUITAT.md#retall-girat-45)

L’usuari aprecia una millora al laminador i accepta provisionalment el retall girat. Les irregularitats que es vegin a la peça física i els enllaços pendents continuen en seguiment.

RO-046 prepara sis maquetes candidates en Relleu pur. Les cinc d’una sola placa i el panoràmic dels Pirineus de quatre plaques passen l’auditoria de malla. El retall de l’Ebre mostra els revolts de Riba-roja i Flix. Queda la revisió al laminador abans d’ampliar la galeria. [Models de prova i fonts](RO-046-PROVES-RELLEU.md)

## v0.23.18 — Control viari dens a l’Hospitalet

El subretall complet confirma una fallada col·lectiva en assignar el material de 20 perfils viaris. Els dos modes exporten la mateixa geometria. El pilot aïllat genera un ramal sobre dues calçades amb una llum calculada mínima d’1,11 mm i enllaços continus. L’error d’integració i el pas de vianants tapat queden pendents. [Controls](../RO-052-CONTINUITAT.md#xarxa-densa-a-lhospitalet-v02318)

## v0.23.17 — Pas inferior i cruïlla a nivell a Mataró

L’usuari valida els dos 3MF de superfície de la v0.23.16. El control següent repeteix un pas inferior real a dues escales. El tauler es conserva a 1:3.333 amb almenys 2,19 mm de llum calculada. A 1:8.000 es construeix una cruïlla seca a una sola cota amb els quatre accessos. El 3MF confirma la continuïtat als dos estreps i als quatre braços. El laminat i la integració del pilot a la xarxa completa queden pendents. [Controls](../RO-052-CONTINUITAT.md#pas-inferior-i-cruïlla-a-nivell-a-mataró-v02317)

## v0.23.16 — Carreteres i senders sobre terreny real

Dos cupons de 100 × 100 mm amb MET5 i vies cartografiades. El 3MF de Mataró comprova excavació i reblert sota una calçada d’autopista. El de Palamós comprova una via local en excavació i un sender amb desnivell natural. La secció transversal mesurada varia menys de 0,001 mm en tots dos. Queda pendent el laminat i el control de creuaments. [Mesures i reproducció](../RO-052-CONTINUITAT.md#cupons-de-mataró-i-palamós-v02316)

## v0.23.15 — Prova de calçada amb rasant pròpia

La variant optativa afegeix set trams de rasant independent al segon retall de l’Hospitalet. Al cupó, la via principal conserva la secció plana quan hi arriba una via menor i deixa espai al ferrocarril. L’auditoria local del retall passa. Els pics de pendent als punts de transició es mantenen i queda pendent revisar el visor i el laminat. [Mesures](../RO-052-CONTINUITAT.md#prova-de-calçada-amb-rasant-pròpia-v02315)

## v0.23.14 — Zoom de Territori i enllaços de ponts

La cerca i el mapa queden fixats sota la capçalera de Territori a escriptori. La roda fa zoom damunt del mapa i desplaça els ajustos al seu panell. El canvi de pas conserva el retall i deixa tot l’espai als altres apartats. Comprovat localment a 1280 × 720, 1100 × 680 i en el canvi a format mòbil.

En el segon retall de l’Hospitalet, els extrems sense enllaç dels taulers cartografiats de vies principals passen de 24 a 5. Les sis malles superen l’auditoria de tancament. Els pics de pendent dels trams mostrejats es mantenen i RO-051 continua obert. [Mesures](../RO-052-CONTINUITAT.md#segon-retall-de-lhospitalet-v02314)

## v0.23.13 — Territori, pilot històric i ponts de vies principals

La roda desplaça el contingut de Territori també damunt del mapa. La revisió a Cardona i Cornellà confirma que les cobertes històriques disponibles només permeten dibuixar superfícies urbanitzades. Es retiren els controls del pilot i se n’arxiven les dades. En obrir un projecte desat amb una edició històrica, el taller recupera els ajustos i avisa que generarà la maqueta amb cartografia actual.

Al retall de l’Hospitalet i el Prat, el model sense arbres conserva els dos taulers principals amb una separació mesurada de 0,28 i 0,36 mm respecte de l’aigua al llarg de l’eix. Les dues calçades conserven els enllaços. Pendent de revisar la maqueta completa al visor i al laminador. [Mesures i límits](../RO-052-CONTINUITAT.md#hospitalet-i-el-prat-v02313)

## v0.23.12 — Selecció d’edicions per cobertura (RO-025)

El visor combina 1956, 1977 i 1990 de l’AMB amb 2005 i 2014 del SIOSE quan les fonts cobreixen el retall. Les capes es consulten quan es tria l’any. «Actual» és el valor inicial i es mantenen les edicions anteriors quan es recupera un projecte que les tenia desades. Les proves locals comproven la selecció d’anys i la reutilització de la malla en canviar d’edició o de font d’edificis. Queda la validació al web publicat.

## v0.23.11 — Selector d’edició al visor (RO-025)

El control d’edició apareix al peu de la previsualització quan el Model complet té dades històriques. Canviar d’any aplica la capa i conserva l’enquadrament del retall. Les proves del motor verifiquen que les edicions de sòl urbanitzat i el retorn a «Actual» reutilitzen els mateixos buffers de terreny. La situació del control i el canvi de mode s’han revisat a 1280 × 720 i 1100 × 680.

## v0.23.10 — Comparació del sòl urbanitzat (RO-025)

El taller carrega les edicions 2009 i 2024 per cel·les segons el retall. La previsualització indica la superfície cartografiada i el model conserva la font i l’any. Queda pendent la validació d’ús. [Publicació i fonts](RO-025-CARTOGRAFIA-HISTORICA.md#publicació-al-taller-entre-la-v02310-i-la-v02312)

Impressió incorpora un plànol zenital dels talls. La tria de files i columnes i els tiradors ajusten les dimensions de les peces. La capçalera explicita el projecte d’aula, i el diàleg V4V agrupa les fonts de dades per capa. S’han revisat els controls d’edició, el moviment del tall amb el teclat i la lectura de les fonts a 1280 × 720 i 1100 × 680. El laminat continua pendent.

## 2026-11-06 — Índex de cobertes urbanitzades (RO-025)

S’han preparat les edicions vectorials de 2009 i 2024 per a tot Catalunya i verificat la consulta per coordenades, incloent retalls que creuen cel·les, costa i frontera. El paquet mesurat ocupa 32,66 MB. Queda pendent incorporar la comparació i la publicació de les dades al taller. [Mesures i eina de preparació](RO-025-CARTOGRAFIA-HISTORICA.md#comparació-estàtica-de-licgc)

## 2026-11-06 — Cobertura de fonts històriques (RO-025)

La mateixa consulta per retall funciona amb tres edicions de les cobertes de l’ICGC a Lleida, Girona i la Seu d’Urgell, i amb els traçats de servei de la UdL a Sant Joan de les Abadesses. La xarxa principal del JRC s’ha descarregat i comparat en quatre retalls d’uns 2 km; no té prou detall per a l’ús urbà. Es prioritza una distribució estàtica de les dues capes comunes i s’ajorna la reconstrucció de carrers i edificis d’època. La interfície conserva els tres pilots existents. [Controls i límits](RO-025-CARTOGRAFIA-HISTORICA.md#fonts-comunes-abast-i-decisió)

## v0.23.9 — Any de la cartografia (RO-025)

El selector d’any de Territori mostra les dates disponibles per a tot el retall en Model complet. Els carrilets de Sant Feliu i Olot es comparen el 1960 i el 1980; Avinyó té cobertes de sòl urbanitzat del 2009, 2018 i 2024. El relleu i la resta de capes són actuals. La font consta al model i l’any es pot desar amb el projecte. Pendent de revisió d’usuari i laminat. [Fonts i límits](RO-025-CARTOGRAFIA-HISTORICA.md)

S’ha comprovat al navegador el selector desactivat a Tamariu, el canvi 1960 → 1980 → Actual a la Vall d’Aro i la generació d’Avinyó el 2009 (1280 × 720 i 1100 × 680). Han passat 45 proves focalitzades i la compilació estàtica inclou les set edicions.

## 2026-11-06 — Estudi de cartografia històrica (RO-025)

Es reprèn la línia per comparar edificis i vies de dates diferents. L’estudi distingeix l’historial d’edició d’OSM de les fonts que documenten el paisatge d’època i defineix un pilot que es pot servir sense backend propi. Encara no hi ha selector a l’aplicació. [Fonts, prova i criteris](RO-025-CARTOGRAFIA-HISTORICA.md)

S’han verificat dos fitxers aptes per a pilots sense processar imatges: els traçats ferroviaris amb dates de servei de la UdL i les petjades actuals amb dates de construcció del Cadastre de Palafrugell. L’antiguitat cadastral no permet recuperar edificis desapareguts ni la planta d’altres èpoques. Queda pendent validar una sèrie de carreteres. [Comprovacions i abast](RO-025-CARTOGRAFIA-HISTORICA.md)

## v0.23.8 — Base ajustable i talls manuals

RO-056 incorpora «Impressió» al lateral dret. La base es pot ajustar entre 2 i 30 mm. Els talls manuals es defineixen per amplades i fondàries; els camps buits mantenen el repartiment automàtic. El visor, els 3MF i el mapa de muntatge del ZIP comparteixen els mateixos talls.

S’han comprovat la geometria dels talls de 30 + 30 + 20 cm en un panorama de 80 × 20 cm, les vores adjacents i el mar fins a sota. Un control del motor del navegador verifica l’actualització del gruix, el canvi a ZIP quan una peça supera els 256 mm i la recuperació del 3MF multiplaca amb les mides automàtiques. S’han revisat el formulari, la validació i la recuperació d’ajustos desats al navegador (1280 × 720, 1100 × 680 i 390 × 844). Queda pendent el laminat de les peces personalitzades.

Han passat 102 proves focalitzades. La compilació de producció no s’ha iniciat en local perquè la memòria disponible era per sota dels 2,5 GiB del protocol del projecte.

## v0.23.7 — Còpia del catàleg local

RO-054 afegeix la descàrrega i la importació de la còpia JSON a «Projectes desats». Es validen tots els ajustos abans de desar res. Els projectes locals es conserven i el diàleg mostra quants s’han afegit i quants ja hi eren.

S’ha comprovat al navegador la descàrrega, el rebuig d’un fitxer aliè, la reimportació sense duplicats i la reobertura d’una plantilla recuperada. Revisat a 1280 × 720, 1100 × 680 i 320 × 568. Han passat 35 proves locals i la compilació estàtica.

## v0.23.6 — Tenerife en dues peces

RO-046 aplica el retall de l’usuari a la fitxa de Tenerife. La maqueta fa 40 × 20 cm a 1:300.000, amb un gir de −25° i dues peces de 20 × 20 cm. El nou render conserva el contorn de l’illa i mostra un sol tall. [Enquadrament i captura](../RO-046-CATALEG.md#tenerife-en-dues-peces)

El motor reprodueix els quatre vèrtexs i els 916.184 triangles de l’informe de l’usuari amb Mapterhorn. La fitxa i el filtre de mida s’han comprovat al navegador a 1280 × 720. Han passat 32 proves locals. La compilació de producció queda pendent del marge de 2,5 GiB de memòria lliure.

## v0.23.5 — Guia del taller

RO-053 adapta «Com funciona» a l’ús del taller. La guia té tres passos, un accés a la galeria i cinc preguntes desplegables sobre modes, impressió, fonts, progrés i projectes desats. Els textos són disponibles en cinc idiomes. Galeria, ajuda i idioma comparteixen estil de capçalera. El text d’ajuda deixa pas a la icona al mòbil.

Revisat a 1280 × 720, 1100 × 680, 390 × 844 i 320 × 568. S’han comprovat la navegació amb teclat, el retorn del focus i la guia en anglès. Han passat 32 proves locals.

## v0.23.4 — Galeria amb graella i filtres

RO-046 i RO-054 amplien el diàleg i mantenen la cerca, els filtres i el selector de secció a la vista mentre es desplacen les fitxes. Cada fitxa mostra la captura estàtica, la descripció, el tipus de paisatge, el mode, la mida i l’escala. El sector de l’Aneto i els llacs glacials tenen retalls fixos i captures del visor. Les dreceres d’«Altres retalls» surten de la galeria. [Dades del catàleg](../RO-046-CATALEG.md#graella-de-la-galeria-i-fitxes-de-laneto)

Revisats 1280 × 720, 1100 × 680, 740 × 390, 390 × 844 i 320 × 568. S’han comprovat el desplaçament intern, els filtres combinats, l’estat sense resultats, el canvi d’idioma, el retorn del focus i el desament i reobertura d’un projecte de prova. Han passat 41 proves locals. La compilació de producció queda pendent del marge de 2,5 GiB de memòria lliure.

## v0.23.3 — Taller en cinc idiomes

RO-019 activa català, castellà, gallec, basc i anglès al selector de capçalera. El canvi actualitza la interfície, les fitxes, les etiquetes accessibles i els missatges habituals de generació. La preferència es desa en aquest navegador. Les notes històriques i l’informe tècnic conserven els textos originals. [Configuració i cobertura](../RO-019-SETUP.md)

Al navegador s’han comprovat els quatre idiomes nous, la persistència en recarregar, el canvi durant la generació de Tamariu i la conservació de l’exageració i del gir amb el model obert. Revisat de 320 a 1280 px. Han passat 49 proves locals i la compilació estàtica.

## v0.23.2 — Capçalera del taller

RO-046 i RO-054 donen més presència a l’accés «Galeria de maquetes» amb una vora com la dels controls del visor. RO-019 posa el selector d’idioma a l’extrem dret en un desplegable amb icona Lucide. A 360 px o menys, el botó de la galeria mostra el text curt.

Revisada la capçalera a 1280 × 720, 1100 × 680, 390 × 844, 320 × 568 i 667 × 280. Comprovats l’accés a la galeria, el focus amb teclat, el tancament amb Escape i el clic fora del desplegable. Han passat 29 proves locals i la compilació estàtica.

## v0.23.1 — Temps de la capa d’edificis

RO-053 reutilitza les petjades retallades quan són en sec i uneix les màscares d’edificis per grups. Els edificis de ribera mantenen el retall exacte. L’informe de generació mesura la unió per separat.

Al retall de control d’Amsterdam, la capa d’edificis passa de 40,5–63,5 s a 30,1 s. A Tamariu passa de 3,5 a 0,86 s. Els buffers de malla, les metadades i la superfície mostrejada coincideixen als dos controls. Han passat 35 proves i la compilació estàtica. [Condicions i mesures](../RO-053-TEMPS.md#capa-dedificis-a-la-v0231)

## v0.23.0 — Consolidació

Versió de referència per mesurar el temps de generació i el flux fins a l’exportació. Reuneix el taller, la galeria, els retalls amplis de Relleu pur i el 3MF amb diverses plaques. Tamariu i Amsterdam queden en validació d’usuari. El primer bloc següent són els temps de generació. Els desnivells negatius, les baumes i les coves es mantenen a RO-035.

## v0.22.43 — Ponts curts sobre canals

RO-033 ajusta la cota dels taulers curts que poden deixar pas sobre l’aigua i recolzar a totes dues ribes. En retalls densos es prioritzen els creuaments i es reparteixen pel retall. L’enllaç cerca vies dins la distància que pot recórrer i mostra el progrés per pont.

Controls de Model complet a Amsterdam i Empuriabrava a 1:10.000 i 1:5.000. Control de relleu, aigua i ponts a l’extensió completa d’Amsterdam. Han passat 86 proves locals i la compilació estàtica. Pendent de validar la maqueta gran amb totes les capes al navegador i al laminador. [Mesures](../RO-033-CONTROLS-PROCEDIMENTALS.md#ponts-curts-sobre-canals)

## v0.22.42 — Galeria al taller

RO-046 i RO-054 reuneixen el carrusel d’exemples i els projectes desats. La galeria s’obre des de la capçalera o des de Territori. El carrusel del diàleg avança manualment i es pot cercar per nom o tipus de paisatge. «Badia de Tamariu» és la primera fitxa, amb una miniatura del visor de la peça de 18 × 18 cm en Model complet.

Revisats 1280 × 720, 1100 × 680, 390 × 844 i 320 × 568. El retall addicional dels llacs de l’Aneto obre Territori per confirmar la generació. S’han comprovat la cerca amb un resultat i sense coincidències, el retorn del focus amb Escape, el desament i la recuperació d’un projecte, i la càrrega de les Bardenas en Relleu pur des de la maqueta de Tamariu. Han passat 32 proves i la compilació estàtica.

## v0.22.41 — Referència de base de Relleu pur

RO-046 i RO-055. Els retalls amb mar cartografiat fixen la cota 0 a 5 mm de la base i limiten les mostres negatives a la cota marina. El sòlid blau conserva el gruix en variar l’exageració. A l’interior, la cota inferior es calcula després d’anivellar els llacs i admet elevacions negatives.

Amb el mateix retall de 24 × 24 cm a 1:50.000, detall alt i exageració ×1,5, Table Mountain passa de 53,5 a 5 mm fins al mar i de 85,9 a 37,4 mm d’alçada màxima del terreny. Santorini passa de 6,1 a 5 mm al nivell del mar. Geirangerfjord i les Bardenas Reales conserven els 5 mm. La miniatura de Table Mountain s’ha refet amb el model corregit al visor. Han passat 58 proves locals, incloses la cota del mar amb exageració en directe, el mínim interior després d’anivellar un llac i l’exportació 3MF.

## v0.22.40 — Pantalla inicial adaptable

RO-046 adapta l’alçada de la taula i de les miniatures a l’espai central. Els controls passen sota la taula quan el panell fa 452 px o menys. El carrusel passa a una fitxa sencera quan el rail fa 380 px o menys. En finestres baixes i prou amples, la graella del selector aprofita una tercera columna.

Revisats vuit formats entre 320 × 568 i 1280 × 720. A 1280 × 640, la pantalla inicial cap sencera amb el formulari plegat. A 920 × 720, el desplaçament vertical del panell baixa de 167 a 8 px. A 320 × 568, els camps personalitzats mantenen 44 px d’alçada i la fitxa ampliada queda dins la pantalla després de desplaçar el panell. Superades 12 proves locals i la compilació estàtica.

## v0.22.39 — Relleu pur fins a 1:500.000 en peces quadrades

RO-055 unifica el topall de Relleu pur al mapa, la geometria i la galeria de projectes. En peces quadrades i rectangulars, el rang és d’1:10.000 a 1:500.000. La càrrega adapta la resolució a l’extensió geogràfica i manté el pressupost de mostres. [Mesures i fonts](../RO-055-RELLEU-PUR.md)

Han passat 41 proves locals i la compilació. Comprovades les dimensions i les escales al selector, el desament d’un quadrat a 1:500.000 i les càrregues simulades de 100 × 100 km al Bodensee i de 250 × 250 km en un retall girat 45°.

Al navegador, el retall real centrat a 47,65° N i 9,37° E s’ha generat en una peça de 20 × 20 cm a 1:500.000, amb el llac sencer visible i l’exportació disponible. Revisat el selector a 1280 × 720 i 1100 × 680. Model complet manté el seu topall.

## v0.22.38 — Espaiat de la pantalla inicial

RO-046 amplia la separació entre el selector de mides i el carrusel a l’escriptori segons l’alçada de la finestra. A 1280 × 720, el selector puja 16 px i el carrusel baixa 16 px. A 1100 × 680, el desplaçament és de 6 px en cada sentit. Revisats també 1280 × 640, 390 × 844, el formulari de mides personalitzades i l’ampliació de les fitxes amb teclat. Superades les tres proves del carrusel i la compilació estàtica.

## v0.22.37 — Mida editable a la vista

RO-053 situa l’amplada, la fondària i els límits al començament de «La teva maqueta». El botó «Aplica la mida» s’activa quan canvien els valors i torna a Territori per preparar la generació. El model visible continua disponible fins a generar el nou.

Comprovat el canvi de 10 × 10 a 15 × 15 cm amb teclat, la conservació del retall i l’exageració, i el missatge de validació per a 60 × 25 cm. Revisat el formulari a 1280 × 720, 1100 × 680 i 320 × 568, amb el canvi aplicat també al mòbil. Han passat 24 proves locals i la compilació estàtica.

## v0.22.36 — Resum del lloc a les maquetes del catàleg

RO-046 mostra el nom, el mode, el tipus i la descripció de la fitxa a «La teva maqueta», per sobre de les mètriques. El resum correspon a la maqueta visible i es recupera quan es torna a generar un projecte desat del catàleg.

Comprovat amb les Bardenas i Girona. Revisat a 1280 × 720 i 1100 × 680, i al panell «Exporta» a 390 × 844. S’han verificat un ajust d’exageració, la substitució per un retall ordinari de Tamariu i la regeneració d’un projecte desat. Superades 33 proves locals i la compilació estàtica. Pendent de validació d’ús.

## v0.22.35 — Ajustos en directe de Relleu pur

RO-055 aplica l’exageració sobre les cotes preparades i actualitza la visibilitat i l’amplada dels cursos d’aigua sense tornar a carregar el retall. Els rius reutilitzen les malles de terra i mar. Es conserven la càmera, els traços de vegetació i la base de 5 mm. El detall, la mida i el retall es continuen confirmant amb «Genera el model».

Superades 44 proves locals, inclosa la comparació de vèrtexs i cares amb una generació equivalent i la verificació de les quatre peces tancades.

Compilació estàtica verificada. A Tamariu, Relleu pur de 15 × 15 cm i detall ràpid, comprovat el canvi d’exageració de ×1,75 a ×3, l’activació i desactivació dels rius, l’amplada i el control de vegetació. El worker compilat també exporta els ajustos resultants al 3MF amb la xarxa desactivada en la prova. El diàleg de mida es troba sota «La teva maqueta», dins d’«Exporta» al mòbil, i manté el retall en canviar entre dos formats quadrats.

## v0.22.34 — Taller mòbil

RO-053 adapta el selector inicial i el taller amb una barra inferior de Visor, Ajustos i Exporta. La cerca i el mapa encapçalen Territori, amb l’acció de generar fixa. El visor continua visible mentre els panells estan oberts. En horitzontal es comparteix l’amplada amb el panell. L’exportació mòbil conserva el nombre de materials, els formats i el canvi de mida. [Flux mòbil](RO-053-UX.md#taller-mòbil)

Revisat al navegador a 320 × 568, 390 × 844 i 740 × 390. Comprovats el carrusel, la mida personalitzada, la generació de Tamariu, els canvis de vegetació sobre la mateixa malla, el retorn a navegació, els diàlegs i la descàrrega d’un 3MF amb dos materials. Verificats els dos sidebars a 1.280 × 720 i 1.100 × 680. Superades 35 proves locals i la construcció estàtica. Pendent de validar en dispositius reals.

## v0.22.33 — Catàleg complet al carrusel

RO-046 incorpora les 19 fitxes que faltaven. Les 28 fitxes intercalen Relleu pur i Model complet i generen el retall en clicar-lo. Les captures són WebP del visor. Tenerife conserva el panorama de tres peces. [Retalls i fonts](../RO-046-CATALEG.md#incorporació-dels-lots-al-carrusel)

Generats els 19 models d’un en un. Granada ha completat el retall amb vies ordinàries en fallar la unió dels perfils suaus. Amsterdam ha completat el retall amb el reintent de precisió de les unions projectades. Chicago i Amsterdam han trigat uns 27 i 24 minuts en aquest equip. Verificades la compilació, les 28 fitxes, l’ordre i la previsualització a 1280 × 720 i 1100 × 680. Superades 85 proves locals. Pendent de validació d’ús.

## v0.22.32 — Textura forestal regulable i cobertura de les cobertes

RO-055 uneix fragments del bosc abans de suavitzar-ne les vores. En el retall de Tamariu de linies-vegetacio.json, 48 fragments cartogràfics donen 19 polígons i es recuperen 1.120 mostres de bosc atenuades a les vores internes. L’alçada màxima per defecte és de 0,8 mm a 1:10.000 i la irregularitat del 45 %. Els dos ajustos es desen amb el projecte.

RO-032 conserva les petjades disponibles quan una consulta opcional de cobertes OSM torna buida. L’ajuda explica la dependència de les fonts obertes. L’ICGC queda pendent d’un servei consultable que retorni geometria 3D de cobertes.

Revisat al navegador amb el mateix retall i els dos controls de textura. Superades 55 proves locals i la construcció estàtica.

La compilació i la pujada de l’artefacte també passen a GitHub. El desplegament 107 va esgotar el temps d’espera i Pages encara el considerava en curs quan s’hi va intentar publicar la v0.22.32. El flux inclou una petició puntual per cancel·lar aquell desplegament i deixa acabar les execucions en curs quan arriba un altre commit. Publicació pendent de verificació. [Execució 107](https://github.com/aaronFortuno/relleu-obert/actions/runs/41915377179) · [Execució 111](https://github.com/aaronFortuno/relleu-obert/actions/runs/41919926012)

L’intent 112 va tornar a entrar a Pages i va esgotar els deu minuts a `updating_pages`. L’artefacte de GitHub pesa 13,5 MB, davant dels 13,2 MB de l’últim desplegament correcte, i la construcció local genera un paquet estàtic sense enllaços. El flux actualitza les accions de pujada i publicació i prova de cancel·lar només el desplegament 112 abans de tornar a publicar. Si el mateix estat es torna a encallar, GitHub Support pot investigar els desplegaments 7558234054 i 7558947105. [Execució 112](https://github.com/aaronFortuno/relleu-obert/actions/runs/41920637942) · [GitHub Support](https://support.github.com/contact)

## v0.22.31 — Primer lot de Model complet al carrusel

RO-046 incorpora l’Eixample de Barcelona, el Barri Vell i l’Onyar de Girona, i el castell, la vila i la Vall Salina de Cardona. Hi ha dues fitxes de Relleu pur entre cada parella de Model complet, també en tancar el bucle. Els tres models tenen una sola peça i es generen a 1:10.000 en clicar la fitxa. [Retalls i captures](../RO-046-CATALEG.md#primer-lot-de-model-complet-al-carrusel)

Generades les tres maquetes des del carrusel amb edificis de l’ICGC i elevacions del MET5. La de Barcelona ha trigat 4 min 8 s en aquest equip. Verificades les imatges i la barreja a la construcció estàtica a 1280 × 720 i 1100 × 680. Superades 27 proves locals. Pendent de validació d’ús.

## v0.22.30 — Fletxes laterals i fitxes flotants

RO-046 barreja les sis fitxes en cada càrrega i alternarà els modes quan hi hagi exemples de Model complet. Les fletxes dels extrems acceleren el moviment amb el punter i cada activació avança o retrocedeix una fitxa exacta. La fitxa s’amplia al centre i conserva la generació en seleccionar-la. Les mides queden a la dreta de la taula. El Cap de Creus té un nou render estàtic de la península amb un retall de 20 × 20 km, a 1:100.000 i amb un gir de +10°. [Retall i imatge](../RO-046-CATALEG.md#primer-lot-al-carrusel)

Revisat al navegador a 1280 × 720 i 1100 × 680 amb el punter i el teclat. Comprovats el canvi d’ordre en recarregar, l’ampliació i el retorn de la fitxa, i el pas de 227 px en tots dos sentits en la finestra de 1100 × 680. S’han comprovat l’alternança amb un catàleg mixt de prova i la generació del Cap de Creus amb el nou retall. Superades 49 proves locals. La construcció estàtica local queda pendent pel llindar de memòria. Pendent de validació d’ús.

## v0.22.29 — Segon lot de Catalunya al carrusel

Montserrat, l’estany de Sant Maurici i els volcans del Croscat i Santa Margarida s’incorporen al carrusel de RO-046. Les imatges són renders estàtics i les fitxes obren la generació de Relleu pur amb els retalls del catàleg. [Retalls i fonts](../RO-046-CATALEG.md#segon-lot-al-carrusel)

Al retall de Montserrat, dos rierols amb contorns gairebé coincidents feien que la unió de polígons s’encallés. La normalització a 0,0001 mm abans de la unió permet conservar els cursos d’aigua i completar el model amb l’escala i el detall previstos. La prova de regressió reprodueix la confluència.

Comprovada la generació dels tres models i la càrrega de les sis imatges a la construcció estàtica. El carrusel s’ha revisat a 1280 × 720 i 1100 × 680. Superades 46 proves locals. Queda la revisió d’ús i de laminat.

## v0.22.28 — Vegetació contínua en Relleu pur

El bosc cartografiat presenta una superfície rugosa contínua, d’1 a 3 mm a 1:10.000, que escala proporcionalment. El pinzell i la goma modifiquen la capa de textura, i la casella «Vegetació simulada» l’amaga conservant el color cartografiat.

El control de Tamariu a 1:10.000 mostra 44,5 cm² de superfície amb textura. S’han comprovat al navegador la goma, el repintat i la casella amb teclat a 1280 × 720 i 1100 × 680. Les proves locals comproven l’altura, la continuïtat als talls, els sòlids tancats, el filament i el pas de l’aigua. Pendent de laminat i impressió.

## v0.22.26 — Pinzell de vegetació en Relleu pur

Relleu pur recupera el panell Vegetació, amb capçades automàtiques segons l’escala i un pinzell per afegir o esborrar volums sobre terra. Quan el diàmetre de les capçades baixa de 0,45 mm, el pinzell afegeix una textura de 0,54–0,60 mm de diàmetre nominal i 0,25–0,31 mm d’altura nominal. La textura comparteix el filament del bosc i es conserva en tallar la maqueta en peces. Els canvis de vegetació reutilitzen la malla del relleu.

A Tamariu, a 1:10.000, un traç fora del bosc cartografiat ha afegit 16 capçades. Desfer ha recuperat les 195 originals. A 1:30.000, el visor ha afegit 16 volums de textura amb un sol traç. Revisat a 1280 × 720 i 1100 × 680. La prova de malla panoràmica comprova que la textura es conserva a l’exportació i evita les vores de tall i l’aigua cartografiada. Pendent de laminat i impressió.

## v0.22.25 — Carrusel en bucle i generació directa

RO-046 desplaça les imatges a 12 px/s i encadena el final amb el principi. Pausa amb punter, teclat o el botó de control. La fitxa ampliada mostra la descripció, el tipus, l’escala i la mida de la maqueta. En triar l’exemple es genera amb els ajustos de relleu predeterminats.

Revisió local a 1280 × 720 i 1100 × 680, amb retorn del bucle, pausa i fitxes ampliades. La generació automàtica de Roses s’ha comprovat amb teclat i la del Cap de Creus des de Territori. Construcció estàtica i 38 proves locals superades. Pendent de validació d’ús.

## v0.22.24 — Estat visible del gir automàtic

El control del gir passa a la cantonada superior dreta del visor i indica si està activat o desactivat. Revisat al navegador a 1280 × 720 i 1100 × 680, amb clic, teclat i vista zenital. Pendent de validació d’ús.

## v0.22.23 — Tres exemples a la pantalla inicial

El carrusel de RO-046 mostra Roses, el Cap de Creus i el delta de l’Ebre amb WebP estàtics. Les fitxes i el selector de Territori apliquen el retall, el mode i la mida de cada exemple. Els tres models s’han generat al navegador amb dades reals. El format estàndard de Relleu pur aplica la mateixa comprovació de cobertura marina que el panoràmic quan falten tessel·les d’elevació. [Catàleg i fonts del lot](../RO-046-CATALEG.md#primer-lot-al-carrusel)

Revisat a 1280 × 720 i 1100 × 680 amb teclat i ratolí, inclosa la recuperació d’un projecte del Cap de Creus. Construcció estàtica i 38 proves locals superades. Queda la revisió d’ús i de laminat.

## v0.22.22 — Tamariu, gir automàtic i cota marina del MET5

Tamariu torna a ser el punt de partida i Rajadell surt del selector d’exemples. El visor gira a 3°/s amb una elevació que oscil·la entre 20° i 40°. Després d’una interacció, espera 3,5 s i reprèn el moviment en sentit contrari amb una acceleració de 2 s. La roda manté el moviment i el botó permet pausar-lo. La vista zenital atura el gir i el visor respecta la preferència de moviment reduït.

Revisió local a 1280 × 720 i 1100 × 680. S’han comprovat la pausa amb clic o teclat, la represa després de deixar anar, el zoom amb roda i la vista zenital fixa.

El lector MET5 converteix el codi marí a 0 m. Amb dades reals de Tamariu, els dos modes situen el mar a 5 mm i el representen fins a la cara inferior. La comprovació de malla ha validat els tres fragments amb mar en el model de 30 × 30 cm i quatre peces de Relleu pur. Pendent de laminat.

## 2026-11-04 — Proposta de catàleg per als dos modes

RO-046 documenta 28 enquadraments amb coordenades i mides reproduïbles al selector actual. Comprovats els límits de mida, escala i càrrega, i l’encaix del contorn de Tenerife al panorama girat. La tria del primer lot i la generació de mostres continuen pendents. [Catàleg](../RO-046-CATALEG.md)

## v0.22.21 — Filaments configurables en Relleu pur

La tria d’un a sis filaments i l’assignació per capa s’apliquen al visor i a l’exportació. El projecte de Bambu amb diverses plaques comparteix els índexs de filament. La galeria conserva els ajustos de Relleu pur separats dels de Model complet. El valor inicial de sis conserva els colors de les versions anteriors.

Al visor, el retall de Tamariu de 30 × 30 cm passa de dos filaments a un sense recalcular la malla. El 3MF descarregat declara quatre plaques i dos filaments. Pendent de validar al laminador.

## v0.22.20 — Mars i oceans en Relleu pur

El carregador envia els polígons marins al motor. La malla divideix la costa entre terreny i aigua, amb la superfície marina a 0 m i el blau fins a la base. Es comproven la separació de les aigües interiors i la continuïtat a les vores dels fragments.

Al navegador, el panorama real de 100 × 20 cm a 1:450.000 mostra l’Atlàntic i el Mediterrani amb el material «Mar» i conserva les aigües interiors. El 3MF sintètic confirma el filament marí. Queda comprovar les peces del panorama al laminador.

## v0.22.19 — Peces panoràmiques a escala al selector

La taula de 60 × 40 cm manté la proporció de les peces. A partir de 61 cm de costat llarg, la vista inicial les distribueix en dues files. Es comproven les mides panoràmiques admeses en ambdues orientacions.

## v0.22.18 — Format panoràmic i relleu per peces

Format de fins a 100 × 20 cm en Relleu pur, amb escales d’1:50.000 a 1:500.000. El pas de la malla s’ajusta a les proporcions i a les línies de tall. El terreny es previsualitza per fragments en maquetes dividides dels dos modes. Les proves del panorama de 100 × 20 cm amb dades simulades comproven quatre fragments de previsualització i les mateixes cotes als talls de l’exportació.

Controls al navegador: panorama de 51 × 10 cm amb relleu real de 25,5 × 5 km a 1:50.000, en tres peces. Tamariu de 30 × 30 cm en Model complet mostra el terreny durant el càlcul de vies i acaba amb quatre peces. L’exemple de l’eix pirinenc prepara 450 × 90 km a 100 × 20 cm. Queda mesurar la generació completa d’aquest retall i validar-ne el laminat.

## v0.22.17 — Canvi de mida al mateix projecte

La mida s’edita des de «La teva maqueta». El retall conserva el centre i el gir, s’amplia quan cal per adaptar les proporcions i respecta els límits d’escala. Els traços del pinzell es traslladen al retall nou. La maqueta anterior es pot descarregar mentre la mida nova està pendent de generar. Al navegador, la mostra de Tamariu de 15 × 15 cm ha passat a 18 × 18 cm amb el mateix retall i un traç de goma conservat. També s’han comprovat les mides rectangulars, el límit d’escala i la tornada a la mida generada. Pendent de validació d’ús.

## v0.22.16 — Acabat de les previsualitzacions

La mostra il·lustrativa es retalla a escala constant i mostra més superfície i detall quan augmenta la mida. L’ombrejat és continu. Es manté el 20 × 15 cm com a únic rectangle predefinit. Control visual local del 20 × 15, el 30 × 30 i el 40 × 40. S’han recorregut les set mides amb el teclat i s’ha verificat el 15 × 20 personalitzat. Pendent de validació d’ús.

## v0.22.15 — Previsualització de mides i talls

El selector inicial mostra les vuit mides i les personalitzades sobre la mateixa taula. El pla de tall coincideix amb l’exportació. El diàleg de versions mostra l’enllaç al changelog complet a la capçalera. Revisió local a 1280 × 720 i 1100 × 680. Vuit mides verificades amb teclat i 40 × 20 cm comprovat amb dues peces. Pendent de validació d’ús.

## v0.22.14 — Diverses plaques en un sol 3MF

L’usuari confirma que el projecte de Tamariu 40 × 45 cm s’obre amb les quatre plaques a Bambu Studio. El 3MF amb plaques passa a ser el format per defecte de les maquetes dividides a Bambu. El ZIP de peces queda al menú de descàrrega. [Control de Tamariu](../RO-024-RESULTATS.md#projecte-bambu-amb-quatre-plaques-a-la-v02214)

## v0.22.13 — Filament per peça a Bambu Studio

L’usuari valida al laminador el control de Montserrat amb filament per peça. Les franges desapareixen i el temps estimat passa de 3 dies i 21 h a 3 dies i 17 h. El mateix format s’aplica a l’exportació de Bambu Studio. [Prova de laminat](../RO-024-RESULTATS.md#filament-per-peça-a-la-v02213)

## v0.22.12 — Senders i aigua continental

Els senders tenen un mínim de 0,30 mm i una amplada ajustable que es desa a la galeria local. El 3MF de control confirma que a la cota de 0,2 mm hi ha terreny i mar. Rius, rierols i llacs tenen una capa de 0,65 mm sobre terreny sòlid. Pendent de revisió al laminador. [Control d’aigua](../RO-024-RESULTATS.md#capes-baixes-del-model-complet-a-la-v02212) · [Amplada dels senders](../RO-052-CONTINUITAT.md#amplada-dels-senders-a-la-v02212)

## v0.22.11 — Més cobertura del paviment independent

L’encaix del paviment es resol per trams. El control en vessant verifica la secció plana al llarg del camí i a les vores, el suport, la divisió en peces i la recuperació després d’una fallada local. Queda pendent revisar el retall de Marganell al visor i al laminador. [Mesures](../RO-051-PERFILS-VIARIS.md#més-cobertura-del-paviment-independent-a-la-v02211)

## v0.22.10 — Paviment independent entre cruïlles

El Model complet prova el paviment nou per defecte. El retall de Marganell de l’usuari recupera quatre trams entre cruïlles. Queda pendent validar la maqueta al visor i al laminador. [Control de Marganell](../RO-051-PERFILS-VIARIS.md#paviment-independent-entre-cruïlles-a-la-v02210)

## v0.22.9 — Paviment nou en retalls reals

L’usuari valida el cupó gran. El generador admet la prova optativa `?paviment=nou` en Model complet. El control de Marganell recupera tres fragments i conserva la resta de la xarxa amb el càlcul habitual. [Mesures i límits](../RO-051-PERFILS-VIARIS.md#primera-prova-en-retalls-reals-a-la-v0229)

## v0.22.8 — Xarxa viària de 120 × 120 mm

Un cupó sintètic combina vies sinuoses, una cruïlla en T i un pont sobre una segona via. Es comproven els enllaços sense graó, el pas inferior i el contacte entre el paviment i el terreny. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#xarxa-viària-de-120-mm-a-la-v0228)

## v0.22.7 — Túnel amb rasant compartida

L’usuari valida el cupó de pont. El cupó de túnel conserva una rasant del 4% als dos accessos i a l’interior. Es comproven les dues boques obertes i el pas continu al 3MF. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#túnel-amb-rasant-compartida--v0227)

## v0.22.6 — Pont i via inferior al nou paviment

L’usuari valida la rasant suavitzada de la corba. Al cupó següent, un pont recte conserva el pendent de les calçades d’accés als dos estreps i deixa 3,67 mm de pas lliure sobre la via inferior. El 3MF queda disponible per a la validació de l’usuari. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#pont-sobre-una-via-inferior--v0226)

## v0.22.5 — Rasant contínua a la corba del cupó

La vista lateral del primer cupó de corba mostrava replans als girs. El nou traçat els substitueix per arcs i una rasant interpolada. La part ascendent puja de forma contínua a la malla exportada i la T conserva la cota comuna. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#rasant-contínua-a-la-corba--v0225)

## v0.22.4 — Corba i cruïlla en T en vessant

El cupó recte queda validat per l’usuari. Al nou cupó, les seccions de la corba tenen un desnivell transversal inferior a 0,00002 mm i els nou punts de la cruïlla comparteixen cota. Es lliura el 3MF per comprovar al laminador. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#cupó-de-corba-i-cruïlla--v0224)

## v0.22.3 — Cupó de paviment en vessant

Pilot de calçada a la cota de l’eix, amb seccions transversals planes i suport de terreny sota tot el paviment. El cupó 3MF conserva els dos materials. El motor nou es pot provar amb el control reproduïble d’una recta en vessant. [Cupó i mesures](../RO-051-PERFILS-VIARIS.md#cupó-de-paviment-en-vessant--v0223)

## v0.22.2 — Perfils de vies amb cotes fora del retall

Si falta una cota fora de la maqueta, es torna a calcular el perfil dins del retall amb un marge de 5 m. El retall de Millau sud passa de 13 a 17 perfils aplicats. Una part de l’A75 segueix el terreny quan les comprovacions de ponts, túnels o unions fallen. [Diagnòstic i mesures](../RO-051-PERFILS-VIARIS.md#millau-sud-a-la-v0222)

## v0.22.1 — Calçades de l’accés sud de Millau

Es recuperen els dos perfils de l’A75 després de comprovar la separació entre el paviment i la volta excavada. L’amplada estimada per a autopistes de sentit únic evita el solapament observat al retall de l’usuari. Deu seccions transversals mesurades a la malla final. [Diagnòstic i mesures](../RO-051-PERFILS-VIARIS.md#accés-sud-de-millau-a-la-v0221)

## v0.22.0 — Consolidació de les vies

Els dos perfils pendents de Sant Salvador tenen enllaços que superen el pendent admissible. Les reserves de traçat asimètriques provades tampoc resolen els enllaços. Es publica amb el paviment sobre el terreny en aquests trams. Els controls de Sant Salvador, Millau a dues escales i el ferrocarril de 800 m superen l’auditoria. [Diagnòstic i comparativa](../RO-051-PERFILS-VIARIS.md#transicions-pendents-a-la-v0220)

## v0.21.9 — Signatura d’ortogra.fi

El peu incorpora la signatura centrada de Plec amb el logotip i l’enllaç a ortogra.fi.

**Control de Montgròs.** Un cupó de 19 × 13 mm extret de la maqueta conserva el pas al punt del torrent amb capes de 0,10 i 0,20 mm a Bambu Studio. El control de 0,20 mm també passa amb quatre materials. [Laminat](../RO-033-CONTROLS-PROCEDIMENTALS.md#laminat-del-cupó-de-montgròs)

## v0.21.8 — Tauler de la C-37 a Montgròs

La unió entre tessel·les conserva el traçat més llarg quan l’altre hi queda contingut. El retall de Sant Salvador a 1:20.000 recupera el pont al torrent de Montgròs. Les dues connexions amb la C-37 tenen paviment a banda i banda i la diferència de cota mesurada és inferior a 0,007 mm. Pas lliure de 0,27 mm pendent de comprovar al laminador. [Resultats](../RO-033-CONTROLS-PROCEDIMENTALS.md#torrent-de-montgròs)

## v0.21.7 — Coberta dels túnels estimats

Un descens limitat recupera l’obertura de Sant Salvador a 1:20.000. Comprovacions sobre la malla exportada de pas a les dues boques i de sòlid al sostre i a la base al tram cobert. [Resultats](../RO-034-OBERTURES.md#sant-salvador-a-120000)

**Bateria a dues escales.** Sis malles auditades. Es conserven els enllaços de pont dels controls i es recuperen perfils a Sant Salvador, Millau i el ferrocarril de 800 m. S’ha identificat un fragment de pont omès al torrent de Montgròs. [Comparativa](../RO-051-PERFILS-VIARIS.md#bateria-repetida-amb-v0217)

## v0.21.6 — Transicions de la C-37

Una reserva més llarga de traçat recupera un tercer perfil de la C-37 a Sant Salvador a 1:10.000. Queden dues omissions d’enllaç i un creuament sense cota acreditada. El control ferroviari de 800 m conserva la rasant. [Resultats](../RO-051-PERFILS-VIARIS.md#transicions-amb-v0216)

## v0.21.5 — Mides i guies de tall

Tria inicial amb 10 × 10 cm i mides personalitzades. El visor i l’exportació comparteixen el límit de 25 cm i les mides de les peces.

**Control local de Tamariu, 40 × 45 cm.** S’han vist les dues guies discontínues en zenital i en perspectiva. El traç es distingeix menys al bosc dens. El ZIP descarregat al navegador conté quatre 3MF de 200 × 225 mm. El plànol i les cares de tall de les quatre malles coincideixen a X = 200 mm i Y = 225 mm en coordenades de muntatge.

**Represa de la 0.22.** Primer, transicions de la C-37 a 1:10.000. Després, diagnòstic de la coberta del túnel a 1:20.000 i repetició de la bateria a dues escales. El laminat dels controls de tall queda com a comprovació independent. [Ordre de treball](../BACKLOG.md#ordre-de-treball)

## v0.21.4 — Unió de paviment

La unió en coordenades locals i la correcció del sentit de cares en prismes aïllats recuperen perfils en els dos retalls afectats de la bateria. [Resultats](../RO-051-PERFILS-VIARIS.md#repetició-amb-v0214)

## v0.21.3 — Perfils de vies principals amb MET5

Els eixos de superfície es retallen abans de mostrejar el MET5. El planificador conserva cinc perfils troncals al retall sud-oest de Sant Salvador de Guardiola, un més que abans. El resultat integrat i el laminat del túnel i el pont queden pendents. [Control de la C-37](../RO-051-PERFILS-VIARIS.md)

## v0.21.2 — Lliurament de la graella MET5

El missatge del navegador al procés de geometria conserva el ràster numèric. Prova de regressió amb còpia estructurada en tots dos modes. El cupó local dels Degotalls té un resultat satisfactori segons l’usuari.

## v0.21.1 — MET5 al Pedraforca

MET5 seleccionat automàticament en retalls amb cobertura completa. Dos 3MF auditats al Pedraforca. Als Degotalls falta la transformació del núvol terrestre. [Resultats i comprovacions](../RELLEU-ROCOS.md)

## v0.21.0 — Control d’exportació per altura i rasants

El cupó del Bages permet consultar materials per altura. Rajadell i els Rasos–Gallina Pelada queden com a controls de laminat. Una prova sintètica amb carretera i ferrocarril en dues escales verifica un radi intermedi i un canvi de pendent més progressiu. Queda pendent el contrast visual en retalls reals.

## v0.19.8 — Perfils suaus i controls del mapa

L'opció experimental de Vies arrodoneix els canvis de pendent de les
carreteres principals. Els perfils ferroviaris provinents d'eixos
compatibles prefereixen un pendent constant entre extrems, sempre que
respecti el relleu i els límits de separació. Els punts transversals
que coincideixen a la precisió de sortida es consoliden abans de
construir la unió.

El control local de Rajadell de 150 mm i detall 36 aplica quatre perfils
i un túnel en 26,06 s. Les sis capes superen l'auditoria de malles. Un
perfil s'omet pel creuament amb un túnel sense cota acreditada. Queden
els dos extrems coneguts limitats pel retall i el contrast de les
terminacions i del ferrocarril en altres llocs.

«Projecte nou» passa al panell esquerre. El tirador és circular i el
restabliment d'orientació usa el [compàs de Lucide](https://lucide.dev/icons/compass).
386 proves ordinàries i compilació correctes. Revisió de la interfície a
1280×720 i 1600×900. La maqueta de Rajadell amb l'opció marcada conserva
l'exportació habilitada.

## v0.19.7 — Catastre per blocs

RO-044 descarta els identificadors contradictoris i conserva la resta
d'edificis. Un conflicte detectat després d'un bloc retira l'element
de la vista provisional. El motor valida la capa final abans d'habilitar
l'exportació. Si falla un bloc, es recupera l'última capa confirmada.

383 proves ordinàries i compilació correctes. A Tamariu s'ha verificat
la primera generació amb Catastre, la vista provisional i l'avís final
amb respostes controlades del servei.

## v0.19.6 — Tria de mida al centre i límit d'escala

RO-053 situa les set mides proporcionals al centre. La tria obre Territori,
primer de quatre apartats i punt de generació. «Projecte nou» reinicia la
vista i els ajustos. La divisió en peces passa al panell dret i s'activa
per defecte a les mides grans. La importació pròpia queda ajornada.

21 proves dirigides i compilació correctes. Revisió a 1280×720 i 1600×900,
generació de 150×200 mm i reinici. A Rajadell, el límit general d'1:20.000
s'aplica a 15×15 cm. A 40×40 cm el selector s'atura a 1:15.900 i ajusta
el topall amb el gir segons les tessel·les disponibles.

## v0.19.5 — Inici guiat i controls del territori

RO-053 demana confirmar peça i territori abans de la primera generació.
La vista inicial mostra una invitació estàtica. Triar un exemple situa el
mapa. Territori inclou el tirador amb control de teclat, el retorn al nord,
un selector d'escala per passos i els ajustos d'exageració i detall.
El zoom pot situar el selector entre dos passos.

Sis proves de selecció, exemples i historial del pinzell superades.
Compilació correcta. Revisió local a 1280×720 i 1600×900 amb arrencada
sense generació, confirmacions, canvi d'exemple després de fer zoom,
arrossegament, gir amb teclat, retorn al nord i escala intermèdia.

## v0.19.4 — Actualització de vies sobre el terreny preparat

RO-053 separa el càlcul incremental de vies. Es reutilitzen el camp
d'altures, les malles de base sense excavar i els edificis. Les unions
i els túnels es recalculen quan canvien les cotes de la via. Els traços
es reapliquen i el navegador substitueix les malles noves sense reenquadrar.

381 proves ordinàries i compilació correctes. La regressió comprova
reutilització de terreny i edificis, traços, obertura i tancament de
túnels, i recuperació de la base. A Rajadell s'ha comprovat l'actualització
automàtica de camins i ferrocarrils, amb la vista zenital conservada.

## v0.19.3 — Ajustos de vies automàtics i descàrrega fixa

RO-053 aplica els canvis de vies automàticament sobre les dades del retall
vigent i conserva la vista durant el càlcul. El panell dret mostra les
capçaleres i la descàrrega encara que el contingut obert tingui scroll.
El format triat al desplegable inicia l'exportació i es recorda durant
la sessió. A Rajadell s'ha verificat un canvi de realç de +0,5 mm i la
preparació del 3MF estàndard des del desplegable. Revisió local a
1280×720 i 1600×900, amb Escape i retorn de focus al selector.
380 proves ordinàries i compilació correctes.

RO-050 iguala per defecte el realç de carretera i ferrocarril. Amb vuit
materials, les vies ferroviàries comparteixen material amb els edificis
i les carreteres mantenen el seu. La paleta de quatre agrupa les tres
categories inicialment i permet reassignar-les.

## v0.19.2 — Primer flux productiu RO-053 i límit del retall RO-052

L'usuari valida l'ordre i proposa provar accions al títol. La UI productiva
adopta els sis apartats i manté l'acció del pas fora del contingut amb scroll.
Navegar no torna a calcular la maqueta. El primer càlcul continua essent
conjunt; vegetació i edificis conserven les actualitzacions parcials.
Els traços es confirmen després d'una generació reeixida i es recuperen
en tornar al mateix retall, gir i mida durant la sessió.

RO-052: el recorregut dels dos enllaços pendents surt del cantell nord
abans que hi càpiga la pendent. Prova de retall/ampliació i avís verificat
a la maqueta real de Rajadell. No s'altera el tauler mesurat; el graó d'un
dels extrems encara és visible al quadrat. Laminat i altres retalls pendents.

380/380 proves ordinàries (67,9 s; mínim 2,71 GiB lliures), compilació
correcta i revisió del producte a 1280×720 i 1600×900. Comprovats el focus
en avançar, el mapa i el retall de la mostra inicial, els sis títols
visibles, la sortida del pinzell, l'avís de dos extrems i l'exportació
habilitada només amb els canvis aplicats. Demostració: confirmació,
aplicació i focus al botó següent. Els dos blocs que requereixen
4 GiB inicials no s'han repetit en aquesta iteració. Pages/CI no verificats.

## v0.19.1 — RO-052 corregit en controls i proposta RO-053 (2026-11-02)

Petició expressa de l'usuari: prioritzar el redisseny d'UX RO-053 en
paral·lel a la geometria RO-052. Proposta i prototip separats de la UI
productiva fins a revisió; un únic propietari de la integració geomètrica
i una sola operació pesada alhora en aquest portàtil.

El cas del rectangle girat es reprodueix en menys d'un segon. Les cotes
de metadades són correctes però el material real presenta el graó. La
correcció conserva el paviment que ja pertany al mateix material i retira
només l'obertura i els paviments d'altres categories, evitant restar-lo
i unir-lo de nou sobre cares gairebé coplanàries abans del Float32 final.
31 controls passen en 2,52 s, amb almenys 4,94 GiB lliures, sense canviar
toleràncies ni eliminar la regressió. La suite detecta quatre casos reals
amb seccions plegades: normals interpolades entre els vèrtexs cartogràfics
i espai de mitra dins del tauler resolen el primer revolt sense canviar
traçat, XYZ mesurats ni DEM. La prova del revolt ara construeix el sòlid.

Suite ordinària final **377/377**, 58,565 s, heap 512 MB i mínim 5,18 GiB
lliures. Dos fitxers integrats seqüencials, heap 1.536 MB: 5/6 inicials en
225,354 s, mínim 3,77 GiB; la fallada restant era només `undefined` absent
en JSON. Corregida com a llista buida i repetida la prova afectada: 1/1 en
0,729 s, mínim 5,42 GiB. **383 casos diferents verificats** entre passades,
no una única passada final conjunta de sis proves pesants. Una sola cua
pesada alhora i cap llindar de memòria traspassat.

Controls reals regenerats en 3MF estàndard, sense arbres i RO-051
desactivat: Rajadell 150×150 mm, 10,238 s, i 150×200 mm / 25°, 6,305 s.
Un túnel aplicat cadascun i auditoria sense errors. Tauler principal amb
11/12 pilars i dos enllaços. Al quadrat queden dos extrems `no gentle join`
(`ifc-114729`, `ifc-132561`), conservats als avisos. [Resultats i models](../RO-052-CONTINUITAT.md).
RO-052 continua obert per a aquests extrems, contrast general i laminat.

RO-053 entrega [proposta i pilot](RO-053-UX.md) amb prototip públic
independent: Peça → Territori → Terreny → Vegetació → Vies → Edificis.
36 comprovacions lleugeres correctes; revisió visual principal a 1280×720
i 1600×900, inclosos traços conservats, arbres ocultats, recuperació
d'errors i exportació de revisió bloquejada quan cal. Recuperació visible
al centre encara que el sidebar es desplaci. Sense xarxa, generació real
ni canvis generals a la UI productiva; ordre i pilot pendents de l'usuari.

Compilació final correcta en 3,72 s (heap 512 MB; mínim 4,95 GiB lliures),
amb els avisos previs de mida de paquet i `node:module` de Manifold.
Versió compilada oberta localment: model inicial complet amb 4.747 arbres,
23 fragments d'edificis, exportacions habilitades i footer v0.19.1. Revisada
a 1280×720 i 1600×900: quatre menús visibles, scroll intern, absència del
marc exterior i changelog correcte. Cap comprovació remota de Pages/CI.
Backlog: 53 identificadors estables, 17 línies obertes, sis ajornades i
30 arxivades; 216 enllaços/àncores locals verificats. Observacions originals
de MILLORES-BUGS.md intactes.

## RO-053 — Prioritat de flux per etapes recollida (2026-11-02)

L'usuari reitera que el flux granular no pot quedar perdut a la conversa:
preparació de mida d'impressió, selecció d'ubicació/zoom i construcció de
terreny, vegetació, vies i edificis en passos controlables. Es registra
RO-053, P1, a la vista prioritària i al detall del backlog, i s'afegeix un
avís visible al punt de represa del portàtil. L'ordre proposat continua
obert a estudi; disseny i implementació encara pendents. Es preserven
edicions manuals, dependències, memòria cau, coherència de transport i
validacions per etapa com a criteris. Millau es recull explícitament a
RO-033 com a cas d'omissions/geometries anguloses segons zoom i retall.
Canvi només documental; no es modifica ni es dona per resolt RO-052.

## v0.19.0 PARCIAL — RO-052 i retirada del marc (2026-11-02)

Tancament expressament demanat per l'usuari per apagar l'equip i reprendre
al portàtil: s'ha de publicar l'estat actual encara que hi hagi feina a
mitges. **RO-052 continua obert.** [Represa exacta](REPRESA-RO-052.md).

Política comuna d'amplada, identitat del traçat, encaixos amb cota del
segment real, boques/paviments i retirada del marc implementats. La suite
ordinària va passar 370/370 en 39,086 s, heap 512 MB, mínim 43,78 GiB,
abans del darrer refinament transversal. Els controls previs es van generar
en 7,602 s (150×150 mm) i 3,323 s (150×200 mm, 25°), amb auditoria sense
errors; van revelar una discrepància de centre fins a 0,0911 mm.

Refinament de perfils complets desat (`transport-sections`, `across`,
`surfaceBreaks`, caps re-triangulats), però última selecció final **12/13**:
falla la boca inicial del rectangle girat amb cotes 7,06837 / 7,17250 /
7,35417 mm. No s'ha afluixat ni eliminat la regressió. Compilació final
correcta en 2,85 s. Blocs pesants, suite final, models regenerats i revisió
visual pendents. Cap procés o agent queda en marxa. Diagnòstics i 3MF
anteriors preservats a `work/arxiu/repro/ro052/` com a evidència, no com a models
finals per imprimir. No s'han comprovat Pages/CI remotament.

L'usuari autoritza corregir la continuïtat i l'amplada del traçat en
unions de ponts i túnels, amb agents en paral·lel, validar nous models,
actualitzar el backlog i publicar l'entrega amb commit i push. També
demana retirar «Marc exterior» del sidebar dret i ajornar-lo. Es reparteix
política d'amplada, boques/paviments, UI i integració de corredors entre
fitxers diferents; els càlculs pesants continuen seqüencials. Resultats
pendents de validar abans de publicar.

## v0.18.2 — RO-051, diagnòstic i primera optimització (2026-11-02)

Repositori reprès en l'equip de 64 GB des de `c74e992` / v0.18.1.
L'usuari autoritza mesurar el retall de 3 km i optimitzar abans de
plantejar paral·lelització; després autoritza agents per a revisió i
documentació. Els càlculs pesants es mantenen seqüencials.

Referència original completa al mateix equip: 189,274 s. La construcció
diferida i memoïtzada de les màscares d'obstacles redueix el model a
56,638 s (**70,1% menys; 3,34×**), sense paral·lelitzar. Només es calculen
dues de les catorze unions; operands i ordre originals conservats.
Catorze perfils aplicats i igualtat exacta dels resums d'omissions,
identificadors, recomptes de pilars i llums; set categories auditades
sense errors. La comparació de resums no és una comparació de tots els
buffers. [Mesures, variants rebutjades i reproducció](RO-051-RENDIMENT.md).

Controls: 2,4 km / detall 12 aplica sis perfils en 18,907 s; Rajadell
ICGC / detall 36 amb túnels aplica quatre perfils en 10,625 s, amb onze
pilars del viaducte, dos nous i un túnel excavat. Els 3MF de control són
a `output/`; revisió d'usuari, laminat i cupó físic pendents. El cas
d'1,5 km / detall 12 recupera els camins previs per un component de volum
nul: mateix error i resultat amb `c74e992`, encara pendent de corregir.
Els intents de màscares per ID i filtratge espacial s'han retirat perquè
alteraven el resultat; no s'han rebaixat criteris ni eliminat fragments
petits per acceptar-los. El prototip continua desactivat a la UI.

Validació final: **344/344 proves úniques correctes**. Bloc ordinari:
338 casos en 37,883 s, heap 512 MB i mínim 43,89 GiB lliures. Blocs
integrats, sols i seqüencials: ponts 2/2 en 45,649 s (mínim 43,43 GiB),
túnels 4/4 en 76,270 s (mínim 43,05 GiB), heap 1.536 MB. Nova regressió
de diferiment/reutilització i edició incremental d'edificis. S'ha corregit
només una fixture preexistent d'idiomes que depenia del locale del sistema
(`zz` → `en-GB`); cap canvi al nucli d'idiomes. Build correcte en 2,86 s,
amb els avisos previs d'empaquetat. No s'han comprovat Pages/CI remots.
Backlog actualitzat amb passos tècnics i comprovacions concretes d'usuari.

Petició de l'usuari posterior a la validació: publicar cada iteració amb
commit i push i repartir tasques independents entre agents. Pauta afegida
a AGENTS.md. Metadades, peu i historial actualitzats a v0.18.2; els dos
3MF verificats s'inclouen a `public/controls/ro-051/`, amb descripció i
enllaços al README/backlog, perquè no depenguin dels fitxers locals ignorats.
Les còpies són idèntiques als controls validats (SHA-256 comprovat).
Build de l'entrega v0.18.2 correcte en 2,82 s; peu i historial revisats
al navegador local a 1280 × 720, amb captures abans/després a `output/`.

L'usuari revisa els controls i observa discontinuïtats del traçat i canvis
d'amplada en unions de superfície, pont i túnel. S'obre RO-052, P1, amb
diagnòstic independent de geometria i buits de regressió. Els fitxers de
control no es donen per validats visualment; v0.18.2 publica l'optimització
de rendiment i registra aquest problema pendent, sense presentar-lo resolt.

## v0.18.1 — Túnels arquejats i punt de represa

Tancament parcial demanat per l'usuari per continuar en un ordinador de
64 GB. Els túnels es publiquen; RO-051 queda guardat com a prototip
**desactivat per defecte**, sense control a la UI i amb activació només
explícita `majorRoads:true`. [Represa i diagnòstic](REPRESA.md).

Túnels activats inicialment, volta parabòlica estimada i paviment de
0,3 mm del material de camí o ferrocarril. Base protegida, pisos limitats
al substrat i buits compartits entre materials. La transacció es manté
en Manifold fins a una materialització final, sense dividir les closques
interiors ni convertir resultats intermedis a Float32. No s'ha eliminat
el tetraedre petit de volum negatiu trobat al diagnòstic. La neteja només
retira components tancats exactament col·lapsats, amb comptador i avís;
preserva prismes positius i capes de 0,001 mm.

RO-051 segueix la proposta i decisió de l'usuari: «Afegir suports estimats,
mantenint el relleu intacte». Es retira el prototip de tall/terraplè abans
de publicar i s'integra una envolupant superior amb calçades planes en
secció, pendent acotat i pilars que eviten obstacles carregats. DEM i
camp d'altures conservats, comprovats exactament. Els obstacles només
afecten el retall físic; el que descartava Rajadell era un altre camí-pont
a uns 418 m fora del model. No s'ha afegit cap excepció geogràfica nova.
Les comprovacions de creuaments acreditats inclouen el realç ferroviari.

Control real amb prototip activat, ICGC, 150 mm i detall 36: quatre perfils viaris
aplicats, dos pilars nous i llum mostrejada màxima de 3,681 mm. El viaducte
conserva onze pilars i dues connexions; el túnel principal s'excava amb
paviment de camí. Un altre candidat s'omet per manca de coberta contínua.
El control dura 15 s i manté almenys 4,58 GB de RAM lliure. Alguns extrems
continuen sense enllaç suau i consten als avisos.

L'ampliació del prototip a 3 km s'interromp als 416 s, amb CPU activa i
memòria disponible. El diagnòstic situa la lentitud després dels perfils,
en la integració de capes i preparació de suports. Es conserva una captura
comprimida d'operació i un script local reproduïble. No es presenta aquest
lot interromput com una validació ni s'atribueix tot el cost a la RAM.

Punt publicable amb RO-051 desactivat: **342/342 proves úniques correctes**.
Bloc ordinari: 336 casos, 63 s, heap de 512 MB i mínim de 5,11 GB lliures.
Bloc exigent: sis casos, 180 s, heap de 1.536 MB i mínim de 4,18 GB lliures.
Inclou quatre retalls i detalls reals amb centreline lliure també al 3MF
serialitzat. Build correcte en 4,36 s, amb avisos habituals d'empaquetat.
UI local revisada a 1280×720: model preparat, túnels marcats inicialment,
control i ajuda visibles amb scroll intern, capçaleres i footer conservats.
Captura local `output/v0.18.1-controls-desktop.png`; cap canvi de CSS.
168 enllaços/ancoratges locals i 51 identificadors comprovats. Sense
comprovació remota de Pages/CI. Laminat i impressió pendents d'usuari.


## v0.18.0 — Ferrocarrils, portals i cobertes de la font

Tres fronts autoritzats en paral·lel: categoria ferroviària i realç independent RO-050; túnel sud de Rajadell RO-034; cobertes i volums singulars RO-032. S’incorporen dades OSM originals amb selecció explícita i es conserva el mode limitat pla. Les dades paramètriques no s’etiqueten com a malles mesurades. Les proves locals, validació de l’usuari, laminat i impressió continuen diferenciades; resultats detallats als informes de cada línia.

**Verificació final:** 284 casos únics correctes, executats en blocs. A
512 MB de heap passen 281 casos i dos fitxers integrats excedeixen aquest
pressupost; executats sols i seqüencialment a 1.536 MB, els sis casos dels
dos fitxers passen (tres ja constaven al primer bloc). Cap fallada pendent.
El bloc exigent dura 175 s i manté un mínim de 4,24 GB de RAM lliure. La
revisió final dels missatges compactes repeteix les set proves d'excavació:
7/7 en 0,5 s. Build final correcte en 4,15 s, amb avisos habituals de mida.
157 enllaços/ancoratges locals i 50 identificadors estables comprovats.

Controls i llegenda revisats a 1280×720 abans dels reinicis. La revisió
visual final del túnel, laminador i impressió queden explícitament pendents
d'usuari; no es torna a automatitzar el navegador després dels bloquejos.
RO-032 continua obert per disponibilitat remota i cobertes de Tamariu;
els errors reals d'Overpass i l'alternativa simplificada estan documentats.
No es fan comprovacions remotes de Pages ni CI.

Durant els reinicis, els canvis van quedar desats abans de publicar.
Controls/llegenda revisats localment a 1280×720 i build correcte. Els
serveis Overpass esgoten el temps d'espera; l'alternativa conserva els
edificis amb avís i no s'afirma que la càrrega remota de cobertes funcioni.
El control integrat de quatre casos de túnel i 3MF ha passat; la suite
completa ha quedat interrompuda pels talls de l'entorn. La lectura XML de
les proves s'ha canviat a iteradors i arrays tipats per evitar còpies
massives de captures. En reprendre s'han mesurat només 0,83 GB de RAM
lliure de 15,49 GB; no s'atribueix una causa definitiva als tancaments.
La verificació pendent es completa posteriorment amb una única operació
pesada i consum acotat, tal com consta al resum final.

Diagnòstic posterior: la nova regressió dels prismes llunyans fallava pel
reordenament de vèrtexs en compactar-los. L'informe intentava expandir una
comparació numèrica massiva. Amb una asserció compacta, el problema es
reprodueix en 0,4 s; corregit l'ordre dels buffers, les set proves del
fitxer passen en 0,6 s. No s'ha eliminat ni rebaixat la igualtat exacta.
L'usuari ha alliberat memòria i s'han mesurat 5,7 GB disponibles. La suite
es reprèn sola amb heap de 512 MB i aturada sota 1,6 GB lliures; 256 MB
era insuficient per al cas integrat de Rajadell.

## Anotacions rebudes per al lot v0.18

| ID | Observació de l’usuari abans de resumir-la |
| --- | --- |
| RO-034 | Experimental integrat; pendent d’usuari. Comprovat al model default de Rajadell, a la banda sud hi ha un túnel al món real però a la maqueta no s'hi aprecia cap obertura, simplement la carretera "acaba" a una banda de la muntanya i continua a la següent |
| RO-024 | Al laminador hi ha alguns artefactes estranys (per exemple, algunes regions de vegetació i arbres on en una capa determinada es renderitza tota en marró-terra, o alguns edificis que també tenen alguna capa en particular amb un altre color). Sembla més un problema de laminador que del nostre projecte, però hem d'estar atents |
| RO-032 | Cal pujar de prioritat i abordar-ho si podem. Caldria incloure aquí les geometries més reals d'edificis singulars (allà on existeixin les parametritzacions): torre Agbar, Sagrada Família, etc., com a llocs amb perfil reconeixible i que caldria conservar si és possible. |

Ferrocarrils: capa pròpia amb increment seleccionable de +0,5 o +1 mm sobre el realç dels camins. Treball en tres fronts en paral·lel autoritzat; RO-032 puja a P1 i inclou singulars amb dades accessibles. Les cobertes planes del mode limitat continuen sent una decisió d’usuari.

## v0.17.0 — Suports a escala i obertures experimentals

Treball en tres fronts autoritzat per l’usuari: pilars (RO-033), túnels (RO-034) i reorganització del backlog. Captura de zoom out amb un sol pilar: incidència reproduïda i tractada amb cap adaptat, espaiat físic i diagnòstic de llums. L’opció de túnels és estimada, explícita i desactivada inicialment; no s’atribueixen dades constructives inexistents. Validacions locals i límits als informes [suports](RO-033-SUPORTS-ESCALA.md) i [túnels](../RO-034-OBERTURES.md).

262 proves i build correctes; comprovació local de navegador i 3MF real a 3 km: viaducte principal amb 8 pilars i un component. Els túnels d’aquesta regió remota s’ometen amb avís, mentre el cas de control de la mostra en detall ràpid sí que passa: 3MF real llegit i 12 segments del pas central lliures en tres malles. RO-034 continua obert per a generalització; no es pressuposen laminat ni impressió.

Anotacions de l’usuari incorporades: plaques ajornades i menú retirat; selector de color del marc retirat, preview negre; exemples carregats en canviar la selecció. RO-040 arxivat com a validació limitada d’ús, amb casos límit a RO-044. RO-048 i RO-049 validats i arxivats; impressió i laminador continuen a RO-024. El preview fotorealista estàtic es registra com a objectiu posterior de RO-012. Les notes originals no s’han modificat.

## Anotacions de l’usuari sobre v0.16 i reorganització

Es conserven les anotacions abans de resumir el backlog; les validacions d’ús no acrediten encara laminat o impressió.

| ID | Anotació rebuda |
| --- | --- |
| RO-011 | Per estudiar |
| RO-023 | UX implementada; fonts pendents |
| RO-024 | Fonaments en validació |
| RO-026 | En estudi |
| RO-032 | En estudi |
| RO-033 | Procedimental integrat; en validació |
| RO-034 | Dades insuficients al cas de prova |
| RO-035 | Per estudiar |
| RO-019 | Setup preparat; traduccions pendents |
| RO-040 | Validat aparentment, no comprovat en moltes possibles situacions |
| RO-014 | Validat, però eliminar opció de triar color, és absurd, el color serà del material imprès. Al preview ho deixem en negre i ja està. |
| RO-016 | Validat però molt millorable en molts aspectes. Treiem opció del menú i ajornem aquesta tasca per futures iteracions, per centrar-nos de moment en funcionalitat i qualitat del model. |
| RO-012 | Més que un objecte que representi una taula a sota, el que busquem és un preview estàtic, una imatge renderitzada fotorealista a partir del model dissenyat, amb textures realistes: una paret de fons, la taula amb estris escolars a sobre, la maqueta com es veuria impresa amb tons mat, etc. |
| RO-044 | Implementat; pendent de validar |
| RO-045 | Implementat; pendent de validar |
| RO-046 | Validat, però que carregui el model en modificar la selecció, no via clic de "carrega l'exemple" o similar. El canvi del dropdown activa la petició |
| RO-048 | Validat |
| RO-049 | Validat |
| RO-003 | Ajornat |
| RO-025 | Ajornat |
| RO-017 | Ajornat per l’usuari |
| RO-047 | Ajornat; proposta |

## v0.16.0 — Ponts procedimentals integrats

RO-033 incorpora generació de taulers amb perfil estimat entre extrems DEM, pilars i enllaços. Rajadell manté la seva excepció geogràfica. [Implementació i comprovacions](RO-033-PROCEDURAL-CORE.md): proves del nucli, retalls moguts/girats i mides físiques variables, generació sense excepcions i pas inferior obert. 241 proves i build correctes. Navegador i 3MF locals comprovats; laminat, impressió i contrast en altres llocs continuen pendents. L'usuari demana publicar aquest bloc i aturar els processos; no s'obren tasques noves.

## v0.15.1 — Punt estable de continuïtat geogràfica

Rajadell es carrega per ubicació també en moure o ampliar el retall fora de la mostra. Proves locals de càrrega/regressió i build. Punt parcial publicat per petició de l’usuari mentre es prepara el motor procedimental general; RO-033 segueix obert.

## Decisió posterior a v0.15.0 — Procedimental com a via general

L’usuari aprova visualment Rajadell i fixa com a prioritat la generació
procedimental de ponts amb evitació de camins i edificis. Es conserva
l’excepció ja disponible, sense crear un catàleg mundial de plànols; altres
casos específics només sota demanda. Revisió del codi: suports i enllaços
reutilitzables, però la reconstrucció dels taulers fora de les mostres encara
no està integrada. RO-033 passa a P1 i continua obert. S’actualitzen
[arquitectura](../../ARCHITECTURE.md) i [prioritats](../BACKLOG.md); sense canvis de
funcionalitat ni versió nova. Validació visual distingida de laminat/impressió.

## v0.15.0 — Pilars, enllaços i camins realçats

Captures d’extrems flotants rebudes de l’usuari; no són una validació de contacte físic. [Implementació i proves](RO-033-SUPORTS-I-ENLLACOS.md): pilars amb evitació d’obstacles, dues connexions al viaducte principal, unions de sòlids i realç opcional. 222 proves i construcció locals correctes. RO-033 continua obert per a fidelitat i laminat; nou RO-049 pendent de validació. Cap validació d’usuari arxivada en aquesta iteració.

## v0.14.0 — Implementació local, sense noves validacions d’usuari

Primer tauler real del viaducte incorporat a la mostra i al 3MF; [dades,
comprovacions i límits](RO-033-IMPLEMENTACIO.md). Estudi de túnels amb revisió
de l’agent principal: [fonts insuficients per al buit real](RO-034-DADES-IFC.md).
[Llibre d’estil](../../DESIGN.md) obligatori per a contribucions i delegacions,
amb tokens compartits i revisió visual. 217 proves, construcció i navegador
locals correctes. Cap entrada arxivada ni validació física presumida; RO-033,
RO-034 i RO-045 continuen al backlog. Pages/CI remots els comprova l’usuari.

## Validacions i observacions de l’usuari sobre v0.6.0

Es conserven aquí les anotacions de totes les cel·les d’estat abans de reorganitzar el backlog. «Validat però…» conserva la millora pendent al backlog actiu; «aparentment» no és una validació completa en tots els escenaris.

| ID | Anotació de l’usuari |
| --- | --- |
| RO-001 | Validat |
| RO-002 | Per estudiar |
| RO-003 | Ajornat |
| RO-004 | Validat però millorar. Controls d'escala moguts a un apartat propi, controls de "Colors i materials" els passen completament al sidebar dret, perquè aquí només hi tenim l'opció per triar quants materials i res més |
| RO-005 | Validat |
| RO-006 | Validat però millorar fluxe |
| RO-007 | Validat |
| RO-008 | Millorar layout del popup per encabir-ho sense haver de desplegar "Fonts cartogràfiques i projectes oberts". Podem utilitzar layout a doble columna a la part inferior (sobre l'autor - fonts i projectes oberts) |
| RO-009 | Fons de la icona quadrat, no rectangular, per aprofitar millor l'espai disponible |
| RO-010 | Validat |
| RO-011 | Per estudiar |
| RO-012 | Ajornat |
| RO-013 | Validat |
| RO-014 | Ajornat |
| RO-015 | Pendent de validar |
| RO-016 | Ajornat |
| RO-017 | Ajornat |
| RO-018 | Validat però sistema de rotació molt poc intuïtiu. Millor passar-ho d'alguna forma al mapa o inventar-se alguna altra forma. La rotació màxim entre -90º i 90º, no cal més (de fet, només amb 0-90º és suficient) |
| RO-019 | Ajornat |
| RO-020 | Validat |
| RO-021 | Validat |
| RO-022 | Validat |
| RO-023 | Validat aparentment, però no puc garantir en diferents escenaris |
| RO-024 | Per estudiar |
| RO-025 | Ajornat |
| RO-026 | Per estudiar |

## Entrades completament validades

### RO-001 — Pics de relleu i efectes sobre edificis

**Validat / tancat (2026-11-01):** l’usuari confirma que sembla solucionat i demana tancar RO-001. Es conserva l’informe de proves i la distinció entre el mecanisme simulat i el navegador de l’usuari. Reobrir si reapareix amb dades concretes.

**Correcció candidata (v0.4.2, 2026-11-01):** lectura binària WebP/PNG sense canvas, amb hashes i diagnòstics de tessel·les a la procedència. [Informe i comprovacions pendents](RO-001-DIAGNOSTIC.md).

**Resultats locals:** quatre tessel·les de Tamariu comparades byte a byte amb libvips/sharp; prova de soroll simulat que crea un pic de 256 m i eleva l’edifici; sis generacions de geometria amb tres malles idèntiques per entrades idèntiques i terreny conservat en desactivar arbres/edificis. 44 proves i construcció estàtica superades.

**Historial de la validació:** inicialment es va demanar confirmar a Brave si desapareixien els pics intermitents amb v0.4.2. La protecció de lectura de canvas continua sent una hipòtesi sustentada, no una causa demostrada directament al seu navegador. L’usuari va informar de tres simulacions sense deformacions i, posteriorment, ha confirmat que sembla solucionat i ha demanat tancar l’entrada. La comprovació directa del navegador afectat no s’havia completat.

**Observació:** l’usuari veu habitualment un pic i de vegades dos, en posicions aparentment variables; poden elevar també els edificis pròxims. La sospita que siguin un càlcul nostre és una hipòtesi, encara no una causa demostrada. Es reobre la línia de fiabilitat del relleu tractada anteriorment: les reparacions de mostres de la v0.2 no tanquen aquest nou avís.

**Si reapareix:** conservar regió, ajustos, diagnòstics i 3MF afectat per reobrir el cas; comparar dades, malla i preview. No hi ha feina activa sobre RO-001.

**Per validar:** reproducció documentada abans/després, proves de regressió sobre la causa trobada i sèrie d’execucions amb les mateixes entrades sense nous pics. Comprovar també 3MF/STL, edificis propers i una zona amb penya-segats reals, que no s’han d’aplanar. La comprovació local ja existent d’altituds invàlides no és evidència suficient per tancar-lo.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-005 — Més espai útil al preview

**Implementat a v0.5.0, pendent de validar (2026-11-01):** eliminat el subheader; controls, ajuda i estats dins del preview. En la comprovació local a 1280 × 720, la vista ocupa tot l’espai de 630 px entre header i footer. Canvis pendents i errors es mantenen en regions accessibles; exportació bloquejada fins a generar. Detectada i corregida la desaparició visual de la barra sobre el canvas animat, forçant-ne la composició en una capa pròpia. Falta validar-ne comoditat i visibilitat amb l’usuari.

**Abast:** retirar el subheader «Tamariu · Palafrugell» i el text «Càlcul al navegador»; situar Restablir, Vista zenital, ajuda de gestos i missatges d’actualització com a elements flotants dins del preview. Es conserva la identificació de la regió a la selecció i a les metadades.

**Per validar:** augment d’espai de model, controls llegibles sense tapar zones importants i sense interferir amb gir/zoom/pinzell. Els avisos de càlcul, errors i canvis pendents de generar continuen sent inequívocs i accessibles; no es perden en eliminar contenidors actuals. Relació amb RO-004 i RO-007.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-007 — Escala i triangles al sidebar

**Implementat a v0.6.0:** escala retirada del header i recompte de triangles traslladat a «La teva maqueta». L’escala només es mostra a les estadístiques del model (a banda del control d’escala sol·licitada). Comprovat al navegador; els triangles s’etiqueten com a complexitat, no precisió. Pendent de validar.

**Abast:** mostrar l’escala només a «La teva maqueta»; traslladar el recompte de triangles a estadístiques del sidebar. Només reconsiderar-ne la presència destacada si té una funció clara per a l’usuari.

**Per validar:** no hi ha duplicació al header i es conserven les dades útils. El nombre de triangles no es presenta com una garantia de precisió cartogràfica. Coordinar amb RO-005.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-010 — Transicions homogènies

**Promogut a P2 i implementat a v0.6.0 per petició de l’usuari:** transicions de color/vores i entrada de contingut de 220 ms; modals amb entrada i sortida i tancament accessible. Preferència de moviment reduït respectada per CSS i JavaScript. Durada de 0,22 s i Escape comprovats al navegador; avisos de càlcul/errors sense animació ni demora afegida. Pendent de validar l’experiència i el mode de moviment reduït al dispositiu de l’usuari.

**Abast:** transicions coherents d’aproximadament 220 ms en modals, popups i controls adequats. No imposar una animació a controls nadius que no la permetin bé.

**Per validar:** obertura/tancament i focus correctes, respecte per la preferència de moviment reduït i cap retard afegit als avisos de treball o als errors. Aplicar després d’estabilitzar els components de RO-004/RO-005/RO-008.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-013 — Marc a la previsualització

**Implementat a v0.6.0:** selector de marc visual negre, blanc o to de fusta, o sense marc. Adaptat a les dimensions reals del model, separat del grup de malles i del Worker. No modifica escala ni exportació. Comprovada la selecció al navegador amb model rectangular; el marc imprimible RO-014 continua ajornat. Pendent de validar.

**Proposta:** marc opcional al voltant de la maqueta, amb acabat blanc/negre o fusta segons el disseny que s’acordi.

**Proper pas:** definir secció, gruix, color, marge interior i relació amb la base. El marc de visualització ha de quedar distingit del model exportat i d’un futur marc imprimible.

**Per validar:** concordança amb mides rectangulars/quadrades i peces grans, sense alterar l’escala del terreny ni afegir el marc a l’exportació sense selecció explícita. Precedeix RO-014; pot existir sense RO-012.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-020 — Unions arrodonides dels camins

**Implementació:** v0.4.0. **Validació:** l’usuari confirma a la conversa que s’ha resolt el tema de les carreteres. Hi ha proves locals de girs, revolts tancats, punts repetits i amplada del traçat.

**Tancat dins d’aquest abast.** Reobrir si es troba un cas concret amb discontinuïtats; conservar com a regressió quan canviïn projecció, escala o retall.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-021 — Quatre materials i colors a Bambu

**Implementació:** exportador compatible disponible des de v0.2 i ajustos posteriors. **Validació:** l’usuari confirma que el 3MF s’obre com quatre materials separats amb els colors que corresponen al preview.

**Tancat per a quatre materials en el cas comprovat.** No equival a validar tots els perfils d’impressora, 1/2/8 materials o impressió física. RO-003 no reobre aquesta assignació de colors: investiga la configuració de la impressora i els consumibles. Revalidar colors si RO-015 modifica aquestes metadades.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

### RO-022 — Cobertes horitzontals dels edificis

**Implementació:** v0.4.1, commit `1f22c13`. Una cota horitzontal per petjada, situada sobre el punt més alt del terreny sota l’edifici més l’altura representada; amb límit de 5 m per defecte. Al costat baix pot haver-hi més façana.

**Validació local feta:** 40 proves del projecte, cas de pic interior a la petjada, exageració ×1/×3, Tamariu i 5.355 triangles de coberta comprovats com a horitzontals; sòlids auditats amb Manifold.

**Validació d’usuari (2026-11-01):** confirma que els canvis de v0.4.1 són correctes, exceptuant els edificis afectats pels pics incorrectes del terreny. La correcció de cobertes queda validada dins d’aquest abast; les alçàries contaminades pel relleu continuen obertes a RO-001. Els megablocs de RO-002 són un altre problema: una coberta plana no prova que la petjada representi un únic edifici real.

## Línies tècniques ja identificades

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.6.0. Es conserva l’abast de les comprovacions anteriors.

## Decisions, ajornaments i historial

**Iteració P2 (2026-11-01):** iniciades RO-004, RO-007–RO-010, RO-013, RO-015, RO-018 i RO-023. Resposta expressa de l’usuari: mantenir RO-003, RO-014 i RO-016 ajornats. Fi del bloc a v0.6.0: implementacions pendents de validar, amb abast parcial explícit a RO-015/RO-023; no s’ha descartat cap línia.

**Evidència local del bloc:** 56 proves automatitzades superades; model realment generat i descarregat del navegador local a 150 × 200 mm, 1:1.000 i gir de 35°, amb GeoTIFF sintètic de control i els 632 edificis del GeoJSON oficial inclòs. Inspeccionats els 63.484 vèrtexs del 3MF compatible: límits XY correctes, procedència dels fitxers, gir, PETG i broquet de 0,4 mm conservats; marc visual absent de l’arxiu. El MDT de prova no acredita una millora del relleu real. No s’ha obert al laminador ni imprès, ni s’han comprovat Pages/CI remots.

**Incidència trobada durant el bloc:** la partició d’un retall girat de 400 × 400 mm fallava en tornar a retallar un sòlid d’aigua que ja havia quedat buit en una peça (`NonFiniteVertex`). Reproduïda localment amb la mostra i corregida aturant el retall quan no queden triangles. Afegida una regressió de capa absent en tres peces; el cas complet de mostra genera les quatre peces, amb la capa d’aigua absent on correspon. Relació amb RO-018 i RO-024; no valida unions generals ni impressió física.

**Regressió posterior al navegador:** exportació ZIP completada amb quatre 3MF de 200 × 200 mm, gir de 35° i escala 1:1.000, amb relleu públic real. Inspeccionats tots els vèrtexs i la procedència de les quatre peces: coordenades finites dins de cada peça i mateix gir/escala. No comprovat al laminador.

**Descarts:** cap petició de l’usuari descartada en aquest triatge. Les idees posposades conserven una entrada amb condició de represa. **Bloquejos actuals:** cap declarat; les dependències es detallen a cada línia.

| Data | Entrades | Moviment i evidència |
| --- | --- | --- |
| 2026-11-01 | RO-001–RO-019 | Triatge inicial de les notes de l’usuari. Observacions encara no reproduïdes per aquest triatge; prioritats proposades, sense implementar funcionalitats. |
| 2026-11-01 | RO-020, RO-021 | Incorporada la validació expressa de l’usuari sobre camins i quatre materials. Abast de validació limitat al cas confirmat. |
| 2026-11-01 | RO-022 | Incorporada la correcció local de v0.4.1; continua pendent de validació d’usuari. |
| 2026-11-01 | RO-023–RO-025 | Incorporades les línies tècniques prèvies per evitar que quedin fora del seguiment. |
| 2026-11-01 | RO-022 | Pendent de validar → Validat. Confirmació expressa de l’usuari de v0.4.1; s’exclouen els edificis afectats pels pics de RO-001. |
| 2026-11-01 | RO-001 | Per reproduir → En curs. Diagnòstic amb entrades repetides i comparació entre dades, malla i preview; encara sense causa demostrada. |
| 2026-11-01 | RO-001 | En curs → Pendent de validar, v0.4.2. Lectura binària exacta, regressió amb soroll simulat i sis generacions locals; falta confirmació del cas intermitent a Brave. Informe RO-001-DIAGNOSTIC.md. |
| 2026-11-01 | RO-026 | Nova petició → Per estudiar / P1. Registrat l’estudi de fidelitat dels edificis, fonts candidates i criteris de priorització. Consulta documental inicial feta; encara sense comparar geometries ni canviar el proveïdor. Vinculada a RO-002, RO-023 i RO-022. Canvi només documental sobre v0.5.0. |

### Iteració v0.5.0

Actualitzacions d’aquesta iteració (2026-11-01):

| Data | Entrada | Canvi / decisió |
| --- | --- | --- |
| 2026-11-01 | RO-001 | Pendent de validar → Validat. Confirmació expressa de l’usuari i petició de tancament de v0.4.2. |
| 2026-11-01 | RO-003 | Per reproduir / P1 → Ajornat / P2 per petició expressa; reconsiderar després del grup actual. |
| 2026-11-01 | RO-002 | Per estudiar → En curs → Per estudiar. Diagnòstic fet a v0.5.0: una petjada ICGC original sense divisions; cal estudiar una font més detallada. No corregit ni descartat. |
| 2026-11-01 | RO-004–RO-006 | Preparat / Per estudiar → En curs → Pendent de validar, v0.5.0. Interfície i escala implementades; 48 proves i construcció superades, comprovació local al navegador. Falta validació de l’usuari. |

El 3MF estàndard descarregat realment del navegador local conserva una envolupant XY de **150 × 200 mm**, territori de **150 × 200 m**, `targetScale: 1000` i exageració **1,5**. Inspecció de tots els vèrtexs i metadades satisfactòria. No és una validació al laminador ni una impressió física.

### Plantilla d’actualització

Per cada canvi d’estat, afegir una fila a l’historial i actualitzar la vista de conjunt i el detall:

| Data | Entrada | Estat anterior → nou | Canvi / decisió | Evidència local | Validació d’usuari / pendent | Commit / versió |
| --- | --- | --- | --- | --- | --- | --- |
| AAAA-MM-DD | RO-NNN | Preparat → En curs | Abast concret | Encara no feta | Què caldrà comprovar | — |

Per a una entrada nova: observació/origen, prioritat amb motiu, estat, següent pas, dependències i criteris de validació. Si no es disposa de dades per prioritzar o diagnosticar, s’ha de dir explícitament.

## Cobertura de les notes originals

| Apartat de MILLORES-BUGS.md | Seguiment |
| --- | --- |
| General | RO-001, RO-009, RO-010 |
| Edificis i captures | RO-002; relació amb RO-001 i RO-022 |
| Footer | RO-008, RO-011 |
| Gestió d’escala | RO-006, RO-007 |
| Preview d’impressió i marc | RO-012, RO-013, RO-014 |
| Configuració d’impressió | RO-003, RO-015 |
| Complements | RO-016, RO-017 |
| Rotar el model | RO-018 |
| Organització de sidebars | RO-004 |
| Preview | RO-005 |
| Internacionalització | RO-019 |

## Validacions de l’usuari sobre v0.7.0

| ID | Anotació original de l’usuari |
| --- | --- |
| RO-002 | Per estudiar |
| RO-004 | Validat, però a futur segurament li donem una volta més. |
| RO-006 | Validat |
| RO-008 | Validat |
| RO-009 | Pendent de validar |
| RO-011 | Per estudiar |
| RO-015 | Validat, però eliminarem l'opció de material i gruix de broquet, perquè ho ignora, així que millor simplement exportem el 3MF i que l'usuari decideixi com enfocar exactament la seva configuració. Eliminem les opcions de material i gruix del broquet. |
| RO-018 | Validat |
| RO-023 | Comprovat que l'eina existeix, però poc intuïtiva i massa text. Valorar si podem carregar GeoJSON d'alguna font oberta, potser no com a opció principal però si com una opció d'usuari en cas que vulgui major detall per als edificis |
| RO-024 | Per estudiar |
| RO-026 | Per estudiar |
| RO-027 | Validat |
| RO-028 | Validat |
| RO-029 | Validat |
| RO-003 | Ajornat |
| RO-012 | Ajornat |
| RO-014 | Ajornat |
| RO-016 | Ajornat |
| RO-017 | Ajornat |
| RO-019 | Ajornat |
| RO-025 | Ajornat |

### RO-004 — Apartats col·lapsables dels sidebars

**Actualització v0.6.0 (2026-11-01):** reobert per avís de l’usuari: el contingut llarg del bloc 2 empenyia els altres menús. Ara els quatre títols i el botó Generar queden fora del scroll; només es desplaça el contingut de l’apartat obert. Comprovat a 1280 × 720: sidebar 630 px de contingut/630 px de viewport, bloc 2 amb scroll intern i tots els títols visibles. Reobrir el mapa conserva la selecció i el model continua exportable. Pendent de validar per l’usuari.

**Implementat a v0.5.0, pendent de validar (2026-11-01):** acordió exclusiu al sidebar esquerre, primera secció oberta i generació fora dels apartats. Retirada la introducció visible per donar lloc als quatre apartats. Comprovat localment amb clic i teclat, conservant valors i sense reiniciar el model; header/footer visibles a 1280 × 720. Falta la valoració d’ús de l’usuari.

**Abast:** començar amb «Tria el lloc» obert i els apartats següents replegats; comportament exclusiu amb un apartat desplegat cada vegada, seguint la referència de Pentagrama. Revisar sobretot el sidebar esquerre.

**Per validar:** menys scroll sense perdre valors ni accés a generar/exportar, ús amb teclat, estat desplegat accessible i header/footer estables. Canviar d’apartat no ha de provocar càlculs innecessaris ni interrompre una operació activa.

**Revisió v0.7.0 · Pendent de validar:** Quatre blocs: lloc/orientació, mida/escala, relleu/edificis i vegetació. Materials reunits al sidebar dret. Títols i Generar fora del scroll intern.

**Anotació original de l’usuari sobre v0.6.0:** Validat però millorar. Controls d'escala moguts a un apartat propi, controls de "Colors i materials" els passen completament al sidebar dret, perquè aquí només hi tenim l'opció per triar quants materials i res més.

**Arxivat després de v0.7.0 (2026-11-01):** Validat, però a futur segurament li donem una volta més.. La revisió futura indicada no té un canvi concret pendent; es pot reobrir quan n’hi hagi.

### RO-006 — Selecció d’una escala destí

**Implementat a v0.5.0, pendent de validar (2026-11-01):** mode lliure i escala fixada (presets i personalitzada, 100–100.000). En mode fix, mida i escala determinen l’extensió; moure el mapa canvia el centre, i el zoom només la vista del mapa. La mostra de Tamariu restaura el mode lliure i el retall de mostra.

**Comprovacions locals:** 48 proves superades, amb latituds 0°, 41,918° i 65°, peces quadrades/rectangulars/40 cm, partició, escala personalitzada decimal, exageracions ×1/×3, coherència del motor, dimensions i unitats 3MF. Al navegador local: generació de 150 × 200 mm a 1:1.000, selecció de 150 × 200 m, canvi d’escala amb mapa ocult, zoom i reobertura del mapa, escala personalitzada i quatre peces de 200 mm, i bloqueig per escala invàlida. Tolerància numèrica i aproximació mètrica documentades a ARCHITECTURE.md. Falta la validació de l’usuari/laminador; no s’ha comprovat Pages ni CI remots.

**Abast:** poder demanar 1:1000, 1:1500, 1:2000 o una escala personalitzada, i adaptar l’extensió del retall del mapa a la mida física escollida. L’escala és horitzontal; l’exageració vertical es manté independent.

**Proper pas:** fixar quina variable s’ajusta quan es canvia mida/escala i com es mostra un retall pendent. Com a cas de control, una peça de 150 × 200 mm a 1:1000 representa 150 × 200 m. La disponibilitat/resolució de les tessel·les limita el detall, però no ha de definir arbitràriament l’escala sol·licitada.

**Per validar:** retall, preview, dimensions exportades i metadades concorden dins d’una tolerància documentada, amb peces quadrades/rectangulars, diverses latituds i partició en peces. Coordinar amb RO-018.

**Revisió v0.7.0 · Pendent de validar:** Un camp editable amb suggeriments, lectura 1:1000 o 1000, i equivalència entre centímetres del model i metres reals. Buit segueix el mapa.

**Anotació original de l’usuari sobre v0.6.0:** Validat però millorar fluxe.

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

### RO-008 — Footer i quadre V4V

**Implementat a v0.6.0:** fonts i projectes oberts integrats en un desplegable del V4V; footer amb enllaços separats al repositori i MIT, sense duplicació dins del modal. Conservats autor, foto, Lightning i atribució del mapa. Comprovats rutes al DOM local, obertura, tancament amb Escape i retorn del focus. No s’han visitat els enllaços remots. Pendent de validar.

**Abast:** integrar «Fonts cartogràfiques» dins de «Sobre el projecte · V4V», amb espai per a fonts obertes i projectes utilitzats. Al footer, «Codi obert» enllaça al repositori i «MIT» a la llicència; retirar la duplicació d’aquests enllaços dins del quadre.

**Per validar:** tots els enllaços funcionen en local, fonts i atribucions continuen accessibles i el peu manté poca alçada. No es retira l’atribució pròpia del mapa. Mantenir el contingut de l’autor i les referències de Pentagrama/Plec.

**Revisió v0.7.0 · Pendent de validar:** Versió al footer, icona de commit al repositori i V4V amb autor/fonts visibles a dues columnes.

**Anotació original de l’usuari sobre v0.6.0:** Millorar layout del popup per encabir-ho sense haver de desplegar "Fonts cartogràfiques i projectes oberts". Podem utilitzar layout a doble columna a la part inferior (sobre l'autor - fonts i projectes oberts).

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

### RO-018 — Rotació de la regió seleccionada

**Implementat a v0.6.0:** gir horari −180° a 180°, amb centre, dimensions reals i cantonades compartides entre mapa, càrrega, projecció i exportació. L’envolupant inclou totes les cantonades. La numeració de peces es refereix a dalt/esquerra del model; el nord s’obté del gir registrat. Proves amb rectangles, escala fixa, latituds 0°/41,918°/65° i angles diversos. Model generat al navegador a 35°, 150 × 200 mm i 1:1.000. La mostra de Tamariu recupera gir zero. Pendent de validar per l’usuari.

**Proposta:** orientar el retall amb un angle lliure; decidir si resulta més intuïtiu girar el mapa o el requadre.

**Proper pas:** definir la transformació comuna de selecció, projecció, dades, preview, exportació i peces. Girar només la càmera no compleix aquesta petició. Cal carregar la cobertura de dades de totes les cantonades del retall girat.

**Per validar:** un retall rectangular girat coincideix entre mapa i exportació, conserva mida/escala i exageració, costa i capes es retallen bé, i l’angle/nord queden a les metadades. Dependències de disseny: RO-006; afecta RO-014 i RO-017.

**Revisió v0.7.0 · Pendent de validar:** Gir al costat del mapa amb passos de 15°, rang d’interacció −90°…90° i botó Nord. Manipulació directa del retall pendent d’una futura iteració.

**Anotació original de l’usuari sobre v0.6.0:** Validat però sistema de rotació molt poc intuïtiu. Millor passar-ho d'alguna forma al mapa o inventar-se alguna altra forma. La rotació màxim entre -90º i 90º, no cal més (de fet, només amb 0-90º és suficient).

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

### RO-027 — Auditoria d’usabilitat dels sidebars

**v0.7.0 · Pendent de validar:** inventari, agrupació de controls, noms, descobribilitat, accessibilitat i reducció de textos redundants. Aplicar una distribució coherent amb lloc/orientació, mida/escala, relleu/edificis i vegetació, i reunir colors/materials a la dreta. Informe i criteris a [AUDITORIA-USABILITAT.md](AUDITORIA-USABILITAT.md); revisió d’usuari pendent.

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

### RO-028 — Vegetació proporcionada a l’escala

**Observació:** les capçades tenen radi en mil·límetres constants i poden semblar arbres gegants en maquetes de territoris amplis.

**v0.7.0 · Pendent de validar:** capçada orientativa de 12 m convertida a l’escala horitzontal, sense exageració vertical. Variació i incrustació conservades. Per sota de 0,25 mm de diàmetre s’ometen els arbres i es conserva la superfície del bosc; avís explícit, sense engrandir-los artificialment. El llindar és una política de representació, no una garantia universal d’impressió. La vegetació no acredita arbres individuals mesurats.

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

### RO-029 — Escala i límit real de càrrega

**Observació:** el rang numèric arriba a 1:100.000 però 1:50.000 o 1:100.000 poden superar el límit de 16 tessel·les de la cartografia actual.

**v0.7.0 · Pendent de validar:** validació contextual abans de generar, mateixa lògica de capacitat a la càrrega i missatge amb escala màxima aproximada segons centre, mida i orientació. No confondre rang numèric amb cobertura admissible. Ampliar territori o reduir el detall automàticament requereix un estudi posterior; no s’ha d’amagar la desaparició de capes en canviar de zoom de dades.

**Arxivat després de v0.7.0 (2026-11-01):** Validat.

## Validacions de l’usuari sobre v0.8.0

| ID | Anotació original |
| --- | --- |
| RO-002 | Per estudiar |
| RO-009 | Validat |
| RO-011 | Per estudiar |
| RO-015 | Validat |
| RO-023 | Per millorar |
| RO-024 | Per estudiar |
| RO-026 | En estudi |
| RO-030 | Validat |
| RO-031 | Validat |
| RO-032 | Per estudiar |
| RO-033 | Per estudiar |
| RO-034 | Per estudiar |
| RO-035 | Per estudiar |
| RO-003 | Ajornat |
| RO-012 | Ajornat |
| RO-014 | Ajornat |
| RO-016 | Ajornat |
| RO-017 | Ajornat |
| RO-019 | Ajornat |
| RO-025 | Ajornat |

### RO-009 — Favicon

**Implementat a v0.6.0:** favicon SVG amb els tres triangles, contrast propi sobre fons clar i ruta relativa al subdirectori. Asset inclòs a la construcció i enllaç verificat al DOM local. Pendent de validar a les pestanyes del navegador habitual de l’usuari.

**Abast:** reutilitzar els tres triangles del header com a marca provisional de la pestanya.

**Per validar:** es veu en navegador clar/fosc, no hi ha peticions de favicon inexistents i les rutes funcionen sota el subdirectori de GitHub Pages.

**Revisió v0.7.0 · Pendent de validar:** Favicon amb llenç quadrat de 38 × 38, conservant el logotip.

**Anotació original de l’usuari sobre v0.6.0:** Fons de la icona quadrat, no rectangular, per aprofitar millor l'espai disponible.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.8.0.

### RO-015 — Opcions de broquet i filament

**v0.8.0 · Retirada implementada, pendent de validar:** eliminats els dos selectors, el mòdul d’opcions i els camps de broquet/tipus de filament al 3MF. Colors i assignacions de materials conservats. La configuració d’impressió es decideix al laminador. La funció pot reprendre’s amb demanda o una contribució específica; no es promet una versió. Les notes següents documenten la implementació anterior.

**Primera implementació v0.6.0:** PLA/PETG i broquet opcional de 0,2/0,4/0,6 mm; per defecte no s’escriu diàmetre i es conserva el del laminador. Valors explícits al dialecte Bambu i procedència en 3MF/STL, sense perfils de màquina, temperatures ni G-code. Proves de metadades i preservació de geometria. Abast acotat mentre RO-003 continua ajornat: no es dona per resolta la configuració inesperada de Bambu. Pendent de validar el reconeixement amb el laminador de l’usuari.

**Proposta:** poder seleccionar broquet de 0,2 / 0,4 / 0,6 mm i material, per exemple PLA o PETG, quan l’exportació i el laminador ho puguin interpretar correctament.

**Dependència acotada:** RO-003 continua ajornat. Aquesta primera iteració només incorpora els valors de consumibles escollits explícitament, sense generar perfils de màquina ni investigar els valors inesperats d’importació. La validació al laminador segueix pendent.

**Per validar:** opcions reconegudes amb la impressora/perfil seleccionats, valors modificables per l’usuari i regressió de quatre colors. No prometre un perfil complet ni temperatures adequades només a partir de «PLA» o del diàmetre del broquet.

**Decisió de l’usuari després de v0.7.0:** Validat, però eliminarem l'opció de material i gruix de broquet, perquè ho ignora, així que millor simplement exportem el 3MF i que l'usuari decideixi com enfocar exactament la seva configuració. Eliminem les opcions de material i gruix del broquet..

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.8.0.

### RO-030 — Vegetació incompleta i límit de recursos

El generador s’atura en arribar a 12.000 arbres, deixant sense cobrir les files finals; el pinzell no afegeix arbres al límit. Mostreig determinista de tota l’àrea, prioritat dels arbres pintats, avís de saturació i memòria cau de candidats. Provar una zona verda que superi el límit i pintar-hi amb capacitat plena.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.8.0.

### RO-031 — Densitat dels traços de vegetació

La densitat deixa de regenerar automàticament tot el bosc. Es desa per traç perquè canviar-la no modifiqui els traços anteriors. Confirmar en navegador que el control no inicia un càlcul i que el pinzell pinta més/menys arbres.

**Arxivat (2026-11-01):** validació expressa de l’usuari sobre v0.8.0.

## Validació d’edificis amb Catastre · v0.10.0

### RO-002 — Edificis contigus representats com a megablocs

**Diagnòstic completat a v0.5.0; millora pendent (2026-11-01):** el bloc de la captura és `icgc-1074761`, una sola petjada original d’uns 1.723 m² amb 29 coordenades i cap divisió interior. No hi ha petjades OSM intersectants a les tessel·les de la mostra. La combinació conserva la geometria exacta. [Informe reproduïble](RO-002-DIAGNOSTIC.md).

**Decisió:** no inventar divisions. Advertiment de petjades agrupades incorporat a les limitacions i exportacions; regressió de conservació de totes les petjades oficials, adjacències i patis. Torna a `Per estudiar` per buscar una font oberta amb parts d’edificis (RO-023). No es dona el problema visual per corregit.

**Continuació:** la investigació i priorització de fonts s’organitza a RO-026. Aquesta incidència manté l’evidència del megabloc i es validarà quan hi hagi una millora real sobre el mateix cas. A v0.8.0, primer contrast amb parts cadastrals registrat a [PAISATGE-3D.md](PAISATGE-3D.md); el mode automàtic encara no canvia.

**Evidència:** [Google Maps](google-maps.png), [OpenStreetMap](openstreetmap.png) i [Relleu Obert](relleu-obert.png), a la corba del carrer de la Perica / GIV-6542 de Tamariu. La captura OSM mostra absència de diverses petjades; la de Relleu Obert mostra blocs grans. Les imatges no identifiquen per si soles quina operació els ha produït.

**Proper pas:** identificar les geometries d’aquesta ubicació a ICGC i OSM/OpenFreeMap, els seus identificadors, alçàries i fragments després de combinar/retallar. Distingir un polígon de font que ja agrupa edificis, una unió nostra i edificis separats que visualment semblen units perquè comparteixen cota/color. Revisar també polígons amb parts o patis.

**Per validar:** comparació de petjades d’entrada/sortida amb casos de cases contigües sobre pendent, conservant les separacions presents a les dades i una cota de coberta per edifici identificable. No donar per real una divisió inventada només per corregir l’aspecte. Si falten dades de separació, documentar el límit o buscar una font oberta millor. Validació d’alçàries condicionada a RO-001; relacionada amb RO-022 i RO-023.

**Actualització v0.9.0:** Catastre com a font opcional de parts sobre el mateix retall. No se superposen envolupants ni es creen divisions inventades. Procedència de volums i famílies; validació visual de Tamariu pendent.


**Validació de l’usuari (2026-11-01):** a la zona de prova de Tamariu, els volums cadastrals representen els edificis de forma molt més fidel i les geometries es renderitzen com s’espera. Es tanca el cas de megablocs de RO-002 per a aquesta mostra; això no valida totes les regions/fonts. Cobertes reals pendents a RO-032.


## Validacions anotades per l’usuari i arxivades a v0.12

### RO-036 — Pinzell de vegetació sense quadrícula

**Estat de l’usuari al backlog: «Validat». Arxivat el 2026-11-02.** Es conserva el registre anterior a continuació; les noves funcionalitats RO-040–043 i la impressió física mantenen validacions separades.

**Implementat, pendent de validar:** Mostreig uniforme dins del disc amb distància mínima, llavor determinista per traç i intents acotats. Cap malla de col·locació; els contenidors espacials només serveixen per comprovar veïns. Variació de capçades independent del recorregut automàtic. Canviar densitat no altera traços antics.

### RO-037 — Selecció explícita de fonts d’edificis

**Estat de l’usuari al backlog: «Validat». Arxivat el 2026-11-02.** Es conserva el registre anterior a continuació; les noves funcionalitats RO-040–043 i la impressió física mantenen validacions separades.

**Implementat, pendent de validar:** Retirat Automàtic · ICGC. ICGC per defecte dins de l’àmbit configurat i OSM fora; ICGC desactivat fora de l’àmbit, sense confondre’l amb cobertura comprovada de cada edifici. Catastre opcional a península/Balears, límit de 4 km² i errors sense canvi silenciós de font. Fonts noves només quan es validin.

### RO-038 — Capa d’edificis incremental

**Estat de l’usuari al backlog: «Validat». Arxivat el 2026-11-02.** Es conserva el registre anterior a continuació; les noves funcionalitats RO-040–043 i la impressió física mantenen validacions separades.

**Implementat, pendent de validar:** Càrrega i memòria cau de la capa d’edificis sense redescàrrega de vectors/DEM. Worker reutilitza terreny, aigua, camins i cobertes del sòl; conserva les capçades que no xoquen amb petjades noves. Canvis d’altura no mouen arbres. Missatges parcials al preview, càmera conservada i botó Actualitzar els edificis. Una regió, mida, gir, font de relleu o exageració nous sí que necessiten reconstrucció general.

### RO-039 — Timeout de la font Catastre

**Estat de l’usuari al backlog: «Validat». Arxivat el 2026-11-02.** Es conserva el registre anterior a continuació; les noves funcionalitats RO-040–043 i la impressió física mantenen validacions separades.

**Actualització de l’usuari:** L’usuari ha obtingut dades cadastrals correctes en ampliar el mapa. La nova fallada de resposta sense dades es registra a RO-040; no es dona per provada una causa de timeout a partir d’una resposta buida.

**Observació de l’usuari:** carregar edificis del Catastre sobre la mateixa zona retorna «signal timed out». No es dona per reproduïda la causa només per aquest text.

**Encàrrec completat:** Kimi ha rebut diagnòstic acotat del WFS, gestió de temps límit/reintents limitats, errors entenedors i regressions. Ha de conservar model/font explícita en fallar i evitar resultats parcials a la memòria cau. Entrega només amb totes les proves i construcció passades, o informe de bloqueig després de tres intents.

**RO-039 · entrega revisada:** [diagnòstic i correcció](RO-039-CATASTRE-TIMEOUT.md), 45 s per intent i un reintent, inclosa la lectura del cos. 89 proves de suite i build correctes; proves específiques repetides pel revisor. Causa exacta del cas real i càrrega satisfactòria de Tamariu pendents de validar.


## Validacions de v0.11 confirmades per l’usuari el 2026-11-02

### RO-041 — Recuperar la navegació en tancar vegetació

**Validat expressament per l’usuari al backlog.** Registre d’implementació anterior conservat:

**Implementat i revisat:** [resultats del pinzell](RO-041-042-PINZELL.md), 128 proves i build correctes. Densitat ×0,5/màxim×2, cobertura per gest i retorn de navegació comprovats localment; validació d’usuari pendent.

**Petició de l’usuari:** Tancar el panell o canviar de menú desactiva el pinzell.

**Seguiment:** Implementat, pendent de validar. Encàrrecs seqüencials a Kimi i revisió abans de continuar. Proves locals obligatòries; validació d’usuari diferenciada.

### RO-042 — Densitat i cobertura única de cada traç

**Validat expressament per l’usuari al backlog.** Registre d’implementació anterior conservat:

**Implementat i revisat:** [resultats del pinzell](RO-041-042-PINZELL.md), 128 proves i build correctes. Densitat ×0,5/màxim×2, cobertura per gest i retorn de navegació comprovats localment; validació d’usuari pendent.

**Petició de l’usuari:** Defecte ×0,5, màxim ×2 i evitar sobrepintar la mateixa zona en un gest.

**Seguiment:** Implementat, pendent de validar. Encàrrecs seqüencials a Kimi i revisió abans de continuar. Proves locals obligatòries; validació d’usuari diferenciada.

### RO-043 — Actualització automàtica d’edificis

**Validat expressament per l’usuari al backlog.** Registre d’implementació anterior conservat:

**Implementat i revisat:** [resultats d’edificis automàtics](RO-043-EDIFICIS-AUTO.md). Espera300ms i només edificis sobre terreny vigent; bloqueig/captura i validació posterior a càrrega, cancel·lació i protecció de resultats antics. 138 proves/build i regressió addicional del planificador passada. Navegador: canvi d’altura/font sense botó, i canvi de relleu que conserva Generar explícit, comprovats; validació d’usuari pendent.

**Petició de l’usuari:** Canvis d’edificis amb espera breu, cua i conservació del terreny.

**Seguiment:** Implementat, pendent de validar. Encàrrecs seqüencials a Kimi i revisió abans de continuar. Proves locals obligatòries; validació d’usuari diferenciada.

#### Antecedent de RO-014 abans de reorganitzar els controls


**Implementat a v0.11.0:** [resultats](RO-014-IMPLEMENTACIO.md), geometria i exportació independents comprovades localment. Laminador i prova física pendents; la proposta anterior queda com a antecedent.

**Disseny preparat:** [proposta de marc imprimible](RO-014-PROPOSTA.md), revisada per separar tolerància/solapa i segmentar només el perímetre exterior. 106 proves existents i build correctes; geometria, proves específiques futures, laminador i ajust físic pendents.

**Proposta:** exportar el marc en un altre fitxer, amb buit interior calculat des de la maqueta i un marge configurable per encabir-la.

**Ajornament:** fins a definir RO-013 i una prova d’ajust físic (RO-024).

**Per validar:** dimensions, tolerància i gruixos explícits; arxiu independent, ajust físic comprovat i estratègia per a marcs que superin el llit d’impressió. No assumir un encaix universal per a totes les impressores/materials.



## Historial de v0.9.0

- RO-009, RO-015, RO-030 i RO-031: validats → historial.
- RO-002: alternativa implementada per provar al mateix cas; no es dona per validada tota la fidelitat cadastral.
- RO-026 / RO-032: abast parcial explícit; fonts/cobertes noves pendents.
- RO-036–RO-038: implementats i pendents de validar. RO-024 / RO-033–RO-035 segueixen oberts.
- Delegació acotada a un únic Kimi k3-256k per al repartiment del pinzell, després que l’usuari confirmés consum inicial del 0%. Dos fitxers revisats i vuit proves pròpies superades; cap altre agent simultani. No es declara un percentatge final de consum que no s’hagi mesurat.

**Comprovació local de v0.9.0:** 82 proves superades i construcció estàtica correcta. Al navegador, retall de 150 × 150 mm a 1:1.000 centrat a 41.91814, 3.20528: 18 fragments amb ICGC i 117 volums retallats amb Catastre. Exportacions STL amb vuit assignacions: material-1 (terreny), material-4 (camins), material-5 (bosc), material-6 (arbres) i material-8 (aigua interior) idèntics byte a byte abans/després; només material-3 (edificis) canvia. Les categories absents continuen absents. El canvi de font manté la càmera i el mapa ocult conserva la selecció. Falta la validació de l’usuari, laminador i impressió; no s’han comprovat Pages/CI remots.



## Seguiment v0.12

RO-036–039 han passat a [l’historial](HISTORIAL.md), perquè l’usuari els havia marcat «Validat» a la taula. Es preserven totes les observacions i no es trasllada aquesta validació a les novetats de v0.11/v0.12 ni a proves físiques. La petició completa de replantejament de RO-017 es conserva dins de la seva entrada.


## Registre del lot v0.12 (antecedent)



**Antecedent v0.11:** publicar les correccions i els tres complements ja integrats. RO-012(escena), RO-023(UX de fonts) i RO-024(sòlids per a infraestructures) continuen pendents; les cobertes reals depenen de dades/accés de RO-032. No es dona cap línia pendent per completada.

1. Validar les correccions de respostes buides del Catastre i interacció del pinzell (RO-040–RO-042), l’actualització automàtica (RO-043) i les novetats de v0.12.
2. Comparar fidelitat de parts i cobertes, segona zona i noves fonts (RO-026 / RO-032).
3. Preparar sòlids i proves de continuïtat per a ponts/túnels/cavitats (RO-024), segons [RO-024-SOLIDS.md](RO-024-SOLIDS.md).

### RO-040 — Catastre sense edificis no ha de bloquejar el model

**Validació d’ús rebuda (2026-11-02):** «Validat aparentment, no comprovat en moltes possibles situacions». S’arxiva el flux ordinari; respostes mixtes, errors de servei i recuperació continuen en seguiment amb RO-044. No és una garantia per a totes les àrees.

**Antecedents de la implementació i proves locals:**

**Implementat i revisat:** [diagnòstic i proves](RO-040-CATASTRE-BUIT.md). Col·leccions buides vàlides, capes mixtes i zero parts sobre rasant acceptades; paginació/recomptes incoherents continuen sent errors. 117 proves de suite i build correctes; AOI real buida/mixta pendent de validar.

**Petició de l’usuari:** Acceptar respostes vàlides buides; distingir-les d’errors de servei.

**Seguiment:** Implementat, pendent de validar. Encàrrecs seqüencials a Kimi i revisió abans de continuar. Proves locals obligatòries; validació d’usuari diferenciada.


### RO-048 — Base relativa a la cota mínima del retall

**Validat per l’usuari (2026-11-02).** Laminat i prova física es mantenen a RO-024.

**Antecedents de la implementació i proves locals:**

Petició expressa: corregir i publicar com a v0.13.1 abans de continuar RO-033/034, sense esperar validació. Ara es resta la cota mínima de la mateixa graella que genera el relleu i s’hi afegeixen 5 mm; a la costa es manté nivell marí zero com a origen i superfície a 5 mm. Les altituds d’origen es conserven a les metadades; no és una conversió de datum. Edificis, arbres, camins i aigües interiors comparteixen la transformació.

Mostra real de Manresa: origen 227,2727 m, relleu generat entre 5 i 24,7599 mm amb exageració ×1,5 i escala 1:10.000. Tamariu conserva mar a 5 mm. Regressions de cota absoluta/negativa, desnivell, exageració, escala i aigües interiors; validació de l’usuari pendent.


### RO-049 — Camins realçats

**Validat per l’usuari (2026-11-02).** Laminat i prova física es mantenen a RO-024.

**Antecedents de la implementació i proves locals:**

Implementat v0.15.0, pendent de validar: [comprovacions](RO-033-SUPORTS-I-ENLLACOS.md#ro-049--realç-opcional-dels-camins). Petició de l’usuari per ressaltar carreteres a 0,5 o 1 mm sobre el terreny. Opció desactivada per defecte, en mil·límetres de maqueta; afecta també el paviment dels taulers i els enllaços, sense presentar-ho com una cota mesurada. Unions, exportació i càmera comprovades localment; validació d’usuari i laminat pendents.
