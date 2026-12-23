# Karate Konter-Finder

Angriff eingeben, passende Shotokan-Konter sehen: gruppiert nach Gürtelfarbe, sortiert nach dem kürzesten Weg zum Abschluss. Eine statische Seite ohne Build-Schritt und ohne externe Dienste.

Die Gürtelzuordnung folgt dem [Shotokan-Prüfungsprogramm (Mai 2024)](https://www.karate-hamburg.de/assets/downloads/w7e4a1412070e000d259ebc16ced1ee4/2024-05-13-shotokan.pdf). Abweichend davon heißt der Gürtel für den 5. und 4. Kyu hier Violettgurt statt Blaugurt. Die Kombinationen sind Vorschläge und kein Prüfungsstoff.

## Lokal starten

```sh
docker compose -f compose.local.yaml up --build
```

Danach läuft die Seite auf http://localhost:9090. Gebaut wird aus dem eigenen Ordner, lokale Änderungen sind also sofort dabei.

## Hinter Caddy betreiben

`compose.yaml` ist für den Server gedacht. Sie baut direkt aus dem GitHub-Repo, veröffentlicht keinen Port und hängt den Container in das Docker-Netz von Caddy.

Den Namen dieses Netzes zeigt `docker network ls`. Heißt es nicht `caddy_default`, kommt der richtige Name in eine Datei `.env` neben `compose.yaml`:

```
CADDY_NETWORK=mein_netz
```

Wer alles in einer Compose-Datei haben will, kopiert nur den Dienst `kctm` ohne `networks` neben Caddy.

Im Caddyfile, mit der eigenen Domain:

```
https://konter.example.com {
    encode zstd gzip
    header Strict-Transport-Security "max-age=31536000"
    reverse_proxy kctm:9090
}
```

Caddy holt und erneuert das Zertifikat, beendet HTTPS und leitet HTTP auf HTTPS um. Zum Container geht es im internen Docker-Netz über HTTP weiter, deshalb steht bei `reverse_proxy` kein `https://`. Caddy muss dafür von außen über Port 80 und 443 erreichbar sein, und die Domain muss auf den Server zeigen.

Container starten:

```sh
docker compose up -d --build
```

Danach Caddy neu laden, im Ordner des Caddy-Setups (der Dienst heißt hier `caddy`):

```sh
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
