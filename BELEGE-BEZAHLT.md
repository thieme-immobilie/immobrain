# Belege als bezahlte Ausgaben

Ab diesem Stand gelten neu hochgeladene Rechnungen, Fotos, ZIP-Inhalte und Belegimporte als vom Nutzer bereits bezahlt. Es ist keine zusätzliche Zahlungsmarkierung nötig. Bisherige lokale Belege im geöffneten Plan werden beim Laden ebenfalls auf bezahlt umgestellt; Beträge und Originaldateien bleiben erhalten. `paidAt` protokolliert die Bestätigung, keinen aus dem Beleg abgeleiteten Bankbuchungstag.

Zahlungsstatus-Badges, Umschalter und Zahlungsstatusfilter sind aus der Belegoberfläche entfernt. Beträge ohne Erkennung bleiben unabhängig davon ergänzbar. Doppelte Dateien werden weiterhin blockiert und als solche mit Verweis auf den vorhandenen Beleg gemeldet; es gibt keinen pauschalen Hinweis auf ausstehende Zahlung.

Einzelnes Entfernen bereinigt den sichtbaren Beleg und lokale Kopien desselben Belegs im selben Plan, auch wenn sie hinter einer Cloud-Fassung verborgen waren. Metadaten und Originaldateien werden zusammen aus IndexedDB entfernt. Cloud-Fassungen werden wie bisher beim Objekt ausgeblendet und der Cache verworfen. Die alte Uploadmeldung und Duplikatanzeige werden geleert. Der offene Dateiauswahldialog behält seine Kostenposition, damit direkt erneut hochgeladen werden kann.

„Alle Belege entfernen“ erfordert Bestätigung und entfernt sämtliche lokalen Metadaten/Dateien im geöffneten Plan sowie dessen sichtbare Cloud-Belege. Andere lokale Pläne und die Originaldateien in Drive bleiben bestehen. Zentrale Cloud-Belege sind objektbezogen und werden für dieses Objekt ausgeblendet. Die Löschfunktion ist während Upload, Import oder Analyse gesperrt.
