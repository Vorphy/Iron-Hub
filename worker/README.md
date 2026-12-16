# Statystyki graczy (własny serwer: Node + SQLite)

Odbiera anonimowe zdarzenia z gry (`src/persistence/telemetry.ts`) i zapisuje je w bazie SQLite na serwerze.
Zbieramy: losowy identyfikator przeglądarki, kod testera z linku, nazwę firmy, zdarzenie (`start`, `new_game`,
`playing` co 5 min), minuty grania, rozmiar mapy i wersję gry. **Bez adresu IP.** Gracz może wyłączyć wysyłanie
w Menu.

## Jak to działa

Od 16.12.2026 statystyki odbiera usługa `ironhub-stats` na serwerze (`serwer.mjs`), pod https://ironhub.jgd.waw.pl/stats/.
Logika jest w `src/index.ts` (dawny Cloudflare Worker, bez zmian), tabela w `schema.sql`. Adres odbiorcy jest wpisany
w `.github/workflows/deploy.yml` (`VITE_STATS_URL`). Bez tej zmiennej, np. w `npm run dev`, gra niczego nie wysyła.

Lokalnie (Node 22.18+): `ADMIN_TOKEN=test ALLOWED_ORIGINS=http://localhost:5173 node serwer.mjs`, a w głównym folderze
plik `.env.local` z `VITE_STATS_URL=http://localhost:8100/event`.

## Linki dla testerów

`https://ironhub.jgd.waw.pl/?tester=ania` – kod testera zapamiętuje się w przeglądarce, więc kolejne wejścia
bez parametru też trafią do „ania”.

## Podgląd

`https://ironhub.jgd.waw.pl/stats/summary?token=<ADMIN_TOKEN>` – tabela graczy: tester, firma, sesje,
czas grania, nowe gry, mapy, pierwsze i ostatnie wejście, wersja.

Hasło (`ADMIN_TOKEN`) jest na serwerze w `/etc/ironhub-stats.env`, surowe dane w `/var/lib/ironhub-stats/stats.sqlite`.
