# rideshare-mobile
Java 10: sinkronizimi i kërkesës dhe gjendjes së udhëtimit është i përshkruar në [java-10.md](./java-10.md).
Java 15: demonstrimi dhe raporti final janë në [java-15.md](./java-15.md); skenari i demon është në [demo-java-15.md](./demo-java-15.md).

## Nisja lokale

1. `npm ci`
2. Vendos lokalisht në `.env.local`: `DATABASE_URL`, `GITHUB_ID`, `GITHUB_SECRET`, `NEXTAUTH_SECRET` dhe, sipas ambientit, `NEXTAUTH_URL`.
3. `npm test`
4. `npm run build`
5. `npm run dev`

Aplikacioni hapet në adresën e shfaqur nga Next.js, zakonisht `http://localhost:3000`.

`.env.local` dhe skedarët `.env*` nuk publikohen. Zakonisht përdoren vetëm të dhëna fiktive për provat.