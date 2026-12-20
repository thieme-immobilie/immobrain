const C=require('../dist/invoice-core.js'),assert=require('node:assert/strict');
for(const [text,amount] of [
 ['Artikel 12,00 €\nNetto 100,00 €\nMwSt. 19,00 €\nGesamtbetrag brutto 119,00 €',119],
 ['Total 100,00 € 19,00 € 119,00 €',119],
 ['SUMME EUR 9.49\nGEGEBEN VISA 9.49\nNETTO 7.97\nMWST 1.52',9.49],
 ['Endsumme in €\n66,93\nGegeben 100,00 €\nRückgeld 33,07 €',66.93],
 ['135,95 €\nEndbetrag Brutto',135.95],
 ['Summe Einzelpositionen Brutto 135,95 €\nEndbetrag Brutto',135.95],
 ['Rechnungsbetrag\nEUR\n1.234,56',1234.56],
 ['Gesamtpreis: 12 345,67 €',12345.67],
 ['Zahlbetrag 199, 80 €',199.80],
 ['Gesamtbetrag 120,00 € inkl. 19,16 € MwSt.',120],
 ['Rechnungsbetrag 100,00 €\nSkontozahlbetrag 98,00 €',100],
 ['19,00 % MwSt.\nBetrag: 0,00 €',0],
 ['Betrag: 432,32 €',432.32],
 ['Nur ein Betrag 88,99 €',88.99]
]){assert.equal(C.parse(text).total,amount,text)}
assert.equal(C.parse('Datum 20.12.2026\nRechnungsnummer 123456\nMwSt. 19,00 %').total,null);
assert.equal(C.parse('Netto 100,00 €\nMwSt. 19,00 €').total,null);
assert.equal(C.parse('Rechnungsbetrag -50,00 €').total,null);
assert.equal(C.parse('Position A 10,00 €\nPosition B 20,00 €').totalDetection.needsReview,true);
assert.equal(C.parse('Total 100,00 € 19,00 € 119,00 €').totalDetection.needsReview,false);
assert.equal(C.parse('Gesamtbetrag 119,00 €\nZu zahlen 59,00 €').totalDetection.needsReview,true);
console.log('Amount recognition: final/gross labels, tax table columns, adjacent lines, thousands/decimal formats, OCR spaces, price-only fallback, ambiguity flags and exclusion of dates/net/tax/change passed');
