// Derive compact educational molecular envelopes from official RCSB mmCIF files.
const fs=require("fs"),zlib=require("zlib"),path=require("path");
const here=__dirname;
function read(name){return zlib.gunzipSync(fs.readFileSync(path.join(here,name))).toString();}
function tokens(l){return (l.match(/"[^"]*"|'[^']*'|\S+/g)||[]).map(t=>t.replace(/^(['"])(.*)\1$/,"$2"));}
function parse(s){
 const ep=s.indexOf("_entity.id "),entity={};for(const l of s.slice(ep,s.indexOf("\n#",ep)).split("\n")){const t=tokens(l);if(/^\d+$/.test(t[0])&&t[1]==="polymer")entity[t[0]]=t[3];}
 const a=s.indexOf("_atom_site.group_PDB "),lines=s.slice(a).split("\n"),fields=[];let n=0;while(lines[n].startsWith("_atom_site.")){fields.push(lines[n].trim().slice(11));n++;}
 const col=Object.fromEntries(fields.map((v,i)=>[v,i])),chains=new Map();let atoms=0,excluded=0;for(;n<lines.length;n++){
  const l=lines[n];if(l.startsWith("#"))break;if(!/^(ATOM|HETATM)\s/.test(l))continue;
  const t=tokens(l),get=k=>t[col[k]],entityId=+get("label_entity_id"),c=get("label_asym_id"),name=get("label_atom_id"),occ=+get("occupancy");
  atoms++;if(!entity[entityId]||get("pdbx_PDB_model_num")!=="1"||occ<=0||get("type_symbol")==="H"){excluded++;continue;}
  const v=[+get("Cartn_x"),+get("Cartn_y"),+get("Cartn_z")];if(!v.every(Number.isFinite))throw Error("bad coordinate");
  if(!chains.has(c))chains.set(c,{id:c,auth:get("auth_asym_id"),entity:entityId,description:entity[entityId],atoms:new Map()});
  const chain=chains.get(c),seq=+get("label_seq_id"),key=seq+":"+name,a={v,name,seq,occ,res:get("label_comp_id")},old=chain.atoms.get(key);
  if(!old||old.occ<occ)chain.atoms.set(key,a);
 }
 for(const c of chains.values())c.atoms=[...c.atoms.values()];return {chains:[...chains.values()],atoms,excluded};
}
const avg=points=>[0,1,2].map(i=>points.reduce((s,p)=>s+p[i],0)/points.length),dist=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
function riboSites(c){
 const msg=c.find(x=>x.entity===53);const nuc=msg.atoms.filter(x=>x.name==="C4'");
 const sites=c.filter(x=>x.entity===52).map(x=>{
  const anti=x.atoms.filter(a=>a.seq>=34&&a.seq<=36&&/^(N1|N9|C2|C4|C6)$/.test(a.name));
  let near=nuc.map(p=>({seq:p.seq,d:Math.min(...anti.map(a=>dist(a.v,p.v)))})).sort((a,b)=>a.d-b.d).slice(0,3);
  return {id:x.id,auth:x.auth,seq:near.reduce((s,a)=>s+a.seq,0)/near.length,near:near.map(x=>[x.seq,x.d.toFixed(1)])};
 }).sort((a,b)=>a.seq-b.seq);
 console.log("tRNA positions ordered along 5'→3' mRNA",sites);
 return Object.fromEntries(sites.map((x,i)=>[x.id,["E","P","A"][i]]));
}
function pack(points,center){
 const b=Buffer.alloc(points.length*6);
 points.forEach((p,i)=>p.forEach((x,j)=>b.writeInt16LE(Math.round((x-center[j])*10),i*6+j*2)));
 return b.toString("base64");
}
function run(file,id){
 const {chains,atoms,excluded}=parse(read(file));const center=avg(chains.flatMap(c=>c.atoms.map(a=>a.v)));
 const maxRadius=Math.max(...chains.map(c=>Math.max(...c.atoms.map(a=>dist(a.v,center))))),rib=id==="4V6F";
 const sites=rib?riboSites(chains):{};
 const out={id,assembly:rib?1:null,atoms,excluded,center:center.map(x=>+x.toFixed(4)),maxRadius:+maxRadius.toFixed(2),groups:[]};
 for(const chain of chains){
  const e=chain.entity,protein=rib?(e>=3&&e<=30||e>=32&&e<=51):e>=4,kind=rib?(e<=30?"large":e<=51?"small":e===52?"trna"+sites[chain.id]:"mrna"):e===1?"template":e===2?"coding":e===3?"rna":"pol";
  let trace=chain.atoms.filter(a=>a.name===(protein?"CA":"C4'")).sort((a,b)=>a.seq-b.seq);
  if(!trace.length)throw Error("trace missing "+chain.id);
  // Keep a real observed heavy atom within each spatial cell. Finer sampling for small tool molecules.
  let spacing=kind==="pol"?2.5:kind==="large"||kind==="small"?3.35:1.6;
  const grid=new Map();for(const a of chain.atoms){let key=a.v.map(x=>Math.floor(x/spacing)).join(",");if(!grid.has(key))grid.set(key,a.v);}
  const dense=[...grid.values()];
  out.groups.push({id:chain.id,auth:chain.auth,entity:e,kind,protein,description:chain.description,residues:trace.length,representative:pack(trace.map(a=>a.v),center),dense:pack(dense,center),count:dense.length,radius:spacing*.84,anchor:avg(trace.map(a=>a.v)).map((x,i)=>+(x-center[i]).toFixed(2))});
 }
 const json=JSON.stringify(out);const filename=id.toLowerCase()+".json.gz";fs.writeFileSync(path.join(here,filename),zlib.gzipSync(json,{level:9}));console.log(id,{atoms,excluded,chains:out.groups.length,representative:out.groups.reduce((n,g)=>n+g.residues,0),sampled:out.groups.reduce((n,g)=>n+g.count,0),bytes:fs.statSync(path.join(here,filename)).size,maxRadius});
}
run("1Y1W.cif.gz","1Y1W");run("4V6F-assembly1.cif.gz","4V6F");
