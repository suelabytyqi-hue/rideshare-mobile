# RideShare - Java 10

## Çfarë ndërtova

Shtova një gjendje të përbashkët për udhëtarin dhe shoferin:

- kërkesa ruhet në Neon në tabelën `kerkesa_vendesh`;
- udhëtari dërgon kërkesën përmes API-së `/api/udhetimet/[id]/gjendja`;
- shoferi pronar e pranon kërkesën vetëm nga serveri;
- statusi dhe vendet lexohen nga databaza dhe përditësohen çdo 5 sekonda;
- një pranim i përsëritur nuk ul vendet sërish;
- leximi që dështon ruan pamjen e fundit dhe shfaq paralajmërimin offline;
- veprimet me rrjet çaktivizohen gjatë gjendjes offline.

Skema dhe migrimi janë në `schema.sql`. ID-ja e udhëtimit të përdorur për test është `2`, me 2 vende në fillim.

## Skedarët e ndryshuar

- `schema.sql` - tabelat e kërkesave, gjendja dhe vendet e udhëtimit.
- `lib/requests.ts` - leximi i gjendjes dhe veprimet e krijimit/pranimit.
- `app/api/udhetimet/[id]/gjendja/route.ts` - API e mbrojtur me sesion NextAuth.
- `components/TripDetails.tsx` - kërkesa, polling-u, pranim, offline dhe rikthimi.
- `app/udhetimi/[id]/page.tsx` - ngarkimi i gjendjes fillestare sipas sesionit.
- `lib/trips.ts` - përfshirja e pronarit të udhëtimit në modelin e të dhënave.

## Provat

### Rasti 1 - kërkesa mbërrin te shoferi

- **Hapat:** Hyr me dy llogari të ndryshme GitHub, hap ID `2` në dritare normale dhe private dhe dërgo kërkesën nga udhëtari.
- **Pritshmëria:** Serveri ruan një rresht unik `nepritje`; shoferi e sheh kërkesën pas polling-ut pa Refresh dhe vendet mbeten 2.
- **Rezultati real:** Implementimi dhe build-i lokal u verifikuan. Testi me dy llogari reale dhe Neon nuk u krye në këtë seancë sepse kredencialet e `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` dhe `DATABASE_URL` nuk janë të disponueshme në ambient.

### Rasti 2 - pranimi dhe idempotenca

- **Hapat:** Shoferi pronar klikon Prano kërkesën; më pas provohet përsëri pranimi dhe një udhëtim me 0 vende.
- **Pritshmëria:** Gjendja ndryshon në `pranuar`, vendet shkohen nga 2 në 1, prania e dytë nuk ul përsëri vendet dhe 0 vende refuzojnë pranimin.
- **Rezultati real:** Rregulli idempotent dhe kontrolli `vende > 0` janë në SQL. Nuk u krye asnjë verifikim vizual me databazë reale në këtë seancë; përfundohet manualisht me sesione reale.

### Rasti 3 - ndërprerja dhe rilidhja

- **Hapi:** Nis nga një kërkesë në pritje, vendos vetëm dritaren e udhëtarit në DevTools Offline, pranoje nga shoferi dhe rikthe thërrimet në No throttling.
- **Pritshmëria:** Udhëtari offline ruan pamjen e fundit dhe shfaq “Po rilidhemi”; pas rikthimit lexon automatikisht `pranuar` dhe 1 vend pa Refresh.
- **Rezultati real:** Paralajmërimi, çaktivizimi i veprimeve dhe polling-u u implementuan. Testi i DevTools Offline nuk u krye në këtë seancë për shkak të mungesës së kredencialeve dhe rrjedhës reale.

## Verifikimi teknik

- `npm run lint`: kaloi, pa gabime pas korrigjimit të hooks-it.
- `npm run build`: kaloi; Next.js kompiloi dhe gjeneroi rrugët.
- Migrimi kërkon `profilet`, `udhetimet` dhe `kerkesa_vendesh` në Neon.
- Para përdorimit, vendos lokalisht `.env.local` me DATABASE_URL, GITHUB_ID, GITHUB_SECRET dhe NEXTAUTH_SECRET.
- Mos publiko kredenciale, `.env` ose të dhëna personale.

## Kufizimet dhe dorëzimi

Sinkronizimi është i implementuar plotësisht në kod. Provat reale me dy llogari, dy dritare, Neon dhe DevTools Offline duhen kryer nga përdoruesi në mjedisin lokal me kredenciale aktive. Për këtë arsye rezultatet vizuale nuk raportohen si të kaluara pa provë reale.

## Ndihma nga AI

AI ndihmoi në implementimin e API-së, tabelës, polling-ut, offline, raportit dhe kontrollit të build-it. Të dhënat reale të dy llogarive, Neon dhe testimi i DevTools nuk u pretenduan si të kryera në këtë seancë.
