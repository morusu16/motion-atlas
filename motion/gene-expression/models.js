(()=>{"use strict";
const D=window.ExpressionData,T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=D.pal,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sphere=new T.SphereGeometry(1,24,16),beadGeo=new T.SphereGeometry(1,12,8),atomGeo=new T.SphereGeometry(1,8,6),cyl=new T.CylinderGeometry(1,1,1,10),up=V(0,1,0);
const mats=new Map(),material=(c,opacity=1)=>{const k=c+":"+opacity;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.62,metalness:.015,transparent:opacity<1,opacity,depthWrite:opacity===1}));return mats.get(k)};
function ball(g,p,r,c,sy=1,sz=1,opacity=1,geo=beadGeo){const m=new T.Mesh(geo,material(c,opacity));m.position.copy(p);m.scale.set(r,r*sy,r*sz);g.add(m);return m}
function link(g,a,b,r,c,opacity=1){const d=b.clone().sub(a);if(d.length()<.001)return;const m=new T.Mesh(cyl,material(c,opacity));m.position.copy(a).lerp(b,.5);m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(up,d.normalize());g.add(m);return m}
function tube(g,pts,r,c,opacity=1){if(pts.length<2)return;const curve=new T.CatmullRomCurve3(pts),geo=new T.TubeGeometry(curve,Math.max(8,pts.length*5),r,8,false);geo.userData.dynamic=true;g.add(new T.Mesh(geo,material(c,opacity)))}
const organicGeos=new Map();
function organic(g,pos,s,c,seed,opacity=1){
 let geo=organicGeos.get(seed);if(!geo){geo=sphere.clone();const p=geo.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),q=1+.055*Math.sin(x*7+seed)*Math.cos(z*6-seed)+.037*Math.sin(y*9+x*3+seed);p.setXYZ(i,x*q,y*q,z*q)}geo.computeVertexNormals();organicGeos.set(seed,geo)}
 const m=new T.Mesh(geo,material(c,opacity));m.position.copy(pos);m.scale.copy(s);g.add(m);return m
}
function dispose(g){g.traverse(o=>{if(o.geometry?.userData.dynamic){o.geometry.dispose()}if(o.isInstancedMesh)o.dispose?.()});g.clear()}
function marker(list,text,p,dx=0,dy=-24){list.push({text,p:p.clone(),dx,dy})}
const baseColors={A:0x9279b2,T:0xc6a353,U:0xc6a353,G:0x4d9c98,C:0x618dbd};
function strand(g,pts,bases,color,opts={}){
 const r=opts.r||.14;for(let i=1;i<pts.length;i++)link(g,pts[i-1],pts[i],r,color);
 pts.forEach((p,i)=>{ball(g,p,r*1.43,color);if(opts.noBases)return;const q=p.clone().add(V(0,opts.baseY??0.28,opts.baseZ??.12));link(g,p,q,r*.65,color);ball(g,q,r*1.15,baseColors[bases[i]]||color,.62,1.14)});
}
function transcription(step,f){
 const root=new T.Group,labels=[],phase=step.phase,N=D.coding.length,space=.69,x=i=>(i-(N-1)/2)*space;
 let count=phase==="elongate"?Math.min(N,Math.max(1,Math.floor(f*N)+1)):phase==="terminate"||phase==="pre"?N:0;
 let center=phase==="init"?-2:phase==="open"?0:phase==="elongate"?count-1:phase==="terminate"?N+2:N+3;
 const opened=phase==="open"||phase==="elongate",all=Array.from({length:N+7},(_,i)=>i-4),base=(i,s)=>i>=0&&i<N?(s===1?D.coding:D.template)[i]:((i+40)%2===0?(s===1?"A":"T"):(s===1?"G":"C"));
 function point(i,s){const a=i*2*Math.PI/10.4,op=opened?Math.max(0,1-Math.abs(i-center)/5):0,q=op*op*(3-2*op);return V(x(i),s*(Math.cos(a)*.72*(1-q)+1.78*q),s*Math.sin(a)*.72*(1-q))}
 const a=all.map(i=>point(i,1)),b=all.map(i=>point(i,-1));
 strand(root,a,all.map(i=>base(i,1)),C.coding,{noBases:true});strand(root,b,all.map(i=>base(i,-1)),C.template,{noBases:true});
 for(let k=0;k<all.length;k++){
  const i=all[k],p=a[k],q=b[k],open=opened&&Math.abs(i-center)<4.1,mid=p.clone().lerp(q,.5);
  if(!open){let pm=p.clone().lerp(mid,.85),qm=q.clone().lerp(mid,.85);link(root,p,pm,.10,baseColors[base(i,1)]);link(root,q,qm,.10,baseColors[base(i,-1)]);ball(root,pm,.105,baseColors[base(i,1)]);ball(root,qm,.105,baseColors[base(i,-1)])}
  else{let pm=p.clone().lerp(q,.20),qm=q.clone().lerp(p,.20);link(root,p,pm,.1,baseColors[base(i,1)]);link(root,q,qm,.1,baseColors[base(i,-1)]);ball(root,pm,.13,baseColors[base(i,1)]);ball(root,qm,.13,baseColors[base(i,-1)])}
 }
 // The cleft is intentionally open toward the observer, so the template and nascent RNA remain visible.
 if(phase!=="pre"){
  const px=x(center),drop=phase==="terminate"?2.4*f:0,pol=new T.Group();pol.position.set(px,drop,-.85);root.add(pol);
  organic(pol,V(-1.25,1.55,-.30),V(2.25,1.8,1.45),C.pol,1,.89);
  organic(pol,V(1.45,1.42,-.55),V(1.8,1.55,1.6),0x8ea4ce,2,.90);
  organic(pol,V(-.75,-1.44,-.8),V(2.32,1.44,1.6),0x5777a8,3,.88);
  organic(pol,V(1.65,-1.18,-.95),V(1.67,1.35,1.48),0x6c91c2,4,.88);
  organic(pol,V(.2,.1,-1.8),V(1.7,2.3,1.0),0x6889b4,5,.93);
  marker(labels,"RNAポリメラーゼII",V(px,2.8+drop,-.1),0,-27);
  if(phase==="init"){organic(root,V(x(-3),2.0,.2),V(.6,.43,.45),C.release,6);organic(root,V(x(-1.6),2.45,.2),V(.5,.36,.4),0xc8a46d,7);marker(labels,"転写因子（模式）",V(x(-2.3),2.65,.2),-49,-33)}
 }
 if(count){
  const ps=[];for(let i=0;i<count;i++){
   if(phase==="elongate"){const delta=count-1-i,k=Math.max(0,delta-4);if(delta<5){const p=point(i,-1);ps.push(p.clone().add(V(0,.56,.45)))}else ps.push(V(x(count-1)-delta*.52,-1.6-Math.min(2.4,k*.47)+Math.sin(k*.6)*.24,.65+Math.sin(k*.35)*.5))}
   else ps.push(V(x(i),-3.3+(Math.sin(i*.65)*.23),.6+.29*Math.cos(i*.5)));
  }
  strand(root,ps,[...D.pre.slice(0,count)],C.rna,{r:.135,baseY:-.28,baseZ:.09});
  marker(labels,"RNA 5′",ps[0],-27,26);marker(labels,"RNA 3′",ps.at(-1),35,29);
  if(phase==="elongate"){const p=ps.at(-1);ball(root,p.clone().add(V(.48,-.47,.45)),.18,C.rna);marker(labels,"次のNTP",p.clone().add(V(.48,-.47,.45)),57,20)}
 }
 marker(labels,"5′",a[0],-18,-23);marker(labels,"3′",a.at(-1),20,-20);marker(labels,"3′",b[0],-18,24);marker(labels,"5′",b.at(-1),20,22);
 if(!count)marker(labels,"プロモーター付近",V(x(-3),-.6,1.3),-10,37);
 if(phase==="elongate"||phase==="open")marker(labels,"転写バブル",V(x(center),1.4,.9),30,-22);
 return {root,labels,bounds:new T.Box3(V(-14,-5,-3),V(14,6,3)),count};
}
function processing(step,f){
 const root=new T.Group,labels=[],phase=step.phase,splice=phase==="splice"||phase==="mature",cap=phase!=="pre",tail=["tail","splice","mature"].includes(phase),seq=splice?D.mature:D.pre,N=seq.length,spacing=.74;
 const points=Array.from({length:N},(_,i)=>V((i-(N-1)/2)*spacing,splice?.24*Math.sin(i*.55):.43*Math.sin(i*.5),.35*Math.cos(i*.3)));
 let colors=Array.from({length:N},(_,i)=>!splice&&i>=D.exon1.length&&i<D.exon1.length+D.intron.length?C.intron:C.exon);
 for(let i=1;i<N;i++)link(root,points[i-1],points[i],.17,colors[i]);points.forEach((p,i)=>{ball(root,p,.24,colors[i]);const q=p.clone().add(V(0,.4,.25));link(root,p,q,.09,colors[i]);ball(root,q,.17,baseColors[seq[i]])});
 marker(labels,"5′",points[0],-18,27);marker(labels,"3′",points.at(-1),20,27);
 marker(labels,"エキソン1",points[2],0,-40);marker(labels,"エキソン2",points.at(-4),0,-42);
 if(cap){let p=points[0].clone().add(V(-.57,.07,.05));ball(root,p,.43,C.cap,1.06,.83,1,sphere);link(root,p,points[0],.16,C.cap);marker(labels,"5′キャップ",p,-9,-45)}
 if(tail){let last=points.at(-1);for(let i=1;i<=7;i++){let next=points.at(-1).clone().add(V(i*.34,.28*Math.sin(i*.8),.14*Math.cos(i*.65)));link(root,last,next,.12,C.tail);ball(root,next,.19,C.tail);last=next}marker(labels,"ポリA鎖",last,14,-34)}
 if(!splice){marker(labels,"イントロン",points[Math.floor((D.exon1.length+D.intron.length/2))],0,39)}
 if(phase==="splice"){
  const loop=Array.from({length:12},(_,i)=>{const a=i/(11)*Math.PI*1.85;return V(Math.sin(a)*1.4,-3.15+Math.cos(a)*1.25,.2*Math.cos(a*2))});strand(root,loop,[...D.intron],C.intron,{r:.15,baseY:-.13,baseZ:.20});link(root,loop[0],loop[5],.11,C.intron);marker(labels,"除去されたイントロン",V(0,-3.5,.7),0,37);
  organic(root,V(0,1.2,-.7),V(1.1,.62,.75),C.pol,8,.80);marker(labels,"スプライソソーム（模式）",V(0,1.6,-.3),0,-28)
 }
 return {root,labels,bounds:new T.Box3(V(-13,-5,-3),V(13,4,3)),count:N};
}
const aaColors=[0xe2ac56,0xe08373,0x8cb28b,0x7998c3];
function trna(root,x,y,color,aa,index,labels,site,loaded=true,tip=0){
 const g=new T.Group;g.position.set(x,y,1.2);root.add(g);
 const p=[V(-.42,0,.15),V(-.68,.6,.13),V(-.73,1.22,.1),V(-.2,1.92,0),V(.63,2.33,-.03),V(1.24,2.36,-.06),V(1.50,2.76,-.03)];
 const q=[V(.15,0,.35),V(.26,.6,.35),V(.23,1.17,.3),V(.36,1.53,.2),V(.94,1.83,.13),V(1.5,1.92,.05),V(1.75,2.45,-.04)];
 tube(g,p,.16,color);tube(g,q,.16,color);for(let j=0;j<p.length;j++){link(g,p[j],q[j],.12,color);ball(g,p[j],.18,color);ball(g,q[j],.18,color)}
 for(let j=0;j<3;j++){const a=V(-.48+j*.32,-.05,.25);ball(g,a,.16,baseColors[D.anti[index]?.[j]]||color);link(g,a,V(a.x,-.33,a.z),.065,color)}
 if(loaded){const a=V(1.52,2.95+tip,-.03);ball(g,a,.34,aaColors[aa]||C.peptide,1,1,1,sphere);link(g,p.at(-1),a,.105,color)}
 if(labels)marker(labels,site+" tRNA",V(x-.3,y+1.05,1.6),site==="E"?-38:site==="A"?42:0,-22);
 return V(x+1.52,y+2.95+tip,1.17);
}
function translation(step,f){
 const root=new T.Group,labels=[],phase=step.phase,i=step.index,pindex=phase==="start"?0:phase==="entry"||phase==="bond"?i-1:phase==="shift"?i:3,next=pindex+1;
 const diss=phase==="release"?Math.max(.45,f)*1.3:0;
 // Large and small subunits form the channel, drawn as cutaway-like educational lobes behind tRNA.
 const upper=new T.Group,lower=new T.Group;upper.position.y=diss;lower.position.y=-diss;root.add(upper,lower);
 organic(upper,V(-2.45,2.10,-1.25),V(2.35,1.76,1.65),C.large,11,.91);
 organic(upper,V(0,2.44,-1.6),V(2.5,2.03,1.72),0x8eafbf,12,.94);
 organic(upper,V(2.5,2.0,-1.1),V(2.35,1.59,1.62),0x7e9eb5,13,.91);
 organic(upper,V(3.25,3.05,-1.1),V(1.18,1.1,1.2),0x93aebe,14,.93);
 organic(lower,V(-2.7,-1.45,-.62),V(2.1,.94,1.35),C.small,15,.91);organic(lower,V(0,-1.7,-.7),V(2.7,1.02,1.34),0x8cb5a3,16,.91);
 organic(lower,V(2.8,-1.30,-.65),V(2.1,.93,1.25),C.small,17,.91);
 const ps=[];for(let k=0;k<D.mature.length;k++){const j=Math.floor(k/3),s=k%3;ps.push(V((j-pindex)*2.85+(s-1)*.48,-.75,1.25))}
 strand(root,ps,[...D.mature],C.mrna,{r:.13,noBases:true});
 for(let j=0;j<D.codons.length;j++){const x=(j-pindex)*2.85;for(let k=0;k<3;k++){const p=ps[j*3+k];const q=p.clone().add(V(0,.27,.07));ball(root,q,.19,baseColors[D.codons[j][k]],.85,1.02);link(root,p,q,.08,C.mrna)}marker(labels,D.codons[j],V(x,-.9,1.85),0,24)}
 marker(labels,"5′",ps[0],-18,24);marker(labels,"3′",ps.at(-1),18,24);marker(labels,"E",V(-2.85,-2.2,.8),0,7);marker(labels,"P",V(0,-2.2,.8),0,7);marker(labels,"A",V(2.85,-2.2,.8),0,7);
 let end=null,chainLength=phase==="bond"?i+1:phase==="release"||phase==="stop"?4:pindex+1;
 if(phase!=="release"){
  const boundAtA=phase==="bond",pLoaded=!boundAtA;
  const pp=trna(root,0,-.25,C.trnaP,pindex,pindex,labels,"P",pLoaded);
  if(pLoaded)end=pp;
  if(phase==="entry"||phase==="bond"){const ap=trna(root,2.85,-.25,C.trnaA,i,i,labels,"A",true);if(boundAtA)end=ap}
  if(phase==="shift"&&i>0)trna(root,-2.85,-.25,C.trnaE,i-1,i-1,labels,"E",false);
  if(phase==="stop"){organic(root,V(3.2,1.1,1.7),V(.53,1.42,.48),C.release,19);marker(labels,"放出因子",V(3.2,1.8,1.7),67,-25)}
 }else end=V(-.2,3.3+diss,1.45);
 if(end){let last=end;for(let n=chainLength-1;n>=0;n--){const j=chainLength-1-n,p=j===0?end:end.clone().add(V(-j*.63,.46*j,.24*Math.sin(j)));if(j>0)link(root,last,p,.14,C.peptide);ball(root,p,.33,aaColors[n],1.0,1.0,1,sphere);last=p;marker(labels,D.aa[n],p,-10,-25-j*5)}if(chainLength>1)marker(labels,"N末端",last,-27,28)}
 marker(labels,"大サブユニット",V(-3.5,3.35+diss,-.3),-22,-22);marker(labels,"小サブユニット",V(3.4,-1.8-diss,-.3),40,23);
 return {root,labels,bounds:new T.Box3(V(-10,-4,-3),V(13,6.6,3.8)),pindex,index:i,chainLength};
}
const makeProcess=(lesson,step,f)=>lesson==="transcription"?transcription(step,f):lesson==="processing"?processing(step,f):translation(step,f);
function unpack(s){const bytes=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),v=new DataView(bytes.buffer),points=[];for(let i=0;i<v.byteLength;i+=6)points.push(V(v.getInt16(i,true)/10,v.getInt16(i+2,true)/10,v.getInt16(i+4,true)/10));return points}
const cache=new Map();
async function fetchStructure(id){
 if(cache.has(id))return cache.get(id);const res=await fetch(id.toLowerCase()+".json.gz");if(!res.ok)throw Error("座標データ："+res.status);
 const raw=await res.arrayBuffer(),gzip=new Uint8Array(raw)[0]===31;
 const text=gzip?await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("gzip"))).text():new TextDecoder().decode(raw);
 const data=JSON.parse(text);if(data.id!==id||!data.groups?.length)throw Error("構造データが不正です");cache.set(id,data);return data
}
const kindInfo={
 pol:["RNAポリメラーゼII","12種類のタンパク質サブユニットからなる酵母のPol II。DNA・RNAを保持する溝と、RNA伸長を行う活性中心を含む。"],
 template:["鋳型DNA","RNA合成の鋳型となるDNA鎖。実測構造ではRNAとのハイブリッドが含まれる。"],coding:["非鋳型DNA","伸長複合体に含まれるもう一方のDNA鎖。"],rna:["生成RNA","伸長途中のRNA。鋳型DNAと相補的に結合している。"],
 large:["大サブユニット（50S）","細菌型の大型サブユニット。23S・5S rRNAとタンパク質からなり、ペプチド結合形成の中心を含む。"],small:["小サブユニット（30S）","16S rRNAとタンパク質からなり、mRNAとtRNAのコドン認識を担う。"],
 trnaE:["E部位のtRNA","出口側のtRNA。4V6FのmRNAに沿った位置からE部位に対応づけた。"],trnaP:["P部位のtRNA","ペプチジルtRNAの部位。4V6FのmRNAに沿った位置からP部位に対応づけた。"],trnaA:["A部位のtRNA","アミノアシルtRNAの受け入れ部位。4V6FのmRNAに沿った位置からA部位に対応づけた。"],mrna:["mRNA","リボソーム内を通るメッセンジャーRNA。3つのtRNAのアンチコドンと近接する。"]};
