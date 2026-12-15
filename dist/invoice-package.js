var InvoicePackage=(()=>{
async function decode(a,extra=false){if(!a||typeof a.base64!=='string'||a.base64.length>28*1024*1024||!a.base64.length||a.base64.length%4||!/^[A-Za-z0-9+/]*={0,2}$/.test(a.base64))throw Error('Ungültige oder zu große Belegdatei im Paket.');let text;try{text=atob(a.base64)}catch{throw Error('Belegdatei ist beschädigt.')}if(text.length>20*1024*1024)throw Error('Ein Beleg überschreitet 20 MB.');const bytes=Uint8Array.from(text,c=>c.charCodeAt(0)),pdf=text.startsWith('%PDF-'),xml=extra&&/^\s*<\?xml/.test(text);if(!pdf&&!xml)throw Error('Im Paket sind nur PDF-Belege und ergänzende XML-Rechnungen erlaubt.');const name=String(a.name||'Beleg').replace(/[\\/\x00-\x1f]/g,'_').slice(0,200);return new File([bytes],name,{type:pdf?'application/pdf':'text/xml'})}
async function prepare(raw,rows,existing,plan,store){const entries=[],seen=existing.slice();let added=0,updated=0,skipped=0,fileCount=0,totalBytes=0;
for(let i=0;i<rows.length;i++){const row=rows[i],item=raw[i],previous=seen.find(x=>InvoiceCore.sameInvoice(x,row));const currentFile=previous?await store.file(previous.id):null,currentExtras=previous&&store.attachments?await store.attachments(previous.id):[];let file=currentFile,extras=currentExtras;
if(item.attachment&&!file){file=await decode(item.attachment);fileCount++;totalBytes+=file.size}
if(item.extras?.length){if(!Array.isArray(item.extras)||item.extras.length>5)throw Error('Zu viele ergänzende Dateien.');const present=new Set(extras.map(x=>x.name));extras=extras.slice();for(const extra of item.extras){if(present.has(extra.name))continue;const f=await decode(extra,true);extras.push(f);present.add(f.name);totalBytes+=f.size;fileCount++}}
if(totalBytes>40*1024*1024)throw Error('Die Belege im Paket überschreiten insgesamt 40 MB.');
if(previous&&file===currentFile&&extras.length===currentExtras.length){skipped++;continue}
const now=new Date().toISOString(),meta=previous?{...previous}:{...row,id:crypto.randomUUID(),planId:plan.id,planName:plan.name,targetType:'plan',targetId:row.category,targetName:row.category==='purchase'?'Kaufnebenkosten':row.category==='services'?'Dienstleistungen':'Materialien',uploadedAt:now,paidAt:row.status==='paid'?now:null,positions:[],applications:[],text:'',excluded:false};
if(file){meta.hasFile=true;meta.fileName=file.name;meta.fileType=file.type;meta.size=file.size;if(file!==currentFile)meta.hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')}
meta.attachmentCount=extras.length;entries.push({meta,file,attachments:extras});if(previous)updated++;else{added++;seen.push(meta)}
}return {entries,added,updated,skipped,fileCount}}
return {prepare,decode};})();
if(typeof module!=='undefined')module.exports=InvoicePackage;
