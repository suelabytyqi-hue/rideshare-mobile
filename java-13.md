# RideShare · Java 13

## Pika e nisjes

- Faqja e matur: lista kryesore, http://127.0.0.1:3000/.
- Mënyra e nisjes: npm run build, pastaj npm run start.
- Auditimi: Lighthouse Navigation · Mobile · Performance; Chrome në Windows. Lighthouse pastroi cache-in para çdo matjeje.
- Problemi/parashikimi: app/globals.css ngarkonte DM Sans dhe Manrope nga Google Fonts. Parashikova se kërkesa e jashtme e fontit mund të ndikonte në qëndrueshmërinë e pamjes dhe kohën e paraqitjes.

## Matjet

| Versioni | Commit | Metrika | Matja 1 | Matja 2 | Matja 3 | Mediana |
| --- | --- | --- | --- | --- | --- | --- |
| Para | 6c51cd4f97b9aaf42028c8a797cb832bf8ee019d | CLS | 0.056 | 0.056 | 0.056 | **0.056** |
| Pas | d939225bce4afe8876a7519ca4c51d7407fbd52c | CLS | 0 | 0 | 0 | **0** |

LCP para: 2.434 s, 2.441 s, 2.357 s; mediana **2.434 s**. LCP pas: 1.659 s, 1.678 s, 1.689 s; mediana **1.678 s**. Raportet JSON nuk u ruajtën si skedarë dorëzimi.

## Ndryshimi

- Në app/globals.css hoqa importin e Google Fonts dhe përdora fontet e sistemit për tekstin, titujt dhe markën.
- Në matjet lokale CLS ra nga 0.056 në 0, ndërsa LCP u ul me 0.756 s. Rezultatet mund të ndryshojnë sipas pajisjes dhe mjedisit.
- Commit-i: https://github.com/suelabytyqi-hue/rideshare-mobile/commit/d939225bce4afe8876a7519ca4c51d7407fbd52c

## Rasti 1 · Lista mbërrin më shpejt

U auditua e njëjta adresë / para/pas. Filtrimi i qytetit dhe hapja e një udhëtimi të veçantë nuk u provuan në këtë seancë.

## Rasti 2 · Pamja mbetet e qëndrueshme

CLS ishte 0 në të tri matjet pas ndryshimit. Nuk u provua në pajisje fizike.

## Rasti 3 · Rezervimi dhe regresioni

Lint dhe build kaluan; serveri lokal u përgjigj me HTTP 200. Rrjedha reale e kërkesës/pranimit, ulja e vendeve, përsëritja e pranimit dhe privatësia me llogari tjetër nuk u provuan me Neon dhe dy llogari. Mos i konsidero këto prova të kaluara.

## Kufizimet dhe dorëzimi

Konfigurimi Neon nuk u vendos për testim lokal dhe përmbajtja e listës me udhëtime fiktive nuk u verifikua gjatë auditimit. Prandaj metrikat tregojnë ngarkimin e faqes lokale dhe nuk provojnë performancën e listës me të dhëna ose rrjedhën e rezervimit. Pas dorëzimit në formularin Java 13, shto këtu lidhjen e Issue-t.
