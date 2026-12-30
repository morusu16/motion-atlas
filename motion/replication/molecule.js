(()=>{"use strict";
const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),avg=ps=>ps.reduce((s,p)=>s.add(p),V()).divideScalar(ps.length),dist=(a,b)=>a.distanceTo(b);
const C={protein:0x809ab2,template:0x288c83,primer:0xdcaa47,ligand:0xc36377,C:0x515e65,N:0x437bc0,O:0xd85c53,P:0xde9b2d,S:0xc8a74a,CA:0x83b9a2};
function parsePDB(text){
 const all=[],best=new Map(),residues=new Map(),lines=text.split(/\r?\n/),conect=[];
 for(const l of lines){
 if(l.startsWith("CONECT")){let n=l.slice(6).match(/.{1,5}/g)?.map(s=>+s.trim()).filter(Boolean)||[];for(const k of n.slice(1))conect.push([n[0],k]);continue}
 if(!/^(ATOM  |HETATM)/.test(l))continue;
 const a={serial:+l.slice(6,11),name:l.slice(12,16).trim(),alt:l[16],res:l.slice(17,20).trim(),chain:l[21],num:+l.slice(22,26),icode:l[26],p:V(+l.slice(30,38),+l.slice(38,46),+l.slice(46,54)),occ:+l.slice(54,60),element:l.slice(76,78).trim(),record:l.slice(0,6).trim()};all.push(a);
 if(![a.p.x,a.p.y,a.p.z].every(Number.isFinite))throw Error("Invalid coordinate");
 if(a.res==="HOH"||a.res==="ACT")continue;const key=[a.chain,a.num,a.icode,a.res,a.name].join(":");let b=best.get(key);if(!b||a.occ>b.occ||(a.occ===b.occ&&(a.alt===" "||a.alt==="A")))best.set(key,a)
 }
 if(all.length!==8194||!lines[0].includes("3IAY"))throw Error("Unexpected 3IAY data");
 const atoms=[...best.values()],protein=atoms.filter(a=>a.chain==="A"&&a.record==="ATOM"),dna=atoms.filter(a=>["P","T"].includes(a.chain)&&a.res!=="CA"),ligand=atoms.filter(a=>a.res==="DCP"),ions=atoms.filter(a=>a.res==="CA");
 for(const a of atoms){let k=a.chain+":"+a.num+":"+a.res;let r=residues.get(k);if(!r){r={chain:a.chain,num:a.num,res:a.res,atoms:[],map:{}};residues.set(k,r)}r.atoms.push(a);r.map[a.name]=a;a.r=r}
 const get=(chain,num)=>[...residues.values()].find(r=>r.chain===chain&&r.num===num&&r.res!=="CA"&&r.res!=="DCP");
 const primer=Array.from({length:12},(_,i)=>get("P",i+1)),template=Array.from({length:16},(_,i)=>get("T",i+1));if(primer.some(r=>!r)||template.some(r=>!r)||ligand.length!==28||ions.length!==5)throw Error("Incomplete DNA/ligand");
 return {all,atoms,protein,dna,ligand,ions,primer,template,residues,get,conect};
}
function coordinateFrame(atoms,x,z,origin){x=x.clone().normalize();z=z.clone().addScaledVector(x,-z.dot(x)).normalize();const y=z.clone().cross(x).normalize();return p=>{let d=p.clone().sub(origin);return V(d.dot(x),d.dot(y),d.dot(z))}}
const sphere=new T.SphereGeometry(1,16,10),cylinder=new T.CylinderGeometry(1,1,1,10),up=V(0,1,0);
const mats=new Map();function material(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.49,metalness:.015}));return mats.get(c)}
function rod(g,a,b,r,c){let m=new T.Mesh(cylinder,material(c));m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());m.scale.set(r,a.distanceTo(b),r);g.add(m)}
function dash(g,a,b,r,c){for(let i=0;i<4;i++)rod(g,a.clone().lerp(b,(i+.1)/4),a.clone().lerp(b,(i+.68)/4),r,c)}
function ballModel(group,atoms,bonds,coords,radius,bondRadius,color){
 if(!atoms.length)return;const inst=new T.InstancedMesh(sphere,new T.MeshStandardMaterial({roughness:.46,metalness:.015}),atoms.length),dummy=new T.Object3D();atoms.forEach((a,i)=>{dummy.position.copy(coords(a));dummy.scale.setScalar(radius*(a.element==="P"?1.17:a.element==="CA"?1.33:1));dummy.quaternion.identity();dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix);inst.setColorAt(i,new T.Color(color(a)))});inst.userData.atoms=atoms;group.add(inst);
 if(!bonds.length)return;const links=new T.InstancedMesh(cylinder,new T.MeshStandardMaterial({roughness:.55,metalness:.01}),bonds.length);bonds.forEach(([a,b],i)=>{let p=coords(a),q=coords(b);dummy.position.copy(p).lerp(q,.5);dummy.quaternion.setFromUnitVectors(up,q.clone().sub(p).normalize());dummy.scale.set(bondRadius,p.distanceTo(q),bondRadius);dummy.updateMatrix();links.setMatrixAt(i,dummy.matrix);links.setColorAt(i,new T.Color(a.chain===b.chain?color(a):0xa6a8a0).lerp(new T.Color(color(b)),.5))});group.add(links);
}
function dbonds(data,as){let ids=new Set(as),bonds=[],seen=new Set();const add=(a,b)=>{if(!a||!b||!ids.has(a)||!ids.has(b)||a.res==="CA"||b.res==="CA")return;let key=[a.serial,b.serial].sort((x,y)=>x-y).join(":");if(seen.has(key))return;seen.add(key);bonds.push([a,b])};const byserial=new Map(as.map(a=>[a.serial,a]));
 for(const r of new Set(as.map(a=>a.r))){let ar=r.atoms.filter(a=>ids.has(a));for(let i=0;i<ar.length;i++)for(let j=i+1;j<ar.length;j++){let a=ar[i],b=ar[j],d=dist(a.p,b.p),max=(a.element==="P"||b.element==="P"||a.element==="S"||b.element==="S")?2.05:1.79;if(d>.85&&d<max)add(a,b)}}
 for(const chain of [data.primer,data.template])for(let i=1;i<chain.length;i++)add(chain[i-1].map["O3'"],chain[i].map.P);
 for(const [a,b] of data.conect){let x=byserial.get(a),y=byserial.get(b);if(x&&y&&dist(x.p,y.p)<2.15)add(x,y)}
 return bonds;
}
// Smooth implicit density surface derived from observed heavy-atom positions.
// This is a teaching envelope, not an exact solvent-excluded surface.
function surfaceGeometry(points,step=1.5){
 let min=V(Infinity,Infinity,Infinity),max=V(-Infinity,-Infinity,-Infinity);points.forEach(p=>{min.min(p);max.max(p)});min.addScalar(-5);max.addScalar(5);
 const nx=Math.ceil((max.x-min.x)/step)+1,ny=Math.ceil((max.y-min.y)/step)+1,nz=Math.ceil((max.z-min.z)/step)+1,plane=nx*ny,field=new Float32Array(plane*nz),sig=1.42,cut=4.4,inv=1/(2*sig*sig),lev=.85;
 const idx=(x,y,z)=>x+nx*y+plane*z;
 for(const p of points){
 const u=(p.x-min.x)/step,v=(p.y-min.y)/step,w=(p.z-min.z)/step,rad=cut/step;
 let xl=Math.max(0,Math.floor(u-rad)),xh=Math.min(nx-1,Math.ceil(u+rad)),yl=Math.max(0,Math.floor(v-rad)),yh=Math.min(ny-1,Math.ceil(v+rad)),zl=Math.max(0,Math.floor(w-rad)),zh=Math.min(nz-1,Math.ceil(w+rad));
 for(let z=zl;z<=zh;z++){let dz=(z-w)*step,dz2=dz*dz;for(let y=yl;y<=yh;y++){let dy=(y-v)*step,dy2=dy*dy+dz2;if(dy2>cut*cut)continue;let j=idx(xl,y,z);for(let x=xl;x<=xh;x++,j++){let dx=(x-u)*step,d2=dx*dx+dy2;if(d2<=cut*cut)field[j]+=Math.exp(-d2*inv)}}}
 }
 const vs=[],ns=[],faces=[],edgeMap=new Map(),tet=[[0,5,1,6],[0,1,2,6],[0,2,3,6],[0,3,7,6],[0,7,4,6],[0,4,5,6]],ofs=[0,1,1+nx,nx,plane,plane+1,plane+1+nx,plane+nx];
 const grad=i=>V(field[i-1]-field[i+1],field[i-nx]-field[i+nx],field[i-plane]-field[i+plane]);
 function gridPoint(i){let z=Math.floor(i/plane),r=i-z*plane,y=Math.floor(r/nx),x=r-y*nx;return V(min.x+x*step,min.y+y*step,min.z+z*step)}
 function vertex(a,b){let key=a<b?a*field.length+b:b*field.length+a;if(edgeMap.has(key))return edgeMap.get(key);let f=(lev-field[a])/(field[b]-field[a]),p=gridPoint(a).lerp(gridPoint(b),f),n=grad(a).lerp(grad(b),f).normalize(),id=vs.length/3;vs.push(p.x,p.y,p.z);ns.push(n.x,n.y,n.z);edgeMap.set(key,id);return id}
 function face(a,b,c){let pa=V(vs[3*a],vs[3*a+1],vs[3*a+2]),pb=V(vs[3*b],vs[3*b+1],vs[3*b+2]),pc=V(vs[3*c],vs[3*c+1],vs[3*c+2]),n=V(ns[3*a],ns[3*a+1],ns[3*a+2]);if(pb.sub(pa).cross(pc.sub(pa)).dot(n)<0)[b,c]=[c,b];faces.push(a,b,c)}
 for(let z=1;z<nz-2;z++)for(let y=1;y<ny-2;y++)for(let x=1;x<nx-2;x++){
 let base=idx(x,y,z),ids=ofs.map(o=>o+base),pos=ids.reduce((s,i)=>s+(field[i]>=lev?1:0),0);if(pos===0||pos===8)continue;
 for(let t of tet){let inside=[],outside=[];for(let v of t)(field[ids[v]]>=lev?inside:outside).push(ids[v]);if(inside.length===0||inside.length===4)continue;
 if(inside.length===1){let a=inside[0];face(...outside.map(b=>vertex(a,b)))}
 else if(inside.length===3){let b=outside[0];face(...inside.map(a=>vertex(a,b)))}
 else{let [a,b]=inside,[c,d]=outside,ac=vertex(a,c),ad=vertex(a,d),bc=vertex(b,c),bd=vertex(b,d);face(ac,ad,bc);face(ad,bd,bc)}
 }
 }
 let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vs,3));g.setAttribute("normal",new T.Float32BufferAttribute(ns,3));g.setIndex(faces);g.computeBoundingSphere();return g
}
function caTrace(data,crd){const g=new T.Group(),cas=data.protein.filter(a=>a.name==="CA").sort((a,b)=>a.num-b.num);let part=[];function flush(){if(part.length>1){let curve=new T.CatmullRomCurve3(part.map(crd));g.add(new T.Mesh(new T.TubeGeometry(curve,Math.max(4,part.length*3),.65,8,false),material(0x7597b2)))}part=[]}for(let a of cas){if(part.length&&(a.num!==part.at(-1).num+1||a.p.distanceTo(part.at(-1).p)>4.8))flush();part.push(a)}flush();return g}
function build(data){
 const protein=data.protein,pc=avg(protein.map(a=>a.p)),dc=avg(data.dna.map(a=>a.p)),start=data.primer[0].map["C1'"].p,end=data.primer[11].map["C1'"].p,frame=coordinateFrame(protein,end.clone().sub(start),dc.clone().sub(pc),pc),crd=a=>frame(a.p);
 const surface=surfaceGeometry(protein.map(crd)),surfaceMesh=new T.Mesh(surface,new T.MeshStandardMaterial({color:C.protein,roughness:.52,metalness:.015})),full=new T.Group(),trace=caTrace(data,crd);trace.visible=false;full.add(surfaceMesh,trace);
 const nuc=[...data.dna,...data.ligand],color=a=>a.res==="DCP"?C.ligand:a.chain==="P"?C.primer:C.template;
 ballModel(full,nuc,dbonds(data,nuc),crd,.86,.28,color);
 full.scale.setScalar(.088);
 const fullAnchor={protein:frame(pc).multiplyScalar(.088),primer:crd(data.primer[0].map["C1'"]).multiplyScalar(.088),template:crd(data.template[1].map["C1'"]).multiplyScalar(.088),incoming:avg(data.ligand.map(crd)).multiplyScalar(.088)};
 const g4=data.template[3],lig=data.ligand,ligMap=Object.fromEntries(lig.map(a=>[a.name,a])),baseNames=["N1","C2","N2","N3","C4","C5","C6","N7","C8","N9","O6"],baseG=avg(g4.atoms.filter(a=>baseNames.includes(a.name)).map(a=>a.p)),baseL=avg(lig.filter(a=>["N1","C2","N3","C4","C5","C6","O2","N4"].includes(a.name)).map(a=>a.p)),n=g4.map.N9.p.clone().sub(g4.map.C4.p).cross(g4.map.C8.p.clone().sub(g4.map.C4.p)).normalize();
 const p12=data.primer[11],selectedCa=data.ions.filter(a=>a.chain==="A"&&a.num<=3),siteAtoms=[...g4.atoms,...p12.atoms,...lig,...selectedCa],origin=avg(siteAtoms.map(a=>a.p)),sf=coordinateFrame(siteAtoms,baseL.clone().sub(baseG),n,origin),sc=a=>sf(a.p),site=new T.Group();
 const eColor=a=>C[a.element]||0x939b95;ballModel(site,siteAtoms,dbonds(data,siteAtoms),sc,.48,.17,eColor);
 const active=[608,764,802].map(num=>data.get("A",num)).filter(Boolean),side=active.flatMap(r=>r.atoms.filter(a=>!["N","C","O"].includes(a.name)));
 ballModel(site,side,dbonds(data,side),sc,.32,.11,a=>a.element==="O"?0xb97772:0x9cabb2);
 for(const [u,v] of [["O6","N4"],["N1","N3"],["N2","O2"]])dash(site,sc(g4.map[u]),sc(ligMap[v]),.095,0x809c83);
 const scale=.31;site.scale.setScalar(scale);const siteAnchor={template:sf(baseG).multiplyScalar(scale),ligand:sf(baseL).multiplyScalar(scale),primer:sc(p12.map["C3'"]).multiplyScalar(scale),metal:avg(selectedCa.map(sc)).multiplyScalar(scale),active:avg(side.map(sc)).multiplyScalar(scale)};
 const radiusFull=Math.max(...protein.map(a=>crd(a).length()))*.088;
 const radiusSite=Math.max(...[...siteAtoms,...side].map(a=>sc(a).length()))*scale;
 const forkSurface=new T.Mesh(surface,surfaceMesh.material);forkSurface.scale.setScalar(.016); // visual size is schematic, coordinate envelope unchanged
 return {full,site,surfaceMesh,trace,fullAnchor,siteAnchor,radiusFull,radiusSite,forkSurface,data,stats:{protein:protein.length,dna:data.dna.length,ligand:lig.length,ions:data.ions.length,vertices:surface.attributes.position.count,triangles:surface.index.count/3}}
}
async function load(){let r=await fetch("3IAY.pdb.gz");if(!r.ok)throw Error("PDB asset "+r.status);let b=await r.arrayBuffer();let u=new Uint8Array(b),text;if(u[0]===31&&u[1]===139){if(!globalThis.DecompressionStream)throw Error("Gzip decompression unavailable");text=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).text()}else text=new TextDecoder().decode(b);return build(parsePDB(text))}
globalThis.ReplicationMolecule={parsePDB,build,load,surfaceGeometry,dbonds};
})();
