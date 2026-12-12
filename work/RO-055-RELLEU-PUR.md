# RO-055 · Pilot de Relleu pur

## Detall opcional i cursos encaixats · v0.25.5 (2026-12-12)

A Territori, «Detall extra del relleu» també funciona en Relleu pur. Queda desactivat per defecte i conserva el mostreig anterior quan no es demana. En activar-lo, es comproven centres i mitjos de vora contra les dues diagonals possibles de la malla, amb toleràncies impreses de 0,25 / 0,14 / 0,08 mm segons el nivell de detall. Si cal, s’amplia la graella regular i es tornen a llegir les cotes de la font. No es subdivideixen només els plans antics.

El motor pur necessita una graella regular per compartir aigua, materials, vegetació i talls. El refinament fa com a màxim dues ampliacions d’aproximadament ×1,5 per eix, amb un límit de 786.432 cel·les, i conserva l’alineació dels talls que ja estaven alineats. Una graella inicial més gran es conserva sense ampliar-la. Els centres locals existents del 8 % continuen aplicant-se després. `terrainSampling` registra el resultat i l’exageració a la qual s’ha mesurat l’error; una modificació vertical posterior reescala el camp conservat. La tolerància és un criteri de mostreig, no una garantia contínua de precisió ni un augment de resolució de les dades font.

A Aigua i senders, el selector **Cursos visibles** conserva «Tots els cursos» per defecte. «Sense intermitents» exclou només atributs explícits d’intermitència; el valor desconegut es conserva. «Només rius i canals» utilitza la classe de la cartografia i conserva les superfícies d’aigua sense classe coneguda. No s’infereix el cabal, la importància ni la permanència pel nom. La Riera de Rajadell està classificada com a `stream`: es conserva amb «Tots» i «Sense intermitents», però no es promou a `river`. Els cursos petits poden faltar a les fonts de retalls amplis, independentment del selector.

El sostre de l’aigua corrent passa de terreny +0,24 mm a **terreny −0,30 mm**, sense baixar de la cota mínima configurada per a la peça. El seu fons queda a terreny −0,65 mm. La pell de terra, roca, neu o bosc es retalla amb la mateixa franja vectorial exacta, incloent cursos més estrets que una cel·la. El nucli sòlid continua sota el llit. No hi ha una cinta superposada ni volums d’aigua fins al fons del model. Els llacs mantenen la seva cota plana i el mar arriba a la base. Els realços de senders, fronteres i rutes es conserven.

Canviar amplada, visibilitat o selecció de cursos reconstrueix les pells que han de deixar pas al canal i actualitza la màscara de vegetació. **Es conserven les mateixes altituds i metres de la font**, sense peticions noves de terreny. Si una ruta o frontera passa sobre un canal, es conserva la seva prioritat i s’actualitza la pell corresponent. Les dues opcions es desen en plantilles, còpies, esborranys i enllaços; una configuració antiga recupera tots els cursos i detall extra apagat.

Controls locals a 20 × 20 cm, exageració ×1, detall Equilibrat, sense textura vegetal:

| Retall real | Mostreig | Cel·les | Triangles totals | Construcció | Canvi a «Sense intermitents» |
| --- | --- | ---: | ---: | ---: | ---: |
| Rajadell · MET5 · 1:10.000 | Ordinari | 147.456 | 1.069.336 | 2,88 s | 2,01 s |
| Stromboli · Mapterhorn · 1:30.000 | Ordinari | 147.456 | 611.644 | 0,44 s | 0,17 s |
| Stromboli · mateixa font i opcions | Extra | 746.496 | 3.027.868 | 5,46 s | 2,15 s |

