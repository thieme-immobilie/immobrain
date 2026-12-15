var PropertyInvoiceStore=(()=>{
const BASE='https://ivatbtfjijqdbrmkvyvl.supabase.co',KEY='sb_publishable_jBTlxVpS4_e4rIZI7eMAlA_BSRMJ1gM',TABLE='/rest/v1/immobrain_property_invoices';
let cache=null;
function signIn(){const e=Error('Bitte zuerst in ImmoBrain anmelden, damit deine geschützten Belege geladen werden können.');e.code='sign_in';return e}
function normalize(v){return String(v||'').toLowerCase().replace(/ß/g,'ss').replace(/str\.(?=\s|\d|$)/g,'strasse').replace(/str(?=\s*\d)/g,'strasse').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'')}
function matches(row,property,rows){const [zip,street]=String(row.property_key||'').split(':');if(!street)return false;const providedZip=String(property.zipcode||'').trim();if(providedZip&&providedZip!==zip)return false;const candidates=property.street?[normalize(property.street)]:String(property.name||'').split(/[·,]/).map(normalize);if(!candidates.includes(street))return false;if(!providedZip&&new Set(rows.filter(r=>String(r.property_key).split(':')[1]===street).map(r=>r.property_key)).size!==1)return false;return true}
async function request(path,options={}){
 if(typeof FloorplanSession==='undefined')throw signIn();
 let token;try{token=await FloorplanSession.access()}catch(e){if(e.code==='sign_in')throw signIn();throw e}
 for(let retry=0;retry<2;retry++){
  let response;try{response=await fetch(BASE+path,{...options,headers:{apikey:KEY,Authorization:'Bearer '+token,'Content-Type':'application/json',Prefer:'return=representation',...options.headers},cache:'no-store',signal:AbortSignal.timeout(15000)})}catch{throw Error('Die gespeicherten Objektbelege konnten nicht geladen werden. Bitte erneut versuchen.')}
  if(response.status===401&&retry===0){token=await FloorplanSession.access(true);continue}
  if(!response.ok)throw Error('Die gespeicherten Objektbelege sind gerade nicht verfügbar. Bitte Anmeldung und Verbindung prüfen.');return response.json();
 }
 throw signIn();
}
async function rows(force=false){const session=typeof FloorplanSession!=='undefined'?FloorplanSession.read():null,account=session?.user?.id;if(!account){cache=null;throw signIn()}
 if(!force&&cache?.account===account&&Date.now()-cache.at<30000)return cache.rows;
 const result=await request(TABLE+'?select=id,property_key,property_label,document_key,metadata&order=created_at.asc&limit=1000');if(!Array.isArray(result))throw Error('Ungültige Belegantwort.');if(FloorplanSession.read()?.user?.id!==account)throw Error('Die Anmeldung hat sich geändert. Bitte erneut laden.');cache={account,at:Date.now(),rows:result};return result;
}
function asMeta(row,plan){const sourceUrl=/^https:\/\/drive\.google\.com\/file\/d\/[a-zA-Z0-9_-]+(?:\/view)?$/.test(row.metadata?.sourceUrl||'')?row.metadata.sourceUrl:'';return {...row.metadata,entryKey:row.document_key||row.metadata?.entryKey||"",sourceUrl,id:'cloud:'+row.id,cloudId:row.id,propertyKey:row.property_key,planId:plan.id,planName:plan.name,targetType:'property',targetId:row.property_key,targetName:row.property_label}}
async function all(plan,property,force=false){if(!plan.id)return [];const allRows=await rows(force);return allRows.filter(r=>!r.metadata?.deleted&&matches(r,property,allRows)).map(r=>asMeta(r,plan))}
async function get(id,plan){const row=(await rows()).find(r=>'cloud:'+r.id===id);return row?asMeta(row,plan):null}
async function put(meta){if(!/^[a-f0-9-]{36}$/i.test(meta.cloudId||''))throw Error('Ungültige Beleg-ID.');const {id,cloudId,propertyKey,planId,planName,targetType,targetId,targetName,...metadata}=meta;const result=await request(TABLE+'?id=eq.'+encodeURIComponent(cloudId),{method:'PATCH',body:JSON.stringify({metadata})});if(!Array.isArray(result)||result.length!==1)throw Error('Beleg konnte nicht gespeichert werden.');cache=null}
async function remove(meta){await put({...meta,deleted:true})}
function merge(local,remote){const out=remote.slice();for(const x of local){if(!remote.some(r=>r.planId===x.planId&&InvoiceCore.sameInvoice(r,x)))out.push(x)}return out}
return {all,get,put,remove,merge,normalize,matches,clear:()=>{cache=null}};
})();
if(typeof module!=='undefined')module.exports=PropertyInvoiceStore;
