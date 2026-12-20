# RideShare — Java 14

## Çfarë ndërtova

Shtova një skript testues dhe një funksion të izoluar që llogarit vendimin e serverit për pranimin e një kërkese: autorizimi i shoferit pronar, disponueshmëria e vendeve dhe gjendja e kërkesës. Të njëjtin funksion e përdor rruga `POST /api/udhetimet/[id]/gjendja`, bashkë me kontrollin atomik ekzistues në `lib/requests.ts`.

## Prova 1 — Testet dhe ndërtimi

U ekzekutua `npm ci`, pastaj u shtua `npm test`, `npm run lint` dhe `npm run build`. Rezultati i testit ishte kalues. Lint-i kaloi. Build-i u ndal me gabimin: Node.js v18.12.1 nuk plotëson minimumin e Next.js (`^18.18.0 || ^19.8.0 || >=20.0.0`).

| Rasti | Gjendja dhe veprimi | Pritshmëria | Rezultati real pas rileximit | Niveli i provës |
| --- | --- | --- | --- | --- |
| 1 · Pranimi i vlefshëm | Dritoni, 1 vend, kërkesë në pritje | Pranimi lejohen dhe vendet bëhen 0 | Funksioni kthen `allowed: true`, `status: 200`, `remainingSeats: 0` | Test i automatizuar |
| 2 · Vendi i fundit është zënë | Dritoni, 0 vende, kërkesë në pritje | `409 Conflict`; vendet mbeten 0 | Funksioni kthen `allowed: false`, `status: 409`, `remainingSeats: 0` | Test i automatizuar |
| 3 · Shoferi tjetër nuk ka leje | Beni vepron në U7 të Dritonit, 1 vend | `403 Forbidden`; vendet mbeten 1 | Funksioni kthen `allowed: false`, `status: 403`, `remainingSeats: 1` | Test i automatizuar |

Gabimi i përkohshëm i testimit që u gjet ishte se skriptet fillimisht përdornin globin `tests/*.test.mjs`, i cili në Windows/NPM nuk zgjerohej nga kabina e komandës. Skriptin e zëvendësova me rrugën të qartë `tests/pranim.test.mjs`.

Kontrolli para publikimit është manual për këtë ambient, sepse projektet nuk është ruajtur ende si repository Git dhe nuk ka Actions të konfiguruar. Sha dhe Actions: të paplotësuara sepse `.git` nuk ekziston në dosjen e punës.

## Prova 2 — Demonstrimi publik

Adresa publike Vercel: nuk u publikuar në këtë seancë.

Commit-i i publikuar, pajisja dhe shfletuesi: nuk u plotësuan sepse nuk ka repository Git ose kredenciale të konfigurimit publik në këtë ambient.

Provën e telefonit me dy sesione nuk e raportoj si të kryer; kërkohet demoja reale me Vercel dhe dy llogari fiktive.

## Prova 3 — Udhëzimet në README

Udhëzimet e nisjes janë në [README.md](./README.md). Projektin instalohet me `npm ci`, testohet me `npm test`, ndërtohet me `npm run build` dhe nisët me `npm run dev`. Emrat e variablave janë `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` dhe `NEXTAUTH_URL`; vlerat private nuk ruhen në këtë skedar.

## Kufizimet dhe hapi i ardhshëm

- Build-i lokal nuk u krye me Node v18.12.1; hapi i ardhshëm është përdorimi i Node 20/22.
- Testet janë testime të funksionit të vendimit dhe nuk lidhen ende me Neon.
- Nuk u provua demoja reale me dy sesione ose me një vendazim paralel.
- Nuk u konfigurua adresë Vercel, `.env.local` e prodhimit, repository Git ose GitHub Actions.

Prova finale duhet të përdorë Node të përputhshëm, `.env.local` dhe një bazë të veçantë Neon me të dhëna fiktive, më pas verifikimin me dy sesione dhe adresën publike.

## Përdorimi i AI

Përdora Copilot për të izoluar rregullin e pranimit, për të shtuar tre prova të automatizuara, për të korrigjuar skriptin e testit dhe për të përgatitur këtë raport. Verifikova vetë ndryshimet në kod, ekzekutova testet dhe lint-in dhe nuk raportoj si të kaluara build-in, Neon-in, telefonin, Vercel-in dhe CI-në.
