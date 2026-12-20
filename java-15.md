# RideShare — Java 15

## Çfarë ndërtova

Përgatita demonstrimin dhe raportin final të javës së 15-të për aplikacionin personal RideShare. Aplikacioni trajton problemin e kërkimit dhe rezervimit të udhëtimeve studentore: studenti gjen një udhëtim, hap detajet dhe dërgon kërkesën te shoferi, ndërsa shoferi/ pronari i udhëtimit kontrollon pranimin dhe disponueshmërinë e vendeve. Versioni i kthyer në këtë javë ka një vendim teknik të izoluar për pranimin e kërkesave në [lib/requestAcceptance.mjs](./lib/requestAcceptance.mjs), testet për tre raste në [tests/pranim.test.mjs](./tests/pranim.test.mjs) dhe rrugën e veprimit në API për gjendjen e udhëtimit.

Problemi që u demonstrua: dy orë dhe rrjedha reale të ndryshme mund të krijojnë rezervime të pavlefshme ose pritje të tepërt nëse nuk kontrollohen pronësia, numri i vendeve dhe gjendja e kërkesës në të njëjtën vendim.

## Provat që bëra

### Prova 1: Demoja ka një fillim, veprim dhe rezultat të qartë.

**Hapat e demonstrimit**

1. Hap [faqen kryesore](./app/page.tsx) me të dhëna fiktive dhe një udhëtim me vend të lirë.
2. Zgjidh udhëtimin dhe hap [detajet e udhëtimit](./app/udhetimi/[id]/page.tsx).
3. Krijo një kërkesë në pritje si studenti fictiv.
4. Hyr si pronari i udhëtimit dhe provo pranimin.
5. Kontrollo përgjigjen dhe ndryshimin e vendeve.

**Rasti i vështirë:** nëse vendi i fundit është zënë, pranimi duhet të refuzohet me `409 Conflict` dhe `remainingSeats` duhet të mbetet `0`.

**Rezultati i pritur:** studenti shikon që kërkesa nuk pranohet kur nuk ka vende dhe rrjedha nuk e ul numrin e vendeve nën zero.

**Çfarë ndodhi realisht:** nuk e kalova demo reale të botuar në këtë seancë. Nuk është repository Git ose Node.js i disponueshëm në kabinë, prandaj nuk mund të nisja ose të publikova aplikacionin. Logjika dhe testet ekzistuese janë ekzaminuar nga kodi, por ekzekutimi i tyre nuk u konfirmua në këtë sesion.

### Prova 2: Mund të shpjegoj kontributin tim pa lexuar kodin e AI-së.

**Hapat e shpjegimit**

- Identifikova problemin: një pronar vetëm duhet të pranojë kërkesat e udhëtimit të tij.
- Veçova rregullat: pronësia e shoferit, vende të lira dhe kërkesë në gjendjen `nepritje`.
- Komponenta e vendimit është e izoluar në `evaluateRequestAcceptance`.
- Më pas verifikova nga kodi se shtresa API mund të përdorë të njëjtin rezultat dhe që testet mbulojnë lejen, konfliktin e vendeve dhe hyrjen e paautorizuar.

**Rezultati i pritur:** pa lexuar implementimin gjatë prezantimit, mund të shpjegohet se pse vendimi kthehet `200`, `403` ose `409` dhe çfarë ndodh me vendet.

**Çfarë ndodhi realisht:** përgatiti shpjegimi është i kryer nga analiza e kodit ekzistues. Nuk u bë provë me prezantues koleg dhe nuk e verifikova një shpjegim të drejtpërdrejtë pa lexuar kodin.

### Prova 3: Raporti përmban linkun e demos dhe kufizimet e njohura.

**Udhëzimet e demonstrimit dhe kufizimet:** [demo-java-15.md](./demo-java-15.md). Demoja lokale përmban skenarët, rezultatet e pritshme dhe kontroll-listën për regjistrim.

**Rezultati i pritur:** raporti duhet të ketë link të demonstrimit (publik kur të publikohet) dhe të dallojë qartë atë që u provua nga ajo që mbetet e pavërtetuar.

**Çfarë ndodhi realisht:** s'ka link demoje publike në këtë seancë. [java-14.md](./java-14.md) gjithashtu dokumenton se demoja publike dhe testet me telefon nuk u kryen. Repo linku duhet të plotësohet pas krijimit/publikimit të repository-t.

## Ku gjendet puna

- Kodi kryesor i aplikacionit: [app/](./app/) dhe [components/](./components/)
- Vendimi i izoluar i pranimit: [lib/requestAcceptance.mjs](./lib/requestAcceptance.mjs)
- Testet e pranimit: [tests/pranim.test.mjs](./tests/pranim.test.mjs)
- Raporti i Java 15: [java-15.md](./java-15.md)
- Udëzimet e demon: [demo-java-15.md](./demo-java-15.md)
- Demoja publike: **Nuk u publikua në këtë seancë.**
- Linku i repository-t: **PLOTËSO pas publikimit të repository-t GitHub.**

## Vendimi teknik dhe përmirësimi i mëtejshëm

Vendimi teknik që zgjodha ishte izolimi i rregullave të pranimit në `evaluateRequestAcceptance`, në vend që të mbeteshin vetëm brenda rrugës API. Përfitimi aktual është që i njëjti funksion mund të testohet në mënyrë të automatizuar dhe të përdoret nga API-ja, duke reduktuar divergjencën mes pritshmërisë së testit dhe sjelljes reale.

Përmirësimi i ardhshëm është të çelësohet baza reale dhe të shtohen masa të njëkohshme në rrugën API: kontrolli i autorizimit, gjendja dhe ulja e vendeve duhet të bëhen atomikisht në të njëjtën transaksion të databazës. Tani [lib/requestAcceptance.mjs](./lib/requestAcceptance.mjs) dhe testet janë një bazë e dobishme, por nuk provojnë vetë dy kthime të njëkohshme nga dy sesione të ndryshme. Duhet gjithashtu Node.js i përputhshëm (20/22), `.env.local`, Neon i veçantë me të dhëna fiktive, Vercel/GitHub dhe dy sesione.

## Çfarë mbetet për përmirësim

- Nuk u krijua/provua repository Git në këtë dosje pune.
- Node.js nuk është i disponueshëm në kabinë, prandaj `npm test`, lint-i dhe build-i nuk u ekzekutuan.
- Demoja publike dhe prova me dy sesione/telefona nuk u kryen.
- Mungojnë një adresë e botuar dhe një lidhje reale repository.
- Hapi i ardhshëm: përdor Node 20/22, ekzekuto `npm ci`, `npm test`, `npm run lint`, `npm run build`, vendos mjedisin lokal dhe Neon, provo dy sesione dhe publiko në Vercel/GitHub.

## Ndihma nga AI (Artificial Intelligence – inteligjencë artificiale)

Përdora Copilot për të lexuar strukturën e projektit, për të krahasuar punën e Java 14 dhe për të hartuar raportin Java 15 nga korniza dhe kodi ekzistues. Verifikova vetë pretendimet kundrejt skedarëve të lexuar dhe nuk e paraqes si të kryer as `npm test`, as build-in, as publikimin, as provën me koleg. Çdo rezultat i pavërtetuar është shënuar si i paplotësuar.
