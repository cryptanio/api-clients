# Sandbox · v1

[English](../sandbox.md) · [简体中文](../zh-CN/sandbox.md) · [Español](../es/sandbox.md) · [Português](../pt/sandbox.md) · **Deutsch** · [Français](../fr/sandbox.md) · [Русский](../ru/sandbox.md) · [한국어](../ko/sandbox.md) · [日本語](../ja/sandbox.md)

[Startseite](../../README.de.md) · [Schnellstart](quick-start.md) · [API-Referenz](api.md) · [Beispiele](../../examples/README.de.md)

Live und Sandbox teilen API-Adresse und v1-Vertrag. Ein Testschlüssel wählt isolierte Testdaten. Der Antwortheader X-Cryptanio-Mode zeigt den Modus. Zuerst sandbox_v1 in health.capabilities prüfen; die Dokumentationsversion beweist keine Bereitstellung.

Mit Sandbox können Sie Adressen, Rechnungen, Ereignisse, Zustellungen, Benachrichtigungen und API-Schlüssel testen, ohne einen kostenpflichtigen Dienst zu buchen oder Kryptowährung zu senden. Pay und Abonnements sind in dieser Version nicht enthalten.

- Öffnen Sie [Sandbox in Account](https://account.cryptanio.com/payments?environment=sandbox) und wählen Sie ein Projekt. Im Arbeitsbereich eines Dienstes zeigt eine Schaltfläche rechts in der Projektleiste den aktuellen Modus. Öffnen Sie sie, um Live oder Sandbox zu wählen. Auf schmalen Bildschirmen bleiben Projekte und Bedienelemente in einer Zeile; scrollen Sie durch die Projekte oder öffnen Sie die Projektliste.
- Fügen Sie unter Adressen eine Testadresse hinzu. Erstellen Sie unter Rechnungen eine Testrechnung mit Netzwerk und Betrag.
- Bevor Sie eine Zahlung simulieren, öffnen Sie Benachrichtigungen und fügen Sie einen separaten Webhook hinzu oder aktivieren Sie ausdrücklich E-Mail oder Telegram. Live-Empfänger werden nicht übernommen. Testnachrichten werden an die von Ihnen gewählten echten Empfänger gesendet.
- Wählen Sie neben einer Adresse oder Rechnung Zahlung simulieren. Wenden Sie im selben geöffneten Dialog zuerst Zahlung ausstehend und dann Zahlung bestätigen an, um dieselbe Transaktion fortzusetzen. Wählen Sie Neue Zahlung für eine weitere, separate Überweisung. Prüfen Sie anschließend Ereignisse und Zustellungen.

Die 200 Rechnungen pro Tag sind ein Erstellungskontingent, kein Parallelitätslimit. Für denselben angefragten Betrag an einer Adresse sind höchstens 20 offene Rechnungen möglich. Der zurückgegebene Betrag kann um kleinste Einheiten abweichen; verwenden Sie den exakten Antwortbetrag. Das Schließen gibt den Platz frei; eine andere Testadresse verwendet einen eigenen Pool.

POST /v1/simulate benötigt einen Testschlüssel mit Schreibrecht, simulation-Berechtigung und Idempotency-Key. Genau invoice_id oder watch_id angeben. Für eine neue Zahlung transaction_id weglassen und die zurückgegebene ID für Bestätigung oder Widerruf aufbewahren. Eine Wiederholung behält Schlüssel und Body; der nächste Übergang bekommt einen neuen Schlüssel.

## Beispiele

Verwenden Sie einen Testschlüssel mit Rechnungszugriff und Simulationsrechten. Wählen Sie ein Netzwerk mit Testadresse im Projekt. Das Beispiel nutzt dessen native Währung. Benachrichtigungen können die in der Sandbox konfigurierten tatsächlichen Empfänger erreichen.

[Beispiele](../../examples/README.de.md)

Mit amount_raw Unterzahlung, Nachzahlung oder Überzahlung testen. Eine Testtransaktion behält Betrag und Asset. expire und late betreffen nur die ausgewählte Rechnung. Ablauf erzeugt kein Ereignis und keinen Webhook; verspätete Zahlungen folgen den normalen Annahmeregeln, deshalb invoice_status prüfen.

Webhooks nutzen HTTPS und das übliche Signaturformat mit eigenem Sandbox-Schlüssel. Empfänger werden ausdrücklich eingerichtet und nie von Live übernommen. Test-E-Mail und Telegram sind standardmäßig aus. Verlauf und Wiederholung bleiben in Sandbox. Eine Webhook-Wiederholung erzeugt keine weitere Zahlung.

Sandbox verbraucht kein Live-Guthaben oder Kontingent und fragt keine Blockchain- oder Kursdaten ab. Kontolimits: 2 Anfragen/s mit Burst 4, 100 aktive Adressen, 200 Rechnungen und 500 Ereignisse je UTC-Tag, 200 physische Zustellversuche je UTC-Tag. Pro Zustellung höchstens 3 Versuche; Ablauf nach 1 Stunde oder um das nächste UTC-Mitternacht, je nachdem, was früher liegt.

Beispieladressen haben normale Adressformate. Senden Sie kein echtes Geld dorthin. Sandbox bietet weder Wallet-Guthaben noch Zahlungs-QR oder Mainnet-Zahlungslink.

Testrechnungen, Ereignisse, Zustellungen und Szenarien bleiben 30 Tage gespeichert und können bei der nächsten Sandbox-Aktion entfernt werden. Aktive Testadressen bleiben, bis Sie sie entfernen.

Jede neue Zustellung reserviert alle 3 Versuche aus dem Tageskontingent von 200. Dadurch sind höchstens 66 neue Zustellungen je Konto und UTC-Tag möglich, auch bei Erfolg im ersten Versuch.

[Authentifizierung](authentication.md) · [Fehler und sichere Wiederholungen](errors.md) · [Netzwerke und Limits](limits.md) · [OpenAPI 3.1](../../openapi/openapi.json)
