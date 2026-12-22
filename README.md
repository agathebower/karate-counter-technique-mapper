# Karate Konter-Finder

Angriff eingeben, passende Shotokan-Konter sehen: gruppiert nach Gürtelfarbe, sortiert nach dem kürzesten Weg zum Abschluss. Eine statische Seite ohne Build-Schritt und ohne externe Dienste.

Die Gürtelzuordnung folgt dem [Shotokan-Prüfungsprogramm (Mai 2024)](https://www.karate-hamburg.de/assets/downloads/w7e4a1412070e000d259ebc16ced1ee4/2024-05-13-shotokan.pdf). Die Kombinationen sind Vorschläge und kein Prüfungsstoff.

## Lokal starten

```sh
docker compose up --build
```

Danach läuft die Seite auf http://localhost:8080.

## Hinter Caddy betreiben

Diesen Dienst in die vorhandene Compose-Datei neben Caddy eintragen. Ein `ports`-Eintrag ist nicht nötig, Caddy erreicht den Container über das gemeinsame Docker-Netz.

```yaml
services:
  konter-finder:
    build: https://github.com/agathebower/karate-counter-technique-mapper.git#main
    restart: unless-stopped
    read_only: true
    tmpfs:
      - /tmp
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
```

Hat Caddy in der Compose-Datei eigene `networks`, braucht `konter-finder` dasselbe Netz.

Im Caddyfile, mit der eigenen Domain:

```
konter.example.com {
    encode zstd gzip
    reverse_proxy konter-finder:8080
}
```

Starten und Caddy neu laden (der Dienst heißt hier `caddy`):

```sh
docker compose up -d --build konter-finder
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

## Aktualisieren

```sh
docker compose build --pull --no-cache konter-finder
docker compose up -d konter-finder
```

## Aufbau

- `site/index.html`: die ganze App. Angriffe und Konter stehen in den Listen `A` (Angriffe), `T` (Techniken) und `B` (Gürtel).
- `site/fonts/`: Zen Kaku Gothic New, lokal ausgeliefert, Lizenz liegt bei.
- `nginx.conf`, `Dockerfile`: Auslieferung auf Port 8080 ohne Root-Rechte.
