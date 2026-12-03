# RideShare - Java 11 · Njoftimet personale

## Çfarë u ndërtua

Kur shoferi pronar pranon një kërkesë, serveri përditëson kërkesën dhe vendet dhe krijon njoftim për udhëtarin e asaj kërkese në të njëjtën komandë SQL. ID-ja e njoftimit dhe ID-ja e kërkesës ruhen në Neon. Kufizimi unik ndalon kopjet për të njëjtën përgjigje.

Njoftimet lexohen vetëm për profilin e sesionit. Lista rifreskohet çdo 5 sekonda; ngarkimi fillestar nuk shfaq alarm për historinë. ID-të e reja japin nga një toast gjatë sesionit. Hapja dërgon kërkesë te serveri, i cili kontrollon marrësin dhe ruan `lexuar_me` në mënyrë idempotente. Vetëm pas suksesit hapen detajet e udhëtimit dhe përditësohet numri i palexuar. Njoftimi mbetet në histori.

## Skedarët

- `schema-java11.sql` - migrimi për ID-të e kërkesave dhe tabelën e njoftimeve.
- `schema.sql` - skema e plotë për instalim të ri.
- `lib/requests.ts` dhe `lib/notifications.ts` - ruajtja, leximi dhe shënimi i leximit.
- `app/api/njoftimet/route.ts` dhe `app/api/njoftimet/[id]/lexo/route.ts` - endpoint-et e mbrojtura.
- `components/NotificationCenter.tsx` dhe `components/TopBar.tsx` - numri, lista, polling-u dhe toast-i.
- `components/TripDetails.tsx` - shfaqja e ID-së së kërkesës së hapur.

## Provat

### Rasti 1 - pranimi krijon njoftimin

- **Pritshmëria:** pranimi ruhet një herë; krijohet vetëm një njoftim për udhëtarin përkatës.
- **Rezultati teknik:** SQL-ja përdor ID-në e kërkesës së ndryshuar për marrësin dhe kufizim unik. Build/lint verifikojnë kodin; prova me dy llogari dhe databazën Neon duhet kryer në mjedisin me kredenciale.

### Rasti 2 - hapja dhe leximi

- **Pritshmëria:** njoftimi hap udhëtimin/kërkesën përkatëse; numri ulet pas konfirmimit nga serveri; historia mbetet.
- **Rezultati teknik:** POST-i kontrollon që marrësi i njoftimit dhe udhëtari i kërkesës janë profili i sesionit. Leximi i përsëritur nuk ndryshon kërkesën. Prova me sesion real dhe Neon nuk u krye këtu.

### Rasti 3 - rifreskimi dhe toast-et

- **Pritshmëria:** një përgjigje e re shfaqet pas polling-ut; leximet pasuese nuk krijojnë njoftim ose toast të dytë.
- **Rezultati teknik:** GET-i është vetëm-lexim, lista rifreskohet çdo 5 sekonda dhe ID-të e parë ngarkohen si histori. Testi me dy sesione dhe DevTools Offline duhet kryer manualisht.

## Migrimi dhe kufizimet

Ekzekuto `schema-java11.sql` në databazën Neon para testimit. Pa këtë migrim endpoint-et e njoftimeve nuk mund të përdorin tabelën e re. Nuk u krye testim real me dy llogari, Neon ose rilidhje offline në këtë ambient; Web Push është opsional dhe nuk është shtuar.

## Ndihma nga AI

AI ndihmoi në implementimin e skemës, endpoint-eve, ndërfaqes dhe raportit. Provat reale me llogaritë dhe databazën e përdoruesit nuk raportohen si të kryera.