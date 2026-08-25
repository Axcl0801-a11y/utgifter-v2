# Fraktrater – dashboard

Internt dashboard for live fraktrater innen tørrlast, tank og container.
Dette er **Fase 1** (MVP med manuell datainnlegging) fra programmeringsplanen
i `Programmeringsplan: Live fraktrate-dashboard for maritim næring`.

Ingen automatisk skraping er implementert ennå (det er Fase 2/3 i planen) –
rater legges inn manuelt via `/admin`, med kilde og tidsstempel lagret på
hver rad for sporbarhet.

## Stack

- Next.js 16 (App Router) + TypeScript + Tailwind CSS
- Prisma + SQLite (dev). Bytt `datasource` i `prisma/schema.prisma` til
  `postgresql` og pek `DATABASE_URL` mot en Postgres(+TimescaleDB)-instans
  for produksjon, jf. arkitektur-seksjonen i planen.
- Recharts for historikk-graf

## Kom i gang

```bash
npm install
npm run db:seed   # oppretter grupper (Capesize, VLCC, Container – Asia-Europa, ...)
npm run dev
```

Åpne <http://localhost:3000> for dashboardet og
<http://localhost:3000/admin> for å legge inn rater.

## Datamodell

- **Group** – segment (f.eks. «Capesize»), kategori (tørrlast/tank/container),
  enhet, og `minValue`/`maxValue` for sanity-sjekk.
- **Source** – datakilde (manuell, skrapet, API), status og siste vellykkede
  henting.
- **Rate** – én rad per registrert rate: gruppe, verdi, valuta, kilde,
  `fetchedAt`, `validForDate`, og `flagged` (satt automatisk hvis verdien
  ligger utenfor gruppens min/maks-grense).
- **RateEdit** – logg for fremtidige manuelle korrigeringer (ikke bygget ut i
  UI ennå).

## API

- `GET /api/groups` – aktive grupper
- `GET /api/rates` (`?groupId=`) – gjeldende (siste) rate per gruppe
- `POST /api/rates` – registrer ny rate: `{ groupId, value, currency?, validForDate, sourceId? }`
  (samme endepunkt kan brukes av fremtidige automatiske kilde-adaptere, jf.
  Fase 2 i planen)
- `GET /api/rates/history?groupId=&days=` – historikk for graf

## Å legge til en ny gruppe eller kilde

Rediger `prisma/seed.ts` og kjør `npm run db:seed` på nytt (bruker `upsert`,
så eksisterende data overskrives ikke).

## Neste steg (jf. planens faseplan)

- Fase 2: første automatiserte kilde (SCFI/CCFI fra Shanghai Shipping
  Exchange) som skriver til samme `/api/rates`-endepunkt.
- Fase 3: flere adaptere, filtrering/sammenligning i frontend, CSV-eksport.
- Fase 4: polling i frontend, driftsstatus-dashboard, tilgangskontroll.