Són passades úniques, sense xarxa inclosa en la construcció ni exportació STL/3MF. Els triangles inclouen el mar pla; el pressupost de cel·les no limita la memòria total de totes les capes. A Stromboli, l’error màxim comprovat del camp passa de 0,702 a 0,473 mm, amb 107 cel·les encara sobre la tolerància: el límit queda indicat i no es dona per resolt el màxim. Aquesta font del retall no ha retornat cobertura de bosc ni cursos d’aigua, i el motor n’ha conservat els avisos. Rajadell retorna 47 fragments `stream`, 14 traçats visibles després de retall i exclusió de cursos soterrats; els 14 es conserven en treure els intermitents d’aquest retall.

112 proves pertinents passen, incloent error a punts independents, canals estrets amb bosc i sense, forats interiors de la pell, talls fraccionals, llacs/mars, canvis de selecció amb elevacions reutilitzades i persistència en tots dos modes. Revisió visual a 1.280 × 720 i 1.440 × 900: controls accessibles, estats desactivats i recuperació real d’un esborrany amb filtre i detall extra. Queden la revisió de l’usuari al visor i el laminat.

Reproducció, un model cada vegada i sense fitxers d’impressió:

```powershell
node --max-old-space-size=256 scripts/check-pure-hydrology.mjs rajadell base
node --max-old-space-size=256 scripts/check-pure-hydrology.mjs stromboli base
node --max-old-space-size=256 scripts/check-pure-hydrology.mjs stromboli extra
```

Les mesures es desen a `output/pure-hydrology/`.

## Motor de partida

A Territori, el mode Relleu pur permet treballar d’1:100 a 1:500.000 en formats quadrats i rectangulars. El format panoràmic admet d’1:50.000 a 1:500.000. El navegador pot sol·licitar fins a 96 tessel·les d’elevació en retalls petits i fins a 144 en retalls amplis, amb un pressupost de 32 MiB per a les mostres que conserva. En retalls amplis s’ajusta el detall de les fonts a l’extensió. Relleu pur omet les consultes de vies i edificis. El mode complet conserva els seus límits.

Des de la v0.23.52, el retall proper es conserva quan es canvia a Relleu pur. Els formats rectangulars reparteixen les mostres de forma més uniforme en totes dues direccions. Les cel·les seques que perden més detall amb una sola diagonal poden conservar la cota del seu centre, amb un màxim del 8 % de cel·les refinades i sense moure’n les vores.

Al Cavall Bernat, s’han comparat 21.413 punts amb el mateix MET5 i una peça de 120 × 100 mm girada 17°. En detall Equilibrat, l’error al percentil 95 és de 0,10 m en Relleu pur i 3,22 m en Model complet a 1:5.000. A 1:2.000 és de 0,03 m i 1,07 m, respectivament. Són diferències respecte del ràster font. En detall Alt a 1:5.000, el pitjor punt de Relleu pur passa de 2,49 a 3,50 m amb el canvi, mentre que el percentil 95 es manté a 0,054 m. Queda comparar el sector de les Agulles.

## Font dels colors

El primer retall de l’Aneto deriva d’ESA WorldCover 2021 v200 (Zanaga et al., 2022), tessel·la N42E000, CC BY 4.0. El gris granític representa el sòl nu o amb vegetació escassa (classe 60) i el blanc, la neu o el gel cartografiats (classe 70). Les ampliacions cobreixen sectors dels Alps, Lavaredo, el Fuji i Geiranger. Els mosaics regionals s’ometen si un píxel representa més de 2 mm a la maqueta.

