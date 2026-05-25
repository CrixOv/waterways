# WaterWays 🚤

Mobilní navigační aplikace pro plavbu po vodních cestách. Zobrazuje mapu vodních cest, hloubky vody, parametry mostů a plavebních komor. Umožňuje plánování trasy A→B s kontrolou průjezdnosti pro vaše plavidlo.

**Platformy:** iOS 16+ · Android API 26+  
**Stack:** React Native · Expo SDK 52 · TypeScript · Mapbox · Zustand · TanStack Query

---

## Rychlý start

### 1. Prerekvizity

- Node.js 20+
- Expo CLI: `npm install -g expo-cli`
- EAS CLI: `npm install -g eas-cli`
- Účet na [mapbox.com](https://mapbox.com) (zdarma pro vývoj)

### 2. Instalace

```bash
git clone <repo-url>
cd waterways
npm install
```

### 3. Konfigurace prostředí

```bash
cp .env.example .env
```

Vyplňte v `.env`:

```
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=pk.xxxx   # veřejný token z Mapbox Dashboard
MAPBOX_DOWNLOADS_TOKEN=sk.xxxx            # download token (Settings → Access Tokens)
```

> **Pozor:** `MAPBOX_DOWNLOADS_TOKEN` je potřeba pro stažení nativních Mapbox SDK
> při prvním `expo prebuild` nebo `eas build`. Nikdy ho necommitujte do gitu.

### 4. Spuštění ve vývojovém režimu

```bash
# Expo Go / Development build
npx expo start

# iOS simulátor
npx expo run:ios

# Android emulátor
npx expo run:android
```

> **Poznámka:** Mapbox vyžaduje development build (`expo run:*`), nefunguje v Expo Go.

### 5. Testy

```bash
npm test                  # všechny testy
npm run test:watch        # watch mód
npm run test:coverage     # pokrytí kódu
```

### 6. Build pro distribuci

```bash
# Preview build (interní testování)
eas build --platform all --profile preview

# Production build
eas build --platform all --profile production
```

---

## Architektura

```
waterways/
├── app/                        # Expo Router – vstupní body obrazovek
│   ├── (tabs)/                 # Bottom tab navigátor
│   │   ├── index.tsx           # → MapScreen
│   │   ├── route.tsx           # → RouteScreen
│   │   └── settings.tsx        # → SettingsScreen
│   ├── modals/
│   │   ├── bridge-detail.tsx   # Modal – detail mostu
│   │   └── lock-detail.tsx     # Modal – detail komory
│   └── _layout.tsx             # Root layout (QueryClient, GestureHandler)
│
└── src/
    ├── api/                    # API vrstva
    │   ├── overpassClient.ts   # Overpass API HTTP klient
    │   ├── overpassQueries.ts  # Overpass QL query buildery
    │   ├── osmParsers.ts       # OSM → doménové typy
    │   ├── endpoints/          # fetchWaterways, fetchBridges, fetchLocks, planRoute
    │   └── hooks/              # TanStack Query hooks
    │
    ├── components/
    │   ├── ui/                 # Button, Input, Badge, InfoRow, Feedback
    │   ├── layout/             # ScreenContainer, ScreenHeader
    │   └── common/             # BridgeDetailCard, LockDetailCard, RouteWarningItem
    │
    ├── constants/              # Barvy, Mapbox styly, MMKV klíče, výchozí hodnoty
    ├── domain/
    │   ├── types/              # TypeScript rozhraní (Vessel, Bridge, Lock, Route, ...)
    │   ├── schemas/            # Zod schémata (vessel form, OSM API odpovědi)
    │   └── utils/              # Clearance výpočty, geo utility, formátování, OSM parsery
    │
    ├── hooks/                  # useLocation (GPS), useMapBbox
    ├── i18n/                   # cs.ts, en.ts, index.ts, useTranslation hook
    ├── screens/
    │   ├── map/                # MapScreen + Mapbox vrstvy, NavigationOverlay
    │   ├── route/              # RouteScreen + CoordinateInput, RouteSummaryCard
    │   └── settings/           # SettingsScreen + VesselForm
    └── store/                  # Zustand stores (vessel, map, route, settings)
```

---

## Klíčové funkce

| Funkce | Implementace |
|--------|-------------|
| Mapa vodních cest | Mapbox GeoJSON vrstvy, OSM Overpass API |
| Hloubky vody | OSM `seamark:sounding:depth`, barevné body dle ponoru lodi |
| Parametry mostů | Průjezdná výška/šířka, kontrola vůči parametrům lodi |
| Plavební komory | Rozměry, provozní doba, telefon, přímé volání |
| Parametry lodi | Výška, šířka, ponor, délka, rychlost – MMKV persistece |
| Plánování trasy | A→B podél vodních cest, varování na trase |
| Navigace | Turn-by-turn, ETA, zbývající čas/vzdálenost, off-route detekce |
| i18n | Čeština + angličtina, auto-detekce systémového jazyka |
| Offline cache | TanStack Query (30 min – 1 hod), MMKV pro nastavení |

---

## Datové zdroje

- **Vodní cesty, mosty, komory:** [OpenStreetMap](https://openstreetmap.org) via [Overpass API](https://overpass-api.de)
- **Hloubky:** OSM `seamark:*` tagy (sondáže z lodní komunity)
- **Mapy:** [Mapbox](https://mapbox.com) (navigation, satellite, outdoors)

---

## Konfigurace Mapbox tokenů

Aplikace potřebuje **dva** Mapbox tokeny:

| Token | Účel | Prefix |
|-------|------|--------|
| Public access token | Zobrazení mapy za běhu | `pk.` |
| Downloads token | Stažení nativního SDK při buildu | `sk.` |

Oba získáte na [account.mapbox.com](https://account.mapbox.com).

---

## Testování

Projekt obsahuje **97 souborů**, **16 testovacích souborů**, **100+ test cases**:

```
src/__tests__/
├── api/          # osmParsers, overpassQueries
├── components/   # Button, BridgeDetailCard
├── domain/       # clearance.utils, geo.utils, osm.utils, format.utils
├── screens/      # RouteScreen, SettingsScreen, VesselForm,
│                 # NavigationOverlay, LayerFilterPanel
└── store/        # vessel.store, map.store, route.store
```

---

## Doporučení pro produkci

1. **Routing engine** – `planRoute()` používá zjednodušený greedy algoritmus. Pro přesné routování po vodních cestách zvažte vlastní backend s [OSRM](https://project-osrm.org/) nebo [pgRouting](https://pgrouting.org/).

2. **Overpass API** – Veřejná instance má rate limiting. Pro produkci nasaďte vlastní instanci nebo použijte cache proxy.

3. **Offline mapy** – Implementujte Mapbox offline tiles pro plavbu v oblastech bez signálu.

4. **Push notifikace** – Přidejte upozornění na blížící se komoru nebo nízký most přes `expo-notifications`.

5. **Background location** – Pro navigaci se zamčenou obrazovkou je potřeba `ACCESS_BACKGROUND_LOCATION` (Android) a `NSLocationAlwaysUsageDescription` (iOS) – oprávnění jsou připravena v `app.json`.
