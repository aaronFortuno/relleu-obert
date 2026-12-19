# Backlog actiu de Relleu Obert

Revisat el **2026-12-19** amb la v0.25.18. [Historial i validacions](arxiu/HISTORIAL.md) · [Ajornaments i idees](arxiu/AJORNATS.md) · [Criteri d’arxiu](README.md)

## Validacions de la v0.24

- [x] Visita guiada validada per l’usuari.
- [ ] Fer una prova curta amb una persona nova. Generar des de zero, adaptar una maqueta de la galeria i preparar una descàrrega de diverses peces. [RO-058](#ro-058--auditoria-del-taller-abans-de-la-v024)
- [ ] Comprovar al laminador una peça amb un punt destacat i al taller la recuperació d’un punt mal situat. [RO-057](#ro-057--cartografia-excursionista-i-marques-imprimibles)
- [ ] Confirmar al tauler d’Umami les visites, les obertures de galeria i els nous esdeveniments d’ús. [RO-059](#ro-059--privacitat-i-estadístiques-dús)

Les comprovacions de llocs concrets, la revisió del catàleg i la impressió física continuen a les seves fitxes de seguiment.

### RO-064 — Escala del model complet en girar el retall

2026-12-14 · v0.25.6 implementada i provada localment. Pendent de confirmar al taller que en girar el retall a 1:30.000 es manté l’escala i es genera la maqueta. [Proves](arxiu/HISTORIAL.md#ro-064)

### RO-014 — Marcs i expositors

v0.25.17 a «Extres». [Marc divisible](../marc.html) i [expositor ampliable](../marc.html?mode=display). La primera prova física tenia massa joc. Ara es pot variar el joc de les claus i descarregar recanvis per a les ranures existents. [Decisions i proves](arxiu/HISTORIAL.md#ro-014--marc-per-penjar).

**P1. Prova física.** Comprovar el joc i la retenció de les claus en dues safates de 90 mm abans d’imprimir les 20. Verificar el pas dels ponts dels encaixos al laminador. Comprovar per separat la resistència del marc encolat, l’anivellament amb dos cargols i les pestanyes.

## Ordre de treball

1. Comparar Stromboli amb i sense «Detall extra del relleu» de la v0.25.4, incloent-hi els perímetres al laminador. [RO-023](#ro-023--relleu-local-i-fonts-vectorials-de-més-precisió)
2. Validar el perfil ferroviari en un retall amb passos a nivell i en un segon amb un pont o túnel. [RO-050](#ro-050--ferrocarrils-diferenciats)
3. Preparar les cinc boques del primer lot de coves i balmes. [RO-035](#ro-035--cavitats-i-relleus-amb-voladissos)
4. Continuar la revisió de la galeria per blocs. [RO-046](#ro-046--catàleg-de-llocs-recomanats)
5. Contrastar la Foradada r3 al visor i comparar les fonts de detall del Cavall Bernat. [RO-035](#ro-035--cavitats-i-relleus-amb-voladissos) · [RO-023](#ro-023--relleu-local-i-fonts-vectorials-de-més-precisió)

## Desenvolupament i proves

### RO-068 — Rengleres d’arbres ornamentals

v0.25.22 · [Rengleres i arbres individuals](arxiu/HISTORIAL.md#ro-068--rengleres-darbres-ornamentals). Pendent de validació de l’usuari en voreres estretes i de comprovar al laminador el contacte amb el paviment.

### RO-067 — Fonts internacionals d’edificis

v0.25.19 · [Tria automàtica i fonts internacionals](arxiu/HISTORIAL.md#ro-067--fonts-internacionals-dedificis). Validar Tetuan (medina, Varela i Mohammed V), París, Lisboa, Porto i Andorra la Vella. Revisar deteccions agrupades, fronteres i volumetria de la BTA, on encara predominen les altures de 6 m. Buscar fonts d’altures relatives documentades per a Andorra i Portugal.

### RO-066 — Recuperar una impressió interrompuda

v0.25.17 · [Tall manual o per capa, filtre i tria al visor](arxiu/HISTORIAL.md#ro-066--recuperar-una-impressió-interrompuda). Dues peces en impressió. Pendent de comprovar l’encaix físic i l’enganxat després de retirar la capa parcial.

### RO-065 — Rendiment del motor

v0.25.13 · [Comparativa de vies i superfícies](arxiu/HISTORIAL.md#ro-065--rendiment-del-motor). A igual geometria, la mediana de generació baixa un 37 % al nus del Llobregat i un 27 % a Rajadell. Pendent de contrastar al navegador les esperes del Model complet, el pinzell en un bosc dens i el canvi de font d’edificis amb ponts. El cost principal continua sent muntar el paviment i reconstruir la coberta del terreny.

### RO-046 — Catàleg de llocs recomanats

La v0.25.2 incorpora Damenshan amb el retall compartit per l’usuari i Stromboli com a illa volcànica en Model complet a 1:30.000. Tenen miniatures del generador real i textos en els cinc idiomes. El límit de 16 tessel·les es manté i el selector d’escala ofereix més passos intermedis. Els dos models s’han generat localment sense exportar 3MF; queden la revisió al visor de l’usuari i el laminat. [Fitxes noves](RO-046-CATALEG.md#incorporacions-de-desembre)

El Pont Vell de Besalú passa les proves locals amb els edificis ICGC, dos retalls complets i un de parcial. Queden la revisió de l’usuari i el laminat dels arcs. [Validació](arxiu/HISTORIAL.md#v02345--torres-de-pont-a-la-capa-icgc)

**P2.** Continuar per l’Eixample, Girona i Venècia. Revisar els retocs de les Bardenas, Colorado i Lavaredo, i comprovar la llegibilitat, la cota de base i els temps de les fitxes pendents. [Llista de revisió per blocs](RO-046-CATALEG.md#revisió-per-a-maquetes-daula)

### RO-035 — Cavitats i relleus amb voladissos

**P2.** Can Solà està validada al visor per l’usuari. Queda el laminat. El primer lot d’Open Place Models prioritzarà la boca i els primers metres de cinc coves i balmes de Catalunya. Queden també la comparació visual i el laminat de la Foradada r3, i la transformació geogràfica dels Degotalls. [Fonts i controls](RELLEU-ROCOS.md#balma-de-can-solà) · [Cua de modelatge](https://github.com/aaronFortuno/open-place-models/blob/main/CAVITY-QUEUE.md)

Al-Khazneh r1 passa els controls d’encaix locals a 1:500 i 1:1.000 i en un retall parcial. Queden la revisió al visor i el laminat del pòrtic. [Controls d’Al-Khazneh](arxiu/HISTORIAL.md#v02339--al-khazneh-al-cingle)

### RO-023 — Relleu local i fonts vectorials de més precisió

La **v0.25.5** afegeix el detall extra opcional a Relleu pur, amb remostreig regular segons l’error i pressupost acotat. Stromboli passa de 147.456 a 746.496 cel·les en Equilibrat; el cost local passa de 0,44 a 5,46 s, amb errors residuals encara indicats. **Pendent:** contrast visual i laminat de l’usuari en tots dos modes. [Controls i límits de Relleu pur](RO-055-RELLEU-PUR.md#detall-opcional-i-cursos-encaixats--v0255-2026-12-12)

**P1 · detall extra opcional en v0.25.4.** L’usuari confirma una millora visual clara del refinament de la v0.25.3, però el cost addicional no és necessari en molts retalls. Ràpid, Equilibrat i Alt recuperen el mostreig anterior per defecte. A Territori, «Detall extra del relleu» activa el refinament amb pressupost acotat, sense excepcions per ubicació. La tria es desa en plantilles, esborranys i enllaços; els projectes antics la tenen desactivada. Les proves locals cobreixen les cotes ordinàries, capes, talls i persistència; control visual correcte a dues mides d’escriptori. **Següent pas:** comparar Stromboli amb i sense la casella al laminador. [Activació i límits](RELLEU-ROCOS.md#activació-opcional--v0254-2026-12-12) · [Mesures](RELLEU-ROCOS.md#refinament-general-integrat--v0253)

**P2.** Comparar la silueta del Cavall Bernat amb el MET5 i el MDT de detall a igual exageració i dues escales. Comprovar la transició del pedaç al laminador i contrastar el refinament amb un altre retall, com el Pedraforca. [Controls del relleu rocós](RELLEU-ROCOS.md)

### RO-026 — Fidelitat dels edificis i selecció de fonts

La v0.25.1 conserva les petjades tessel·lades que no estan cobertes pels edificis OSM originals. El retall de Pinedes de v0.25.0 només integrava dos edificis; el contrast ICGC retorna 1.870 polígons. Les proves cobreixen respostes escasses, edificis agrupats, parts i patis. Queda validar el mateix retall a la web amb OSM original i Catastre. [Diagnòstic de Pinedes](RO-026-FONTS-EDIFICIS.md#pinedes--resposta-osm-escassa-v0251)

**P1.** Comparar petjades i parts d’ICGC, Catastre i OSM en una segona zona i comprovar que es preserven els edificis independents quan la font els distingeix. L’estudi de fonts fora d’Espanya i de GlobalBuildingAtlas queda com a referència. [Comparativa](RO-026-FONTS-EDIFICIS.md)

### RO-032 — Cobertes i volums singulars

La v0.24.12 retalla l'àrea d'un model del catàleg dins d'una petjada que agrupa tota una mançana, conservant els veïns i els patis. La Pedrera passa tres casos locals amb MET5/RTT; queden la revisió al visor i el laminat de l'usuari. [Controls](arxiu/HISTORIAL.md#v02412--substitució-parcial-de-mançanes)

La v0.24.13 amplia el carregador a 32 components per retall, amb quatre càrregues simultànies. Incorpora també una substitució explícita per petjada per conservar ales no modelades d'una font agregada. Sant Pau passa tres retalls locals amb tretze peces completes i vuit al parcial; Santa Maria del Mar serà el primer control real del nou mode de substitució. [Contracte](RO-032-INTEGRACIO.md#conjunts-i-substitució-per-petjada--v02413)

La v0.24.14 conserva les cares dels terrats durant el retall. Santa Maria del Mar passa tres casos locals amb la malla neta, inclosa la conservació dels 111,67 m² d'annex general no modelat. La regressió específica reprodueix l'error anterior i passa amb la correcció. Els controls llegeixen directament els triangles exportats; queden la revisió visual de l'usuari i el laminat. [Controls](arxiu/HISTORIAL.md#v02414--terrats-conservats-als-retalls)

La v0.24.15 retira el pont procedimental duplicat quan una malla pròpia acceptada inclou el pont i declara l'identificador i l'àmbit verificats. Es conserven els altres trams de l'agregat i els accessos; la font es recupera en canviar de mode. Les 65 regressions i el build local passen. Montjuïc supera els tres controls regionals: 27 peus i nou suports laterals als casos complets, quatre i dos al parcial. Dos buits del pont gairebé ocupats per MET5 es registren com a limitacions del terreny, contrastades amb DTM de 0,5 m; no es donen per nets o imprimibles. Queden la revisió visual i el laminat de l'usuari. [Contracte](RO-032-INTEGRACIO.md#pont-inclòs-en-una-malla-dedifici--v02415) · [Controls](arxiu/HISTORIAL.md#v02415--ponts-inclosos-en-models-singulars)

**P1.** Revisar al visor els tres volums de Guiza i l’encaix de Mont-Saint-Michel, i comprovar-ne el laminat. [Proves d’ancoratge](arxiu/HISTORIAL.md#v02336--ancoratge-en-terrenys-en-pendent) Per a les cobertes generals, queda identificar una font de geometria 3D consultable des del navegador. El servei de careners documentat és en 2D. [Integració](RO-032-INTEGRACIO.md) · [Estudi de fonts](arxiu/RO-032-DADES-COBERTES.md)

La v0.24.16 amplia l'índex estàtic a 2 MiB, coordinat amb el formatador d'Open Place Models per sostenir la cua aprovada. Manté el format v1, les petjades completes i la càrrega regional limitada. Les 66 regressions i el build passen; l'índex actual de 456.963 bytes continua idèntic. [Capacitat i límits](RO-032-INTEGRACIO.md#capacitat-de-líndex-estàtic--v02416)

## Validació en ús i seguiment

### RO-063 — Esborrany automàtic i historial d’edició

**P1.** La v0.25.0 incorpora l’esborrany local i fins a 20 accions de Desfés i Refés per a tanques, superfícies horitzontals i objectes. La cua només canvia de posició quan la modificació de geometria acaba bé; es reinicia en canviar de territori, mida, mode o projecte. Al visor s’han contrastat la retirada i recuperació successives de dues capes, i la recuperació d’objecte, pati i tanca després de recarregar la pàgina. Queda provar el flux al pati de l’institut i validar al laminador el resultat que quedi al visor després de refer. La cua es conserva durant la sessió; l’esborrany conserva els ajustos, no les malles ni l’historial.

### RO-062 — Ajust als contorns i objectes bàsics

**P2.** L’imant i el moviment lliure s’han contrastat al visor de Tamariu; també la col·locació, el moviment i la retirada de formes. Les proves de malla cobreixen terreny, cobertes, talls i plantilles. Queda provar un pati de l’institut i comprovar els objectes al laminador, incloent un que travessi un tall. Verificar la recuperació de formes i mides des d’una còpia JSON en un altre navegador. Els objectes bàsics són afegits manuals; no substitueixen una font cartogràfica ni reconstrueixen contorns absents.

### RO-061 — Superfícies horitzontals

**P2.** El visor de Tamariu permet dibuixar i ajustar un pati en pendent. La prova de malla comprova el tall, el reblert i la continuïtat en dues peces. Queda provar-ho al laminador amb un pati real i recuperar-ne el contorn des d’una còpia JSON en un altre navegador.

Des de la v0.24.10, el contorn es pot retocar amb punts editables al visor. Comprovar al laminador un pati que s’hagi modificat després de dibuixar-lo.

### RO-060 — Tanques imprimibles

**P2.** L’eina de Model complet permet dibuixar i retirar murs, i desar-los a la galeria local o a la còpia JSON. Provar al laminador el perímetre de l’institut: cantonades, entrada i un tram amb pendent o que travessi un tall. Comprovar-ne també la recuperació en un altre navegador. Les finestres queden ajornades fins que es reprengui l’edició de façanes.

Des de la v0.24.10, es pot canviar el traç, el gruix i l’alçada d’una tanca existent. Provar de retocar l’entrada sense tornar a dibuixar el perímetre.

### RO-050 — Ferrocarrils diferenciats

El Cremallera de Núria incorpora la via oficial de l’ICGC i comparteix cotes entre trams de superfície, ponts i túnels. Queden la revisió al visor de l’usuari i el laminat de les boques. [Controls del Cremallera](arxiu/HISTORIAL.md#v02346--traçat-ferroviari-del-catàleg)

**P1.** La via de superfície té secció transversal plana i una rasant estimada entre extrems, amb tall i reblert. El control de vessant passa amb i sense una carretera transversal i el retall ferroviari del Bages passa la comprovació local de la malla a 400 i 800 m. Queden la validació al visor i al laminador en un pas a nivell i en enllaços amb estructures. [Proves i abast](arxiu/HISTORIAL.md#v02338--rasant-ferroviària-independent)

### RO-024 — Unió de volums i validació d’impressió

**P1.** El filament per peça a Montserrat i les quatre plaques de Tamariu estan validats al laminador. Queden la comprovació dels talls dels Rasos–Gallina Pelada, el pas inferior de Rajadell i les proves d’impressió física. [Resultats i controls](RO-024-RESULTATS.md)

### RO-033 — Ponts i viaductes

**P1.** A l’última revisió visual d’Amsterdam no s’han detectat ponts absents. Queden les llums dels ponts de canal al laminador, el pas de Montgròs en una placa completa i els tirants i les llums del model singular de Millau. Si reapareix una omissió, registrar el retall i l’escala. [Controls de ponts](RO-033-CONTROLS-PROCEDIMENTALS.md)

### RO-034 — Túnels imprimibles

**P1.** Les dues boques del túnel de Sant Salvador a 1:20.000 passen la comprovació de malla. Validar al laminador les boques, la volta i el paviment de l’interior, i repetir el control en un segon retall. [Controls de túnels](RO-034-OBERTURES.md)

Al Guggenheim, el control de malla recupera els dos sentits del pas inferior i el vial de servei. Pendent de revisió visual del conjunt i contrast a la Ronda Litoral o la Ronda de Dalt. [Control de Bilbao](RO-034-OBERTURES.md#pas-inferior-del-guggenheim-v02344)

### RO-051 — Perfils de carreteres principals

**P1.** El retall girat s’ha acceptat provisionalment al laminador. Queden dos enllaços a Sant Salvador i la comprovació de quines irregularitats són visibles en imprimir. Si es corregeix una rasant, contrastar-la en un segon retall o escala. [Perfils i transicions](RO-051-PERFILS-VIARIS.md)

Rasant de la v0.23.41 acceptada provisionalment per l’usuari a l’enllaç de l’Eix Transversal amb la C-37. Queden dos retalls de contrast, la comprovació al laminador i els ramals en una xarxa densa. [Controls i observacions](RO-051-PERFILS-VIARIS.md#rasant-prioritària-amb-tall-i-reblert)

### RO-052 — Continuïtat i amplada del traçat viari

La comparativa de la v0.25.13 localitza tres extrems sense enllaç suau al nus del Llobregat, a banda dels talls a la vora. Aïllar-los i revisar les estructures amb més d’un component abans de canviar el traçat. [Diagnòstic reproduïble](arxiu/HISTORIAL.md#ro-065--rendiment-del-motor)

**P1.** Revisar el model complet de l’Hospitalet quan reapareguin discontinuïtats entre ramals i passos a diferent nivell. El cupó del ramal conserva les calçades inferiors i el model complet encara presenta interferències. [Mesures i reproducció](RO-052-CONTINUITAT.md#talls-locals-sota-els-taulers-v02319)

A Lleida, queda corregit el tram de carrer a la vora sud que tornava a seguir el vessant a prop d’un pont de vianants. Pendent de revisió visual de la v0.23.42 amb el retall original. [Control de la Seu Vella](RO-052-CONTINUITAT.md#carrer-a-la-vora-de-la-seu-vella-v02342)

### RO-044 — Catastre per seccions i recuperació de configuracions

La v0.25.1 admet fins a 16 km² totals i planifica seccions UTM de com a màxim 4 km² abans de demanar dades. Pinedes es divideix en quatre blocs; els límits globals de consulta i dades continuen actius. Queda comprovar les quatre entregues reals al visor.

**P1.** La càrrega progressiva està validada a Tamariu. Verificar una consulta amb sectors buits, subdivisions i recuperació de la font després d’un error. [Diagnòstic inicial](arxiu/RO-044-CATASTRE-RECUPERACIO.md)

### RO-045 — Coherència visual dels sidebars

v0.25.23 · [Mapa ampliable a Territori](arxiu/HISTORIAL.md#ro-045--mapa-ampliable). Pendent de validació d’ús del mapa gran al mòbil i a l’escriptori.

**P2.** Validar amb una maqueta carregada que la roda fa zoom sobre el mapa i que permet desplaçar els ajustos inferiors sense canviar el retall. [Comprovació local](arxiu/HISTORIAL.md#v02314--zoom-de-territori-i-enllaços-de-ponts)

La cerca amb fletxes i Retorn, el tancament amb Esc i l’entrada directa de coordenades s’han comprovat al navegador a la v0.23.40.

### RO-019 — Internacionalització

**P2.** Revisar els cinc idiomes en ús i completar els diagnòstics de fonts que encara apareixen en català. [Guia de manteniment](RO-019-SETUP.md)

### RO-054 — Galeria local de projectes

Els enllaços compartits carreguen el retall, el zoom i els ajustos i generen la maqueta en obrir-los. La còpia JSON permet traslladar també les edicions manuals. Queda comprovar l’enllaç compartit entre dispositius.

La icona de les fitxes públiques copia l’enllaç directament i mostra una confirmació breu. L’enllaç conserva la referència de l’exemple i aplica els ajustos del catàleg quan s’obre.

**P2.** Exportar i recuperar en un altre navegador un projecte girat, amb traços i materials, en tots dos modes. El JSON conserva la configuració i permet regenerar la maqueta. [Format i validació](arxiu/HISTORIAL.md#v0237--còpia-del-catàleg-local)

### RO-055 — Mode de relleu pur

La **v0.25.5** incorpora selecció de cursos d’aigua i canals superficials encaixats, amb llit sòlid. Es conserven les elevacions en modificar aquesta capa, els llacs plans i el mar fins a la base. Controls locals de malla, talls, desament i retalls reals correctes; falta validar al visor i al laminador. [Controls de detall i aigua](RO-055-RELLEU-PUR.md#detall-opcional-i-cursos-encaixats--v0255-2026-12-12)

**P2.** Laminar els talls adjacents dels Rasos–Gallina Pelada i un panoràmic amb menys de sis filaments. Comprovar la continuïtat de les vores, el mar fins a la base i la visibilitat de la vegetació i els cursos d’aigua. Queda trobar una font de cobertes que ampliï el sòl nu i la neu a altres serralades. [Mesures i fonts](RO-055-RELLEU-PUR.md)

### RO-057 — Cartografia excursionista i marques imprimibles

**P2.** Comprovar en un retall pirinenc la llegibilitat de senders i fronteres i el seu comportament al laminador a dues escales. Relleu pur inclou estils independents per a fronteres estatals i divisions interiors de Catalunya, amb els quatre nivells ocults per defecte. Els talls i la migració de projectes tenen proves locals. Queda valorar altres fonts administratives i les fronteres en Model complet. [Fonts](../SOURCES.md#cartografia)

Controls de malla a la Cerdanya i al Pedraforca, amb retalls de 6 × 6 km i peces de 100 × 100 mm a 1:60.000. La frontera amb França, els tres nivells administratius interiors i els senders es generen amb dades reals entre els dos retalls. Les malles passen l’auditoria al detall de la prova. Pendent de laminat.

La v0.23.48 incorpora els patrons amb creu, l’amplada per nivell i el pinzell de senders amb goma per a traços dibuixats i cartografiats. Comprovat en malles de tall fraccionari i còpies de projectes. Al visor, dos retalls de la Cerdanya amb una peça de 100 mm mostren les creus negres i els senders blancs. El dibuix, la goma, Desfés i Restableix s’han comprovat sobre la maqueta. Pendent de laminat. La goma i el dibuix s’apliquen en Relleu pur, sobre la seva capa independent de senders.

La v0.23.49 actualitza els límits sobre la malla carregada i reutilitza les dades ja consultades per nivell. El control verifica l’activació, el canvi de patró, la retirada i la recuperació dels senders sota la línia.

La v0.23.50 incorpora rutes GPX locals i perforacions verticals de Ø1 mm i 7–9 mm de fondària en Relleu pur. Les proves cobreixen projectes desats, actualització de la ruta i talls entre peces, i el sòlid perforat amb diversos materials i cavitats. Pendent de validació al laminador i d’impressió física. Els banderins personalitzats queden per a una fase posterior.

La v0.23.51 destaca en taronja les rutes dibuixades i importades al visor. Tenen una assignació de material pròpia i els senders cartografiats es mantenen blancs. La v0.24.0 recupera els anells en perspectiva i permet retirar un punt directament del visor, amb desfer al llistat.

### RO-058 — Auditoria del taller abans de la v0.24

**P1.** L’usuari dona la visita guiada per bona. Queda la prova del taller amb una persona nova. Ha de poder identificar què s’està generant, adaptar un exemple i saber quina maqueta es descarregarà en preparar diverses peces. [Troballes, distribució i criteris d’acceptació](RO-058-AUDITORIA-UX.md) · [Validació de la visita](arxiu/HISTORIAL.md#v02355--visita-guiada-validada)

### RO-059 — Privacitat i estadístiques d’ús

**P1.** Umami compta visites, obertures de galeria i els esdeveniments següents a `relleu.ortogra.fi`. L’avís del V4V descriu aquest seguiment, el desament local i les consultes cartogràfiques. Queda confirmar els recomptes al tauler.

| Esdeveniment | Quan es compta | Camps |
| --- | --- | --- |
| `genera_model` | La generació arriba a un resultat utilitzable. | Mode i franja del costat més llarg (fins a 15 cm, fins a 25 cm, fins a 50 cm o més de 50 cm) |
| `error_generacio` | La generació demanada acaba amb un error que l’usuari ha de resoldre. | Mode, fase (`fase`), categoria (`motiu`), font de la fase si es coneix (`font`), font d’edificis triada (`font_edificis`), versió i franges de mida i escala |
| `descarrega_model` | L’exportació genera el fitxer i el navegador inicia la descàrrega. | Mode, format i nombre de peces |
| `canvia_font_edificis` | Es tria una font diferent al selector. | Font |
| `usa_eina` | S’acaba un traç de sender o ruta, s’importa un GPX vàlid o es marca un punt. | Eina |
| `ajusta_talls` | S’aplica un canvi a la divisió o s’acaba d’arrossegar un tall. | Nombre de peces |
| `canvia_materials` | Es canvia el nombre de materials. | Mode i nombre de materials |
| `copia_enllac` | Es prem la icona de compartir al costat de la descàrrega. | Cap |
| `copia_enllac_galeria` | Es prem la icona de compartir d’una fitxa de la galeria. | Identificador públic de l’exemple |

El fitxer lliurat al navegador és l’últim resultat observable de l’exportació. El recompte de generacions exclou els recàlculs de capes i els errors recuperats. Les obertures de la galeria es compten amb `obre_galeria`.

**2026-11-15.** L’usuari veu errors al tauler d’Umami. La v0.24.7 distingeix la càrrega i el processament, i recull causes categoritzades. Davant d’una generació fallida, l’usuari pot revisar i enviar un `informe_error_generacio` voluntari amb el centre del retall (sis decimals), les mides, el gir, l’escala, l’exageració, la resolució, el gruix de la base, el tipus de fallada i les fonts. El JSON descarregable inclou també el missatge complet i els temps. Següent pas: comprovar els camps dels errors nous i la recepció d’un informe voluntari al tauler.

El filtre automàtic només admet noms fixos i camps de valors tancats. Exclou coordenades, noms de lloc i de projecte, text de cerca, fitxers, informes, missatges d’error, identificadors propis i adreces de procedència. L’informe voluntari té una acció pròpia i respecta Do Not Track i Global Privacy Control. Actualitzar el V4V si canvia l’abast. [Configuració d’Umami](https://umami.is/docs/tracker-configuration)
