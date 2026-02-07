# Docházkový systém pro lesní školku

Webová aplikace pro správu docházky, omlouvání a náhrad v lesní školce.

## Funkcionality

### Pro administrátory
- Správa uživatelů (rodiče, děti, učitelé)
- Nastavení kapacity školky a pravidel
- Export vratek stravného do CSV

### Pro rodiče
- Online omlouvání dětí
- Správa náhrad za včasné omluvy
- Přehled docházky a zůstatku náhrad

### Pro učitele
- Evidence denní docházky
- Přehled přihlášených dětí

## Požadavky

- Node.js 18+ a npm
- PostgreSQL databáze
- Git

## Instalace a zprovoznění

### 1. Stažení projektu

```bash
cd skolka-dochazka
```

### 2. Instalace závislostí

```bash
npm install
```

### 3. Nastavení prostředí

Zkopírujte soubor `.env.example` na `.env` a upravte hodnoty:

```bash
cp .env.example .env
```

Upravte v souboru `.env`:
- `DATABASE_URL` - připojení k PostgreSQL databázi
- `NEXTAUTH_SECRET` - vygenerujte pomocí: `openssl rand -base64 32`

### 4. Inicializace databáze

```bash
# Vytvoření databázových tabulek
npx prisma db push

# Naplnění výchozími daty
npm run db:seed
```

### 5. Spuštění aplikace

```bash
# Vývojový režim
npm run dev

# Produkční build
npm run build
npm run start
```

Aplikace bude dostupná na: http://localhost:3000

## Výchozí přihlašovací údaje

Po inicializaci jsou vytvořeny tyto testovací účty:

**Administrátor:**
- Email: admin@skolka.cz
- Heslo: admin123

**Učitel/Průvodkyně:**
- Email: pruvodce@skolka.cz
- Heslo: teacher123

## Struktura projektu

```
skolka-dochazka/
├── src/
│   ├── app/              # Next.js App Router stránky
│   │   ├── admin/        # Administrátorské rozhraní
│   │   ├── parent/       # Rodičovské rozhraní
│   │   ├── teacher/      # Učitelské rozhraní
│   │   └── api/          # API endpointy
│   ├── components/       # React komponenty
│   ├── lib/             # Pomocné funkce a konfigurace
│   └── types/           # TypeScript typy
├── prisma/
│   ├── schema.prisma    # Databázové schéma
│   └── seed.js         # Inicializační data
└── public/             # Statické soubory
```

## Pravidla systému

### Omlouvání
- **Deadline:** 19:00 den předem (lze změnit v nastavení)
- **Včasná omluva:** Nárok na vratku stravného + kredit na náhradu
- **Pozdní omluva:** Bez nároku na vratku a náhradu

### Náhrady
- Vznikají za včasné omluvy
- Platí do konce školního roku
- Lze využít pokud je volná kapacita

### Kapacita
- Výchozí: 20 dětí/den (lze změnit v nastavení)
- Volná místa = Kapacita - Přihlášené děti + Omluvené děti

## Údržba

### Zálohování databáze

```bash
pg_dump DATABASE_URL > backup.sql
```

### Obnovení databáze

```bash
psql DATABASE_URL < backup.sql
```

### Aktualizace

```bash
git pull
npm install
npx prisma db push
npm run build
```

## Řešení problémů

### Aplikace se nespustí
- Zkontrolujte Node.js verzi: `node --version` (požadováno 18+)
- Zkontrolujte připojení k databázi
- Ověřte správnost `.env` souboru

### Chyba při přihlášení
- Zkontrolujte NEXTAUTH_SECRET v `.env`
- Ověřte, že databáze obsahuje uživatele

### Databázové chyby
- Spusťte `npx prisma db push` pro synchronizaci schématu
- Zkontrolujte DATABASE_URL v `.env`

## Bezpečnost

- Pravidelně aktualizujte závislosti: `npm update`
- Používejte silná hesla
- Zálohujte databázi
- HTTPS je doporučeno pro produkci

## Licence

Tento projekt je vytvořen pro lesní školku Hájenka.