# Belegte Kosten im Renovierungsplaner

Die bisherige Maßnahmenbudget-Kachel zeigt jetzt „Kaufnebenkosten gezahlt“. Das interne Fix-und-Flip-Budget und die Projektkosten-Prognose bleiben bestehen. Erfasste Zahlungen ersetzen keine Planpositionen und werden nicht nochmals zur Prognose addiert.

Renovierungszahlungen werden getrennt nach Materialien und Dienstleistungen ausgewiesen. Kaufnebenkosten zählen separat. Bereits bestehende Belege ohne Kostenart bleiben als „Noch nicht zugeordnet“ sichtbar und behalten ihren Zahlungsstatus. Doppelbelege können beim Prüfen explizit aus Summen ausgeschlossen werden.

Unter Rechnungen können Belege ohne To-do-Zuordnung für den gespeicherten Plan hochgeladen werden. Neue Dateien bleiben zunächst ausstehend. Die Kostenart ist im Prüfdialog änderbar.

Geprüfte private Belegdaten lassen sich als JSON importieren: `format: immobrain-invoices-v1`, `invoices: [...]`. Felder pro Beleg: supplier, invoiceNumber, date (ISO), total (Brutto), category (materials/services/purchase), status (paid/pending), optional sourceUrl (Drive-Dateilink), fileName, paymentNote. Vor dem Import werden Plan, Anzahl und bezahlte Belege bestätigt. Maximal 100 Belege / 2 MB; die Speicherung erfolgt atomar im lokalen IndexedDB. Der Import überspringt denselben Drive-Link oder dieselbe Belegnummer beim selben Lieferanten im gleichen Plan. Der Betrag allein ist kein Duplikatmerkmal. Bestehende Datensätze werden nicht überschrieben; abweichende Dokumente zu einem Einkauf bitte im Prüfdialog als Doppelbeleg markieren.

Importierte Metadaten verlinken das Drive-Original. Es erfolgt kein Hintergrundzugriff auf Drive und keine automatische Dateikopie. Private Belegdateien, Beträge und Importdateien gehören nicht in dieses öffentliche Repository. Browserdaten und Originalbelege separat sichern.

## Geschützte Objektbelege

`immobrain_property_invoices` speichert geprüfte Metadaten unter `user_id` und einem Objekt-Schlüssel aus PLZ und normalisierter Straße/Hausnummer. Die Originalbelege bleiben in Drive. RLS erlaubt nur dem Eigentümer Lesen und Aktualisieren der Metadaten. Anonyme Nutzer haben keinen Tabellenzugriff. Der Browser verwendet ausschließlich den vorhandenen Publishable Key und die bestehende ImmoBrain-Anmeldung, keinen Service-Schlüssel.

Beim Öffnen des Plans werden dessen Objektbelege automatisch geladen. Eine Straße mit Hausnummer muss exakt passen; eine bekannte PLZ muss ebenfalls passen. Ohne PLZ muss die Adresse unter den eigenen Belegen eindeutig sein. Andere Immobilien bekommen keine fremden Beträge. Bei fehlender Anmeldung oder Verbindungsfehler werden fehlende Beträge als „Nicht geladen“ angezeigt, statt irreführend mit Null.

Cloud-Datensätze bleiben getrennt von lokal hochgeladenen Dateien. Gleiche Quellen oder Lieferanten-/Belegnummern im aktuellen Plan werden nur einmal angezeigt und gezählt; die Cloud-Fassung ist maßgeblich. Cloud-Belege können in ihrer Kostenart/Zahlung korrigiert und wiederherstellbar ausgeblendet werden. Cache nur im Arbeitsspeicher, maximal 30 Sekunden, an die Konto-ID gebunden. Der Aktualisieren-Button verwirft den Cache. Schema-Datei enthält keine privaten Belege. Private Belegwerte dürfen nur nach ausdrücklicher Freigabe über die geschützte Datenverbindung hinterlegt werden.

Fehlende Belege können als vom Nutzer bestätigte Zahlung (`missingDocument: true`) geführt werden. Es wird kein Zahlungsdatum oder Bescheidkennzeichen erfunden. Die Oberfläche zeigt „Beleg fehlt“, ohne einen nicht vorhandenen Download anzubieten.
