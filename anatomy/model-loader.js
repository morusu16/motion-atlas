(()=>{"use strict";
// BodyParts3D source geometry, grouped by the curated FMA membership table.
// Pack decoder preserves positions, source normals and topology; local OBJ import triangulates faces.
const nextTick=()=>new Promise(r=>setTimeout(r,0));
function validatePack(manifest){if(!manifest||manifest.version!=="BodyParts3D 4.0"||!Array.isArray(manifest.parts)||!Array.isArray(manifest.chunks))throw Error("モデル一覧が不正です");let pm=new Map(manifest.parts.map(p=>[p.id,p]));return pm}
async function gunzip(buffer){const a=new Uint8Array(buffer);if(a[0]!==31||a[1]!==139)return buffer;if(!globalThis.DecompressionStream)throw Error("このブラウザーではgzipを展開できません");return await new Response(new Blob([buffer]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}
function nativeMesh(part,buffer){
 const {positions,normals,indices,vertexCount,indexCount}=part;
 if(!buffer||!Number.isInteger(vertexCount)||vertexCount<3||indexCount%3||positions%4||indices%4||normals%2||positions+vertexCount*12>buffer.byteLength||normals+vertexCount*6>buffer.byteLength||indices+indexCount*4>buffer.byteLength)throw Error("3D部品の形式が不正です: "+part.id);
 return {p:new Float32Array(buffer,positions,vertexCount*3),n:new Int16Array(buffer,normals,vertexCount*3),i:new Uint32Array(buffer,indices,indexCount),shortNormals:true};
}
function unify(parts,meshMap,options={}){
 const bone=parts.filter(g=>g.system==="bone").flatMap(g=>g.elements),unique=[...new Set(bone)],lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];let count=0;
 for(const id of unique){const m=meshMap.get(id);if(!m)continue;for(let i=0;i<m.p.length;i+=3)for(let j=0;j<3;j++){let v=m.p[i+j];if(v<lo[j])lo[j]=v;if(v>hi[j])hi[j]=v}count++}
 if(!options.reference&&(count<10||!(hi[1]>lo[1])||!lo.every(Number.isFinite)||!hi.every(Number.isFinite)))throw Error("骨格の基準座標を取得できません");
 if(options.reference){for(let j=0;j<3;j++){lo[j]=options.reference[0][j];hi[j]=options.reference[1][j]}} 
 const center=lo.map((x,j)=>(x+hi[j])/2),scale=10/(hi[1]-lo[1]),out=[],missing=[];
 for(const g of parts){
  const ids=g.elements.filter(e=>meshMap.has(e)),meshes=ids.map(e=>meshMap.get(e));if(!meshes.length){missing.push(g.id);continue}
  let vc=0,ic=0;for(const m of meshes){vc+=m.p.length/3;ic+=m.i.length}
  const positions=new Float32Array(vc*3),normals=meshes.every(m=>m.n)?new Float32Array(vc*3):null,indices=new Uint32Array(ic),segments=[];let vo=0,io=0,min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(let mi=0;mi<meshes.length;mi++){const m=meshes[mi];segments.push({id:ids[mi],start:vo,count:m.p.length/3});for(let j=0;j<m.p.length;j++){let a=j%3,v=(m.p[j]-center[a])*scale;positions[vo*3+j]=v;if(v<min[a])min[a]=v;if(v>max[a])max[a]=v;if(normals)normals[vo*3+j]=m.shortNormals?m.n[j]/32767:m.n[j]}for(let j=0;j<m.i.length;j++){let n=m.i[j];if(n>=m.p.length/3)throw Error("3D面の頂点番号が不正です: "+g.id);indices[io+j]=n+vo}vo+=m.p.length/3;io+=m.i.length}
  const pivot=min.map((v,i)=>(v+max[i])/2);for(let k=0;k<positions.length;k++)positions[k]-=pivot[k%3];
  out.push({...g,positions,normals,indices,segments,pivot,min,max,meshCount:meshes.length,triangleCount:indices.length/3,missing:g.elements.length-meshes.length});
 }
 return {groups:out,missing,vertexCount:out.reduce((a,g)=>a+g.positions.length/3,0),triangles:out.reduce((a,g)=>a+g.triangleCount,0),source:options.source||"BodyParts3D 4.0",bodyHeight:hi[1]-lo[1]};
}
let manifestPromise=null;const bufferCache=new Map();
 async function fetchPack(){if(!manifestPromise)manifestPromise=fetch("models/manifest-v17.json",{cache:"force-cache"}).then(r=>{if(!r.ok)throw Error("公開モデル一覧が取得できません");return r.json()}).catch(e=>{manifestPromise=null;throw e});return manifestPromise}
 async function fetchChunk(c){if(!bufferCache.has(c.id)){const p=(async()=>{const res=await fetch(c.url,{cache:"force-cache"});if(!res.ok)throw Error("モデルファイル取得エラー: "+c.id);const b=await gunzip(await res.arrayBuffer());if(b.byteLength!==c.bytes)throw Error("モデルのデータサイズが一致しません: "+c.id);return b})().catch(e=>{bufferCache.delete(c.id);throw e});bufferCache.set(c.id,p)}return bufferCache.get(c.id)}
 async function fromEmbedded(parts,progress=()=>{}){
 progress(1,"公開モデルの一覧を読み込み中");
 const manifest=await fetchPack(),pm=validatePack(manifest);
 const ids=new Set(parts.flatMap(g=>g.elements)),needed=manifest.parts.filter(p=>ids.has(p.id)),chunks=manifest.chunks.filter(c=>needed.some(p=>p.chunk===c.id)),buffers=new Map();let done=0;
 for(let i=0;i<chunks.length;i+=3)await Promise.all(chunks.slice(i,i+3).map(async c=>{const b=await fetchChunk(c);buffers.set(c.id,b);progress(5+(++done/chunks.length)*68,"3Dデータを展開中 "+done+" / "+chunks.length)}));
 const map=new Map();for(let i=0;i<needed.length;i++){let p=needed[i];map.set(p.id,nativeMesh(p,buffers.get(p.chunk)));if(i%70===0){progress(74+(i/needed.length)*18,"解剖学的な部位を構築中");await nextTick()}}
 progress(93,"全身の座標を揃えています");const result=unify(parts,map,{source:"BodyParts3D 4.0 · 変換済み公開データ",reference:manifest.reference});progress(100,"完成");return result;
}
// Standard non-ZIP64 central-directory reader. The official 62MB PART-OF archive is supported.
class ZipReader{
 constructor(buffer){this.b=buffer;this.dv=new DataView(buffer);const d=this.dv,n=buffer.byteLength;let e=-1;for(let p=n-22;p>=Math.max(0,n-65557);p--)if(d.getUint32(p,true)===0x06054b50){e=p;break}if(e<0)throw Error("ZIPファイルの終端が見つかりません");const length=d.getUint16(e+10,true),start=d.getUint32(e+16,true);this.entries=new Map();let p=start;
  for(let i=0;i<length;i++){if(p+46>n||d.getUint32(p,true)!==0x02014b50)throw Error("ZIPのファイル一覧が不正です");const method=d.getUint16(p+10,true),flags=d.getUint16(p+8,true),size=d.getUint32(p+20,true),raw=d.getUint32(p+24,true),nameLen=d.getUint16(p+28,true),extLen=d.getUint16(p+30,true),commentLen=d.getUint16(p+32,true),offset=d.getUint32(p+42,true),name=new TextDecoder().decode(new Uint8Array(buffer,p+46,nameLen));let m=name.match(/(?:^|\/)(FJ\d+)\.obj$/i);if(m)this.entries.set(m[1].toUpperCase(),{method,flags,size,raw,offset});p+=46+nameLen+extLen+commentLen}
 }
 async read(id){let x=this.entries.get(id);if(!x)return null;if(x.flags&1)throw Error("暗号化ZIPには対応していません");let p=x.offset,d=this.dv;if(d.getUint32(p,true)!==0x04034b50)throw Error("ZIP部品の形式が不正です");p+=30+d.getUint16(p+26,true)+d.getUint16(p+28,true);if(p+x.size>this.b.byteLength)throw Error("ZIP部品の長さが不正です");const src=this.b.slice(p,p+x.size);let b;if(x.method===0)b=src;else if(x.method===8)b=await new Response(new Blob([src]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer();else throw Error("非対応の圧縮形式です");if(b.byteLength!==x.raw)throw Error("ZIPの展開サイズが違います");return new TextDecoder().decode(b)}
}
function parseOBJ(text){const p=[],i=[];for(const line of text.split(/\r?\n/)){if(line.startsWith("v ")){const a=line.trim().split(/\s+/).slice(1,4).map(Number);if(a.length!==3||!a.every(Number.isFinite))throw Error("OBJ頂点が不正です");p.push(...a)}else if(line.startsWith("f ")){const f=line.trim().split(/\s+/).slice(1).map(s=>parseInt(s.split("/")[0],10));const face=f.map(n=>n<0?p.length/3+n:n-1);if(face.some(n=>!Number.isInteger(n)||n<0||n>=p.length/3))throw Error("OBJ面が不正です");for(let k=1;k<face.length-1;k++)i.push(face[0],face[k],face[k+1])}}
 if(!p.length||!i.length)return null;return {p:new Float32Array(p),i:new Uint32Array(i),n:null};
}
function meanPoint(elements,map){let s=[0,0,0],n=0;for(const id of elements){const m=map.get(id);if(!m)continue;for(let p=0;p<m.p.length;p+=3){s[0]+=m.p[p];s[1]+=m.p[p+1];s[2]+=m.p[p+2];n++}}return s.map(x=>x/Math.max(n,1))}
async function fromArchive(file,parts,progress=()=>{}){
 progress(1,"ZIPファイルを確認中");const z=new ZipReader(await file.arrayBuffer()),ids=[...new Set(parts.flatMap(g=>g.elements))];if(z.entries.size<50)throw Error("BodyParts3DのOBJアーカイブを選択してください");const map=new Map();
 for(let k=0;k<ids.length;k++){let txt=await z.read(ids[k]);if(txt){let m=parseOBJ(txt);if(m)map.set(ids[k],m)}if(k%12===0){progress(5+k/ids.length*76,"部位データを解析中 "+k+" / "+ids.length);await nextTick()}}
 if(map.size<ids.length*.9)throw Error("必要な部位が不足しています。PART-OF Treeの4.0 OBJ ZIPを選んでください");
 // Determine anatomical anterior and patient left from named reference structures; swap source Z-up to Y-up.
 const pos=id=>meanPoint(parts.find(g=>g.id===id)?.elements||[],map),sx=pos("femur_l")[0]>pos("femur_r")[0]?1:-1,sz=pos("sternum")[1]>pos("thoracic")[1]?1:-1;
 for(const m of map.values()){for(let j=0;j<m.p.length;j+=3){const x=m.p[j],y=m.p[j+1],z=m.p[j+2];m.p[j]=sx*x;m.p[j+1]=z;m.p[j+2]=sz*y}if(-sx*sz<0)for(let j=0;j<m.i.length;j+=3){let q=m.i[j+1];m.i[j+1]=m.i[j+2];m.i[j+2]=q}}
 progress(90,"座標変換・部位の統合");const result=unify(parts,map,{source:"BodyParts3D 4.0 · ローカルZIP"});progress(100,"完成");return result;
}
globalThis.AnatomyLoader={fromEmbedded,fromArchive,unify,parseOBJ,ZipReader,nativeMesh,validatePack,gunzip};
})();
