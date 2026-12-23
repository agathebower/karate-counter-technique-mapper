# Static Web Server: ein einzelnes Rust-Programm in einem leeren Image,
# ohne Shell, Paketmanager oder weitere Systemprogramme.
# Der Digest legt genau dieses geprüfte Image fest (amd64 und arm64).
FROM joseluisq/static-web-server:2.44.4@sha256:9816c7236b4ff2b591f0866870943efd56887803bf6fd4e7d7195790933b58d9

COPY sws.toml /sws.toml
COPY site/ /public/

USER 65532:65532
EXPOSE 9091

CMD ["--config-file", "/sws.toml"]
