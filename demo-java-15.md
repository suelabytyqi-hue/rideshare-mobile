# Demonstrimi i Java 15 — RideShare

Qëllimi i kësaj demoje është të tregojë një rrjedhë të plotë: problemi, përdoruesi, veprimi dhe rezultati.

## 1. Problemi

Rezervimi i një udhëtimi mund të refuzojë gabimisht kërkesa, të pranojë kërkesa nga përdorues pa leje, ose të mbivendosë vendet kur kërkesat procesohen njëkohësisht.

## 2. Përdoruesi dhe rrjedha reale

Përdoruesit fiktivë:

- Dritoni — pronari i udhëtimit.
- Beni — përdoruesi pa pronësi të udhëtimit.
- Ana — studenti që kërkon një vend.

Rrjedha e planifikuar:

1. Ana hap faqen kryesore dhe gjen një udhëtim me një vend të lirë.
2. Ana hap detajet dhe dërgon një kërkesë në pritje.
3. Dritoni hap panelin dhe pranon kërkesën.
4. Numri i vendeve reduktohet nga 1 në 0.
5. Një kërkesë tjetër për të njëjtin udëtim duhet të marrë `409 Conflict`.
6. Beni, që nuk është pronar, nuk duhet të pranojë kërkesën dhe duhet të marrë `403 Forbidden`.

## 3. Raste të vështira

- Vend i fundit i zënë: vendet mbeten 0 dhe pranimi refuzohet.
- Aktor pa leje: përdoruesi jo-pronar nuk mund të pranojë kërkesën.
- Kërkesë që nuk është më në pritje: një gjendje joaktive nuk duhet të pranohet përsëri.

## 4. Vendimi teknik

Rregullat janë veçuar në [lib/requestAcceptance.mjs](./lib/requestAcceptance.mjs). API-ja dhe testet mund të përdorin të njëjtin vendim, që ul rrezikun e divergencës mes pritshmërisë dhe sjelljes reale.

## 5. Çfarë duhet të regjistrohet

- Video ose screenshots të faqes, kërkesës dhe përgjigjes.
- Të dhënat fiktive të përdorura.
- Koment e shkurtër për `200`, `403` dhe `409`.
- Kufizimet e njohura: pa transaksion real atomik dhe pa përpunim të testuar me dy sesione njëkohësisht.

## 6. Statusi i demonstrimit

Nuk u publikua dhe nuk u ekzekutua realisht në këtë seancë; kjo dosje është skenar dhe udhëzues për demo, jo pretendim i një demoje të kryer.
