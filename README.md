# Karate Konter-Finder

Angriff eingeben, passende Shotokan-Konter sehen: gruppiert nach Gürtelfarbe, sortiert nach dem kürzesten Weg zum Abschluss. Eine statische Seite ohne Build-Schritt und ohne externe Dienste.

Die Gürtelzuordnung folgt dem [Shotokan-Prüfungsprogramm (Mai 2024)](https://www.karate-hamburg.de/assets/downloads/w7e4a1412070e000d259ebc16ced1ee4/2024-05-13-shotokan.pdf). Die Kombinationen sind Vorschläge und kein Prüfungsstoff.

## Lokal starten

```sh
docker compose up --build
```

Danach läuft die Seite auf http://localhost:9090.

## Hinter Caddy betreiben

Diesen Dienst in die vorhandene Compose-Datei neben Caddy eintragen. Ein `ports`-Eintrag ist nicht nötig, Caddy erreicht den Container über das gemeinsame Docker-Netz.

```yaml
services:
  kctm:
    build: https://github.com/agathebower/karate-counter-technique-mapper.git#main
    restart: unless-stopped
    read_only: true
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true
```

`build` kann auch auf einen lokalen Klon zeigen, zum Beispiel `build: ./karate-counter-technique-mapper`. `build: .` funktioniert nur, wenn die Compose-Datei im selben Ordner wie das `Dockerfile` liegt.

Caddy findet `kctm` nur, wenn beide im selben Docker-Netz sind. In einer gemeinsamen Compose-Datei ohne eigene `networks` ist das automatisch so. Läuft Caddy in einem anderen Compose-Projekt, bekommt `kctm` zusätzlich dessen Netz (den Namen zeigt `docker network ls`):

```yaml
services:
  kctm:
    networks:
      - caddy

networks:
  caddy:
    external: true
    name: caddy_default
```

Im Caddyfile, mit der eigenen Domain:

```
https://konter.example.com {
    encode zstd gzip
    header Strict-Transport-Security "max-age=31536000"
    reverse_proxy kctm:9090
}
```

Caddy holt und erneuert das Zertifikat, beendet HTTPS und leitet HTTP auf HTTPS um. Zum Container geht es im internen Docker-Netz über HTTP weiter, deshalb steht bei `reverse_proxy` kein `https://`. Caddy muss dafür von außen über Port 80 und 443 erreichbar sein, und die Domain muss auf den Server zeigen.

Starten und Caddy neu laden (der Dienst heißt hier `caddy`):

```sh
docker compose up -d --build kctm
docker compose exec caddy caddy reload --config /etc/caddy/Caddyfile
```

## Aktualisieren

```sh
docker compose build --pull --no-cache kctm
docker compose up -d kctm
```

## Aufbau

- `site/index.html`: die ganze App. Angriffe und Konter stehen in den Listen `A` (Angriffe), `T` (Techniken) und `B` (Gürtel).
- `site/fonts/`: Zen Kaku Gothic New, lokal ausgeliefert, Lizenz liegt bei.
- `Dockerfile`, `sws.toml`: Auslieferung mit [Static Web Server](https://static-web-server.net) auf Port 9090.

## Sicherheit

- Das Image enthält nur den Webserver und die Seite, keine Shell und keinen Paketmanager.
- Der Container läuft ohne Root-Rechte, ohne Linux-Capabilities und mit schreibgeschütztem Dateisystem.
- Die Content Security Policy verbietet der Seite, Daten von fremden Servern zu laden oder dorthin zu senden.
- Die Version ist samt Digest festgelegt. Updates des Webservers kommen deshalb nicht von selbst: Dafür Version und Digest im `Dockerfile` anheben.
