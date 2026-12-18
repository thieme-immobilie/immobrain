var InvoiceCore=(()=>{
function number(value){if(typeof value==='number')return Number.isFinite(value)?value:null;let s=String(value??'').replace(/[€\s]/g,'').trim();if(!s)return null;if(s.includes(','))s=s.replaceAll('.','').replace(',','.');const n=Number(s);return Number.isFinite(n)&&n>=0?n:null}
function parse(text){const lines=String(text).split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),positions=[],money='([0-9]+(?:[.][0-9]{3})*(?:,[0-9]{2})|[0-9]+[.][0-9]{2})',pattern=new RegExp('^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*(Stk\\.?|Stück|m²|m2|m|kg|l|Liter|Std\\.?|h|Pauschale|pauschal|Pack\\.?|Set|Eimer)\\s+'+money+'(?:\\s+(?:€|EUR))?(?:\\s+'+money+')?','i');for(const line of lines){const m=line.match(pattern);if(m&&!/gesamt|summe|mwst|mehrwertsteuer/i.test(m[1]))positions.push({label:m[1].replace(/^\d+[.)]?\s+/,''),qty:number(m[2]),unit:m[3],unitPrice:number(m[4]),basis:'unknown',vat:null})}let total=null;for(const line of lines){if(/rechnungsbetrag|gesamtbetrag|zahlbetrag|bruttobetrag|endsumme/i.test(line)){const matches=[...line.matchAll(new RegExp(money,'g'))];if(matches.length)total=number(matches.at(-1)[0])}}const joined=lines.join('\n'),invoiceNumber=joined.match(/Rechnung(?:snummer|s-Nr\.?|[-\s]*Nr\.?|s-Nr\.?)[\s:]*([A-Z0-9][A-Z0-9_./-]{1,60})/i)?.[1]||'',d=joined.match(/Rechnungsdatum\s*:?\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/i),date=d?d[3]+'-'+d[2].padStart(2,'0')+'-'+d[1].padStart(2,'0'):'';const identity=invoiceIdentity(joined);return {supplier:identity.supplier||lines[0]?.slice(0,200)||'',invoiceNumber:identity.invoiceNumber||invoiceNumber,issuerId:identity.issuerId,date,total,positions}}
function invoiceIdentity(text){const lines=String(text||'').split(/\r?\n/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean),joined=lines.join('\n'),issuerId=joined.match(/(?:USt[.\s-]*(?:Id[.\s-]*(?:Nr\.?)?|Identifikationsnummer)[.\s:-]*)([A-Z]{2}\s*\d{9,12})/i)?.[1]?.replace(/[\s-]/g,'').toUpperCase()||'';
 const invoiceNumber=joined.match(/(?:Rechnungs(?:nummer|nr\.?|[-\s]*Nr\.?)|Rechnung(?:\s+Nr\.?)?)\s*:?\s+([A-Z0-9][A-Z0-9_./-]{1,60})/i)?.[1]||'';
 const supplier=lines.find(x=>/[a-zäöü]/i.test(x)&&!/^seite\s+\d|^(?:rechnung|rechnungsnummer|rechnungsnr|datum|kundenbeleg|kundennummer|lieferdatum)\b/i.test(x))||'';
 return {supplier:supplier.slice(0,200),invoiceNumber:/\d/.test(invoiceNumber)?invoiceNumber:'',issuerId};
}
function duplicateMatch(candidate,others){const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim(),num=s=>norm(s).replace(/\s/g,''),validSupplier=s=>/[a-zäöü]/i.test(s)&&!/^seite\s+\d|^(?:rechnung|kundenbeleg|datum|unbekannt)$/i.test(s);
 for(const invoice of others){if(invoice.id===candidate.id||!candidate.planId||invoice.planId!==candidate.planId)continue;
 if(candidate.hash&&candidate.hash===invoice.hash)return {invoice,reason:'Identische Datei – auch bei anderem Dateinamen'};
 if(candidate.sourceUrl&&candidate.sourceUrl===invoice.sourceUrl)return {invoice,reason:'Derselbe Originalbeleg ist bereits hinterlegt'};
 const a=num(candidate.invoiceNumber),b=num(invoice.invoiceNumber);if(!a||a!==b||!/\d/.test(a))continue;
 const issuer=candidate.issuerId&&invoice.issuerId&&num(candidate.issuerId)===num(invoice.issuerId),supplier=validSupplier(norm(candidate.supplier))&&norm(candidate.supplier)===norm(invoice.supplier);if(!issuer&&!supplier)continue;
 if(candidate.date&&invoice.date&&candidate.date!==invoice.date)continue;
 const x=number(candidate.total),y=number(invoice.total);if(x!==null&&y!==null&&Math.round(x*100)!==Math.round(y*100))continue;
 return {invoice,reason:'Lieferant und Rechnungsnummer stimmen überein'};
 }return null;
}
function applyValues(position){const qty=number(position.qty),unitPrice=number(position.unitPrice),vat=number(position.vat);if(!qty||unitPrice===null)throw Error('Bitte eine positive Menge und einen gültigen Preis angeben.');if(!['gross','net'].includes(position.basis))throw Error('Bitte bestätigen, ob der Einzelpreis brutto oder netto ist.');if(position.basis==='net'&&(vat===null||vat>100))throw Error('Bitte den Umsatzsteuersatz für den Nettopreis angeben.');return {qty,unit:String(position.unit||'Stk.').slice(0,30),unitPrice:Math.round(unitPrice*(position.basis==='net'?1+vat/100:1)*100)/100}}
function ledger(invoices,planId){
 const result={materials:0,services:0,purchase:0,unassigned:0,billed:0,paid:0,excluded:0,unknown:0};
 for(const x of invoices.filter(x=>planId&&x.planId===planId)){
  if(x.excluded){result.excluded++;continue}
  const amount=number(x.total);if(amount===null||amount<0){result.unknown++;continue}
  const cents=Math.round(amount*100);result.billed+=cents;
  if(x.status==='paid'){result.paid+=cents;result[x.category==='purchase'?'purchase':x.category==='services'?'services':x.category==='materials'?'materials':'unassigned']+=cents}
 }
 for(const key of ['materials','services','purchase','unassigned','billed','paid'])result[key]/=100;
 return result;
}
function importRows(data){
 if(data?.format!=='immobrain-invoices-v1'||!Array.isArray(data.invoices)||data.invoices.length>100)throw Error('Keine gültige Belegdaten-Datei (maximal 100 Belege).');
 return data.invoices.map(x=>{
  const total=number(x.total);if(total===null||total<0||total>1e9)throw Error('Ungültiger Rechnungsbetrag.');
  const sourceUrl=String(x.sourceUrl||'');if(sourceUrl&&!/^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+(?:\/view)?$/.test(sourceUrl))throw Error('Ungültiger Drive-Beleglink.');
  const missingDocument=x.missingDocument===true,entryKey=String(x.entryKey||'').trim().slice(0,200);const date=String(x.date||'');if(!(missingDocument&&!date)&&!/^\d{4}-\d{2}-\d{2}$/.test(date))throw Error('Ungültiges Belegdatum.');
  const supplier=String(x.supplier||'').trim().slice(0,200),invoiceNumber=String(x.invoiceNumber||'').trim().slice(0,100);if(!supplier||(!invoiceNumber&&!(missingDocument&&entryKey)))throw Error('Lieferant und Belegnummer fehlen.');
  return {supplier,invoiceNumber,date,total,sourceUrl,missingDocument,entryKey,fileName:String(x.fileName||supplier+' '+invoiceNumber).slice(0,200),category:['materials','services','purchase'].includes(x.category)?x.category:'materials',status:x.status==='paid'?'paid':'pending',paymentNote:String(x.paymentNote||'').slice(0,1000)};
 });
}
function sameInvoice(a,b){return !!(a.entryKey&&b.entryKey&&a.entryKey===b.entryKey)||!!(a.sourceUrl&&a.sourceUrl===b.sourceUrl)||!!(a.supplier&&a.invoiceNumber&&b.supplier&&b.invoiceNumber&&a.supplier.trim().toLowerCase()===b.supplier.trim().toLowerCase()&&a.invoiceNumber.trim().toLowerCase()===b.invoiceNumber.trim().toLowerCase())}
return {number,parse,applyValues,ledger,importRows,sameInvoice,invoiceIdentity,duplicateMatch};})();
if(typeof module!=='undefined')module.exports=InvoiceCore;
