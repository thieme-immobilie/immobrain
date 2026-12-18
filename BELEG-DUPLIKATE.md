# Doppelte Belege beim Upload

Die Prüfung gilt im geöffneten Renovierungsplan, auch über mehrere Kostenpositionen hinweg. Gleiche SHA-256-Dateiinhalte werden vor dem Auslesen blockiert, unabhängig vom Dateinamen. Das gilt auch für Belege aus ZIP-Archiven und innerhalb desselben Sammeluploads.

Nach lokalem Auslesen wird zusätzlich die Rechnungsidentität verglichen: gleiche Rechnungsnummer und gleicher Lieferant oder gleiche erkannte USt-ID. Widersprüchliche vorhandene Datums- oder Bruttobetragsangaben verhindern diese automatische Zuordnung. Gleiche Beträge allein sind kein Duplikatmerkmal. Generische Seitenüberschriften werden nicht als Lieferantenidentität gewertet.

Beim Hochladen neu erkannte Duplikate werden aus dem lokalen Beleg-/Dateispeicher entfernt, bevor sie zur Übernahme angeboten werden. Bestehende Belege und Zahlungsstatus bleiben erhalten. Die Uploadübersicht nennt Dateiname, Erkennungsgrund und den vorhandenen Beleg mit einem Prüfbutton. Erneutes Auslesen bestehender Belege löscht diese nicht automatisch.

OCR kann Rechnungsnummern oder Lieferanten übersehen. Abweichende Kopien ohne zuverlässig erkannte Identität sind deshalb nicht sicher erkennbar. Nicht zugängliche Cloud-Belege können nicht verglichen werden. Manuelle Kennzeichnung als Doppelbeleg bleibt im Prüfdialog verfügbar.
