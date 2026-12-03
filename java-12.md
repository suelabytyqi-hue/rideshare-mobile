# RideShare — Java 12 · Pranim i vlefshëm dhe vende të sakta

## Çfarë u forcua

U përditësua rruga ekzistuese e Java 10, pa krijuar aplikacion ose ruajtje të dytë:

- Pranimi dërgon ID-në UUID të kërkesës së zgjedhur. Serveri refuzon ID të pavlefshme me `400`.
- Serveri merr përdoruesin nga sesioni dhe kontrollon rolin e tij në profilin e databazës, si dhe pronarin nga udhëtimi në databazë. Udhëtari ose shoferi tjetër merr `403`.
- Pranimi kryhet vetëm për ID-në e kërkesës në pritje. Statusi i ndryshuar, kërkesa e panjohur për këtë udhëtim ose mungesa e vendeve japin `409`; gabimi nuk raportohet si sukses.
- Një bllokim i rreshtit të udhëtimit serializon pranimin për të njëjtin udhëtim. Në të njëjtën deklaratë SQL ndryshon statusi dhe ulet numri i vendeve; kërkesa e pranuar më parë nuk mund të ulë një vend tjetër.
- Shoferi pronar sheh kërkesat individuale dhe mund të zgjedhë cilën të pranojë. Pasagjeri që humb garën e vendit të fundit vazhdon ta shohë kërkesën e vet në pritje.
- Leximi periodik mbetet vetëm lexim. Kufizimi `CHECK (vende >= 0)` ekziston në `schema.sql`.

## Provat

Provat me sesione reale, Neon dhe llogari të dyta **nuk u kryen nga ky ambient**: nuk ka `.env.local` me konfigurimin e aplikacionit. Nuk raportoj prova reale si të kaluara. Përdor vetëm të dhëna fiktive të testit dhe plotëso vëzhgimet pas ekzekutimit.

### Rasti 1 · Pranimi i vlefshëm dhe përsëritja

- **Përgatitja:** Në udhëtim testues vendos 2 vende dhe krijo një kërkesë udhëtari në pritje. Regjistro ID-në e kërkesës.
- **Prova:** Hyr si shofer pronar, prano kërkesën dhe rilexo gjendjen nga serveri. Dërgo përsëri të njëjtën ID.
- **Pritshmëria:** Pranimi i parë kthen sukses; vendet bëhen 1 dhe statusi `pranuar`. Përsëritja refuzohet me `409`; vendet mbeten 1.
- **Vëzhgimi real:** Plotëso pas provës në Neon.

### Rasti 2 · Refuzimi dhe validimi

- **Prova:** Provo me sesion udhëtari, pastaj me shofer tjetër dhe pa sesion. Si shofer pronar provo edhe një `requestId` me format të gabuar. Pas çdo prove rilexo kërkesën dhe vendet.
- **Pritshmëria:** Përdoruesit jo-pronarë marrin `403`, sesioni që mungon merr `401`, ID-ja e pavlefshme merr `400`; asnjëra nuk ndryshon statusin ose vendet. Fushat `role`, `ownerId` ose `vende` nga klienti nuk japin autorizim dhe nuk caktojnë kapacitetin.
- **Vëzhgimi real:** Plotëso kodet, mesazhet dhe gjendjen e databazës pas provës.

### Rasti 3 · Dy kërkesa për vendin e fundit

- **Përgatitja:** Përdor udhëtim tjetër fiktiv me 1 vend dhe dy kërkesa të ndryshme në pritje; regjistro të dy ID-të.
- **Prova:** Nga sesioni i shoferit pronar, dërgo dy POST paralel te `/api/udhetimet/{id}/gjendja` me trupat `{"action":"prano","requestId":"<ID-1>"}` dhe `{"action":"prano","requestId":"<ID-2>"}`. Nisji pa pritur përgjigjen e parë, p.sh. me `Promise.all` në DevTools. Rilexo gjendjen nga serveri dhe databaza.
- **Pritshmëria:** Vetëm një përgjigje pranon kërkesën; vendet bëhen 0. Kërkesa tjetër mbetet `nepritje`. Pas rileximit, të dy udhëtarët shohin gjendjen e njëjtë aktuale.
- **Vëzhgimi real:** Plotëso ID-të, përgjigjet, dëshminë e mbivendosjes dhe gjendjen përfundimtare.

## Skedarët kryesorë

- `lib/requests.ts` — leximi i kërkesave të shoferit dhe pranimi atomik me bllokim të udhëtimit.
- `app/api/udhetimet/[id]/gjendja/route.ts` — validimi i ID-së dhe kontrolli i sesionit, rolit dhe pronësisë.
- `components/TripDetails.tsx` — dërgimi i ID-së së kërkesës dhe paraqitja e kërkesave të veçanta.
- `schema.sql` — kufizimi ekzistues kundër vendeve negative; nuk kërkohet migrim i ri për këtë ndryshim.

## Verifikimi dhe kufizimet

- `npm run lint`: kaloi.
- `npx tsc --noEmit`: kaloi.
- `npm run build`: kaloi me Node 20.20.2. Node-i parazgjedhur 18.12.1 është më i vjetër se minimumi i Next.js dhe nuk mund të përdoret për build.
- Provat e sjelljes me Neon mbeten të pakryera në këtë ambient; duhen kryer me dy llogari të veçanta para dorëzimit.

Mos publiko `.env`, kredenciale apo të dhëna reale.

## Ndihma nga AI

Përdora Copilot për të forcuar rrugën ekzistuese të pranimit, validimin në server, pamjen e kërkesave dhe këtë raport. Provat reale me Neon nuk u kryen nga ky ambient.