- [Dades ESA WorldCover](https://esa-worldcover.org/en/data-access)
- [Citació i llicència del conjunt 2021](https://doi.org/10.5281/zenodo.7254221)
- [Script de preparació del retall](../scripts/prepare-aneto-coverage.mjs)

## Controls de mar i vegetació

La textura de bosc a 1:10.000 té una alçada màxima inicial de 0,8 mm, regulable entre 0,2 i 2 mm, i una irregularitat inicial del 45 %. L’alçada varia amb l’escala i es redueix als límits del bosc. Al cas de `linies-vegetacio.json` es va comprovar que les vores de les tessel·les ja no deixaven franges buides.

Al retall panoràmic de l’eix pirinenc, el visor ja mostra l’Atlàntic i el Mediterrani. A Tamariu 30 × 30 cm, el codi marí −8888 del MET5 provocava una base massa alta. En convertir el codi a 0 m, els dos modes situen la superfície marina a 5 mm. En Relleu pur, els tres fragments marins arriben a la base i passen l’auditoria de sòlids. Queda comprovar els talls i el material en el laminat de Relleu pur. [Especificació del MET5, §5](https://icgc-web-pro.s3.eu-central-1.amazonaws.com/produccio/s3fs-public/met5v10esp_02ca_54782.pdf#page=8)

## Mesures locals

### Retall conjunt dels Rasos i la Gallina Pelada a la v0.19.25

Retall de 6 × 6 km centrat a 42,165671° N, 1,751211° E, a escala 1:20.000 i amb detall Equilibrat. S’ha exportat en quatre peces de 15 × 15 cm i totes han passat l’auditoria de malla. Les capçades plenament còniques tenen un 50 % més d’alçada visible. La base incrustada conserva la seva cota.

| Cota | Capçades | Capçades per 1.000 mostres de bosc |
| --- | ---: | ---: |
| Per sota de 1.950 m | 3.400 | 33,7 |
| De 1.950 a 2.200 m | 579 | 29,2 |
| De 2.200 a 2.450 m | 21 | 15,6 |

El retall arriba al límit de 4.000 capçades, amb un mostreig repartit entre els candidats. Les mostres de bosc corresponen a nodes de la malla dins de polígons cartografiats.

### Capçades d’alta muntanya a la v0.19.24

En Model complet, la forma automàtica pren la cota màxima del retall com a referència per afinar el perfil. En Relleu pur, la densitat parteix del bosc cartografiat i disminueix amb la cota local de cada capçada entre 1.950 i 2.450 m. Aquesta franja és un criteri visual de simulació.

| Retall de 3 × 3 km a 1:20.000 | Mode | Capçades |
| --- | --- | ---: |
| Rasos de Peguera | Relleu pur | 3.638 |
| Gallina Pelada | Relleu pur | 2.512 |
| Gallina Pelada | Model complet | 8.897, perfil cònic automàtic |

Les tres malles han passat l’auditoria. Queda pendent comprovar-les al laminador. [Rasos de Peguera](https://www.openstreetmap.org/node/2653927400) · [Gallina Pelada](https://www.openstreetmap.org/node/26862904)

### Boscos a la v0.19.22

Les zones de bosc cartografiades es representen en verd, amb contorns interpolats dins de la malla. Les capçades tenen un diàmetre de referència de 12 m i s’escampen de manera procedimental dins d’aquests polígons. S’afegeixen quan el diàmetre equival almenys a 0,45 mm a la maqueta i eviten l’aigua i les vores de les peces. [Font i llicència](https://www.openstreetmap.org/copyright)

| Retall | Escala | Capçades simulades |
| --- | --- | ---: |
| Rajadell, 1,5 × 1,5 km | 1:10.000 | 232 |
| Vessants de l’Aneto, 3 × 3 km (42,629° N, 0,580° E) | 1:20.000 | 1.389 |
| Aneto, 40 × 40 km | 1:100.000 | 0, bosc en color |

### Hidrografia fora de l’Aneto a la v0.19.21

Relleu pur incorpora les capes de rius, rierols i llacs d’OpenFreeMap amb un màxim de 16 tessel·les. Descodifica les capes d’aigua del paquet vectorial. Si falten tessel·les, la maqueta aprofita les disponibles. La mostra de Rajadell reutilitza les tessel·les locals i el retall de l’Aneto conserva les dades pròpies del pilot. El color de sòl nu i neu continua limitat a la cobertura WorldCover distribuïda. [Font i llicència](https://www.openstreetmap.org/copyright)

### Rius i rierols a la v0.19.20

El selector segmentat de Territori permet triar Model complet o Relleu pur. En tots dos modes es poden activar els rius i rierols cartografiats i fixar una amplada mínima de 0,45 a 1,35 mm. El multiplicador actua sobre el mínim i conserva les amplades cartogràfiques més grans. Els cursos segueixen el pendent i les superfícies dels llacs es mantenen planes.

A Relleu pur, la cobertura de cursos d’aigua correspon al retall local de l’Aneto. El sector central utilitza tessel·les de més detall que la perifèria. El retall de 3 × 3 km conserva 11 trams. El de 40 × 40 km processa 4.493 traçats en uns 25 s abans d’auditar i exportar. Cal validar al laminador la passada mínima i els contactes dels trams amb els llacs. [Font i llicència](https://www.openstreetmap.org/copyright)

### Aigua a la v0.19.19

A Territori, **Paisatge complet** és el mode inicial. L’exemple **Llacs glacials de l’Aneto** permet generar el mateix sector en tots dos modes. En una peça de 15 cm a 1:20.000, el retall és de 3 × 3 km i el pas de malla amb detall Alt a Paisatge complet és d’uns 31 m.

Paisatge complet agrupa els fragments de cada llac i n’estima la cota a partir de la riba. L’aigua corrent conserva el perfil del relleu. Relleu pur fa servir un retall local d’OpenStreetMap via OpenFreeMap a l’Aneto. El contorn es projecta sobre la malla i els llacs més petits depenen del pas de mostreig. [Atribució i llicència OpenStreetMap](https://www.openstreetmap.org/copyright)

Retalls centrats a 42,635° N i 0,650° E, escala 1:100.000 i exageració ×1,5. Amb detall Alt, la malla té 432 × 432 cel·les. Cada cel·la pren una mostra central per triar la diagonal que s’hi ajusta millor. El visor calcula normals contínues sobre la superfície indexada. L’exportació en peces conserva les cotes i la triangulació als talls, que es reconstrueixen sobre línies de la mateixa malla.

### Contorns de la v0.19.18

El retall WorldCover distribuït passa de 512 a 2.048 píxels per costat, amb un pas d’uns 28 × 30 m. La coberta es representa traçant el límit entre les classes interpolades dins de cada triangle. Els contorns conserven el caràcter històric de la font i la seva precisió final també depèn del pas de malla i de la mida d’impressió.

A partir de v0.23.24, el mosaic regional s’aplica si els dos costats del píxel ocupen com a màxim 2 mm a la peça. El retall de les Bardenas (6 × 6 km, 1:30.000) queda sense les taques grises del mosaic pirinenc i conserva totes les altures mostrejades. Els Alps tenen un mosaic regional i Lavaredo, el Fuji i Geiranger tenen cobertes de detall. El control de les fitxes ha generat sòl nu i neu o gel a Lavaredo i Geiranger, i sòl nu al Fuji. [ESA WorldCover](https://esa-worldcover.org/en/data-access)

| Retall | Pas Equilibrat (384) | Pas Alt (540) | Temps Alt |
| --- | --- | --- | --- |
| 20 × 20 km | 52 m | 37 m | 3,19 s |
| 40 × 40 km | 104 m | 74 m | 3,85 s |

Els dos models Alt i els quatre fragments del de 40 km han superat l’auditoria de malla. Els temps exclouen l’auditoria i l’exportació.

### Referència de la v0.19.17

| Retall | Tessel·les Mapterhorn | Pas a v0.19.16 | Pas a v0.19.17 | Temps local | Exportació |
| --- | --- | --- | --- | --- | --- |
| 20 × 20 km | 42, zoom 13 | 208 m | 46 m | 2,92 s | Un 3MF de 20 × 20 cm |
| 40 × 40 km | 49, zoom 12 | 417 m | 93 m | 3,43 s | Quatre 3MF de 20 × 20 cm |

Temps de la càrrega de dades i la generació en Node, abans de les auditories i l’exportació. Les auditories dels sòlids de terreny, sòl nu i neu o gel passen en els dos retalls i en les quatre peces. Queda pendent comprovar els fitxers al laminador.