function makeActual(data,trace=false){
 const root=new T.Group(),scale=12/data.maxRadius,sets=new Map(),dummy=new T.Object3D;
 for(const item of data.groups){
  const k=item.kind,key=k==="pol"?"pol-"+item.id:k;if(!sets.has(key)){const g=new T.Group;root.add(g);sets.set(key,{key,kind:k,node:g,items:[],anchor:V(),box:new T.Box3});}
  const group=sets.get(key);group.items.push(item);
  const pts=unpack(trace?item.representative:item.dense).map(v=>v.multiplyScalar(scale));const r=(trace?(item.protein?1.8:2.15):item.radius)*scale;
  const inst=new T.InstancedMesh(atomGeo,new T.MeshStandardMaterial({roughness:.65,metalness:0}),pts.length);
  const base=new T.Color(C[k]||C.pol);if(k==="pol"){base.setHSL(.58 + (item.entity%4)*.025,.24+(item.entity%3)*.08,.45+(item.entity%5)*.06)}else if((k==="large"||k==="small")&&item.protein)base.lerp(new T.Color(0xc8c9bd),.4);
  for(let j=0;j<pts.length;j++){dummy.position.copy(pts[j]);dummy.scale.setScalar(r);dummy.quaternion.identity();dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix);inst.setColorAt(j,base);group.box.expandByPoint(pts[j]);}
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();inst.userData.key=key;inst.userData.chain=item.auth;group.node.add(inst);
  if(trace){const connections=[];for(let j=1;j<pts.length;j++){if(pts[j-1].distanceTo(pts[j])<scale*(item.protein?5.2:8.6))connections.push([pts[j-1],pts[j]])}
   const m=new T.InstancedMesh(cyl,new T.MeshStandardMaterial({color:base,roughness:.65}),connections.length);
   connections.forEach(([a,b],j)=>{const d=b.clone().sub(a);dummy.position.copy(a).lerp(b,.5);dummy.quaternion.setFromUnitVectors(up,d.normalize());dummy.scale.set(r*.48,d.length(),r*.48);dummy.updateMatrix();m.setMatrixAt(j,dummy.matrix)});m.computeBoundingSphere();m.userData.key=key;group.node.add(m)}
 }
 for(const g of sets.values()){g.box.getCenter(g.anchor);g.node.userData.key=g.key;const info=kindInfo[g.kind];g.name=g.kind==="pol"?("Pol II サブユニット "+(g.items[0].entity-3)+"（"+g.items[0].auth+"鎖）"):info[0];g.description=g.kind==="pol"?info[1]+" 原典："+g.items[0].description+"。":info[1];}
 return {root,sets,data,bounds:new T.Box3(V(-12,-12,-12),V(12,12,12))};
}
window.ExpressionModels={makeProcess,dispose,fetchStructure,makeActual,kindInfo};
})();
