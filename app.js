/* Gedeelde helpers voor index.html en bereikbaarheid.html.
   Pure functies; dit bestand wordt vóór het pagina-script geladen. */
"use strict";

function parseWeight(blackCode){
  if(blackCode==null) return null;
  const m = String(blackCode).replace(",",".").match(/-?\d+(\.\d+)?/);
  return m ? parseFloat(m[0]) : null;
}

function weightLabel(w, raw){
  if(w==null) return (raw==null||raw==="")?"?":String(raw);
  return (Number.isInteger(w)?w:String(w)).toString().replace(".",",");
}

function zoneCat(zoneCode, rvvCode){
  let z = (zoneCode||"").trim().toUpperCase();
  if(z==="ZB"||z==="ZH"||z==="ZE"||z==="ZO") return z;
  // legacy encoding: rvvCode "C21(Zone)" implies a zone with unknown role
  if(/\(zone\)/i.test(rvvCode||"")) return "ZO";
  return "NONE";
}

function isC21(rvv){ return /^c21/i.test((rvv||"").trim()); }

function fromGeoJSON(data){
  let feats = Array.isArray(data) ? data : (data && data.features) ? data.features : [];
  return feats.map(f=>{
    const p = (f && f.properties) ? {...f.properties} : {...f};
    if(f && f.geometry && Array.isArray(f.geometry.coordinates)){
      p._lon = f.geometry.coordinates[0];
      p._lat = f.geometry.coordinates[1];
    }
    return p;
  });
}

function parseCSV(text){
  text = text.replace(/^\uFEFF/,"");
  const firstLine = text.slice(0, text.indexOf("\n")>-1?text.indexOf("\n"):text.length);
  const delim = (firstLine.split(";").length > firstLine.split(",").length) ? ";" : ",";
  const rows=[]; let row=[], cell="", q=false;
  for(let i=0;i<text.length;i++){
    const ch=text[i];
    if(q){
      if(ch==='"'){ if(text[i+1]==='"'){cell+='"';i++;} else q=false; }
      else cell+=ch;
    }else{
      if(ch==='"') q=true;
      else if(ch===delim){ row.push(cell); cell=""; }
      else if(ch==="\n"){ row.push(cell); rows.push(row); row=[]; cell=""; }
      else if(ch==="\r"){ /* skip */ }
      else cell+=ch;
    }
  }
  if(cell.length||row.length){ row.push(cell); rows.push(row); }
  if(!rows.length) return [];
  const head = rows[0].map(h=>h.trim());
  return rows.slice(1).filter(r=>r.length>1).map(r=>{
    const o={}; head.forEach((h,idx)=> o[h]= r[idx]!==undefined? r[idx].trim() : "");
    return o;
  });
}
