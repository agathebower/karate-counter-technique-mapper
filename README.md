# Karate Counter Technique Mapper (KCTM)

Angriff eingeben, passende Shotokan-Konter sehen: gruppiert nach Gürtelfarbe, sortiert nach dem kürzesten Weg zum Abschluss. Eine statische Seite ohne Build-Schritt und ohne externe Dienste.

Die Gürtelzuordnung folgt dem [Shotokan-Prüfungsprogramm (Mai 2024)](https://www.karate-hamburg.de/assets/downloads/w7e4a1412070e000d259ebc16ced1ee4/2024-05-13-shotokan.pdf). Abweichend davon heißt der Gürtel für den 5. und 4. Kyu hier Violettgurt statt Blaugurt. Die Kombinationen sind Vorschläge und kein Prüfungsstoff.

## Lokal starten

```sh
docker compose -f compose.local.yaml up --build
```

Danach läuft die Seite auf http://localhost:9091. Gebaut wird aus dem eigenen Ordner, lokale Änderungen sind also sofort dabei.

## Hinter Caddy betreiben

`compose.yaml` ist für einen Server gedacht, auf dem Caddy direkt installiert ist, also nicht in Docker läuft. Sie baut aus dem GitHub-Repo und öffnet Port 9091 nur auf `127.0.0.1`. Von außen ist der Container damit nur über Caddy erreichbar. Zum Betrieb reicht diese eine Datei, ein Klon des Repos ist nicht nötig.

Im Caddyfile, mit der eigenen Domain:

```
https://konter.example.com {
    encode zstd gzip
    header Strict-Transport-Security "max-age=31536000"
    reverse_proxy 127.0.0.1:9091
}
```

Caddy holt und erneuert das Zertifikat, beendet HTTPS und leitet HTTP auf HTTPS um. Zum Container geht es auf dem Server selbst über HTTP weiter, deshalb steht bei `reverse_proxy` kein `https://`. Caddy muss dafür von außen über Port 80 und 443 erreichbar sein, und die Domain muss auf den Server zeigen.

Container starten:

```sh
docker compose up -d
```

Danach das Caddyfile prüfen und Caddy neu laden:

```sh
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

Läuft Caddy stattdessen selbst in einem Container, entfällt `ports`. Dann brauchen beide Container ein gemeinsames Docker-Netz, und im Caddyfile steht `reverse_proxy kctm:9091`.

## Aktualisieren

```sh
docker compose up -d
```

## Aufbau

- `site/index.html`: Aufbau der Seite und alle Erklärungstexte.
- `site/style.css`: Gestaltung. Farben stehen oben als Variablen.
- `site/daten.js`: die Listen `A` (Angriffe mit ihren Kontern), `T` (Kontertechniken mit Gürtel, Herkunft und Beschreibung) und `B` (Gürtel). In einem Konter trennt ein Leerzeichen die Takte, `+` verbindet Gleichzeitiges, und `:j`, `:c` oder `:g` steht für jodan, chudan oder gedan.
- `site/app.js`: Suche, Filter, Sortierung und Anzeige.
- `site/fonts/`: Montserrat für den Text und Yuji Boku für die Kanji, lokal ausgeliefert, Lizenzen liegen bei. Yuji Boku enthält nur die sieben verwendeten Zeichen 松濤館空手技法.
- `site/img/`: Schriftzug, Tiger-Emblem, Hero-Bild, Symbole der Suchleiste, Papierstruktur und Pinselstriche.
- `Dockerfile`, `sws.toml`: Auslieferung mit [Static Web Server](https://static-web-server.net) auf Port 9091.

## Sicherheit

- Das Image enthält nur den Webserver und die Seite, keine Shell und keinen Paketmanager.
- Der Container läuft ohne Root-Rechte, ohne Linux-Capabilities und mit schreibgeschütztem Dateisystem.
- Die Content Security Policy verbietet der Seite, Daten von fremden Servern zu laden oder dorthin zu senden.
- Die Version ist samt Digest festgelegt. Updates des Webservers kommen deshalb nicht von selbst: Dafür Version und Digest im `Dockerfile` anheben.
