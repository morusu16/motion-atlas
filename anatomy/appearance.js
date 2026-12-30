(()=>{"use strict";
const T=window.THREE, byId=new Map(), palette={skeletal:0xcab99d,muscular:0xa54c43,arterial:0xbd3c35,venous:0x38699f,nervous:0xcfac62,connective:0x839e97,cardiac:0x9c414d,digestive:0xc68b65,respiratory:0xc47785,urinary:0x89605c,endocrine:0xc6a45c,lymphatic:0x88728e,sensory:0x9ba7ad,integumentary:0xb88f7b,reproductive:0xab859e};
const group={skull:0xdec5a6,jaw:0xd7b99a,hyoid:0xd9c6a4,neck:0xc8ae8e,thoracic:0xd0b89a,lumbar:0xc4a98a,sacrum:0xc2a386,sternum:0xd1bc9b,ribs_r:0xd9c5aa,ribs_l:0xd9c5aa,brain:0xb696b2,heart:0x9b384c,lung_r:0xb76d7d,lung_l:0xb76d7d,trachea:0x70a6ac,diaphragm:0xa15c55,liver:0x864238,spleen:0x8c557b,stomach:0xc69b70,pancreas:0xd8ad64,bile:0x778f48,small:0xc79770,large:0xb87c64,kidney_r:0x8c4948,kidney_l:0x8c4948,bladder:0xb79178,aorta:0xb93432,esophagus:0xbc8b7d};
const studyColors=[0xba665a,0x5b9b9e,0xc8a259,0x7385b2,0x9d798e,0x8aab7d,0xd69872,0x6d8eab,0xc28a9a,0x988cbd,0xa2ad5f,0x729d83,0xbd8271,0x7c96a4];
function hash(id){let h=2166136261;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);return h>>>0}
function boneTint(p){let n=p.en.toLowerCase();if(/cartilage|intervertebral disk|intervertebral disc/.test(n))return 0x77a6b1;if(/tooth|teeth/.test(n))return 0xe6d9bf;if(/gingiva/.test(n))return 0xc28283;if(/vertebra|atlas$|axis$|sacrum|coccyx/.test(n))return 0xc6ad90;if(/rib|sternum|manubrium|xiphoid/.test(n))return 0xd0bd9f;if(/phalanx|metacarpal|metatarsal/.test(n))return 0xd3c2a5;return 0xd6c2a3}
function sourceColor(p){const n=p.en.toLowerCase();if(p.category==="skeletal")return boneTint(p);if(p.category==="cardiac"&&/valve|leaflet|cusp/.test(n))return 0xdbc2a0;if(p.category==="cardiac"&&/cavity of right/.test(n))return 0x557da5;if(p.category==="cardiac"&&/cavity of left/.test(n))return 0xc15c5c;if(p.category==="respiratory"&&/bronch|trachea/.test(n))return 0x82a5aa;if(p.category==="nervous"&&/gyrus|cerebellum|hypothalamus|thalamus|pons|midbrain|medulla|lobe|cerebral hemisphere|corpus callosum|nucleus|insula/.test(n))return 0xb8a1b7;return palette[p.category]??p.color}
function prepare(overview,details){for(let p of details){byId.set(p.id,p);p.color=sourceColor(p)}for(let p of overview){p.color=group[p.id]??(p.system==="bone"?0xd2bda0:p.color)}}
function baseFor(g,id,mode){let p=byId.get(id),base=g.color;
 if(mode==="study"){if(p&&/cartilage|intervertebral disk|intervertebral disc/.test(p.en.toLowerCase()))return 0x77a6b1;return studyColors[hash(id)%studyColors.length]}
 if(p){if(g.category)return p.color;if(g.system==="bone")return p.category==="skeletal"?boneTint(p):p.color;if(["arterial","venous","cardiac","muscular","connective"].includes(p.category))return p.color;if(g.id==="lung_r"||g.id==="lung_l"||g.id==="trachea"){if(p.category==="respiratory")return p.color}}
 return base
}
// Mild concavity shading derived only from the source mesh normals and positions. No fake anatomical surface detail.
function curvature(geometry){const pos=geometry.attributes.position.array,n=geometry.attributes.normal.array,index=geometry.index.array,vc=pos.length/3,acc=new Float32Array(vc),count=new Uint16Array(vc);
 function edge(a,b){let ai=a*3,bi=b*3,dx=pos[ai]-pos[bi],dy=pos[ai+1]-pos[bi+1],dz=pos[ai+2]-pos[bi+2],len=Math.sqrt(dx*dx+dy*dy+dz*dz);if(len<1e-7)return;let k=((n[ai]-n[bi])*dx+(n[ai+1]-n[bi+1])*dy+(n[ai+2]-n[bi+2])*dz)/len;if(!Number.isFinite(k))return;k=Math.max(-1,Math.min(1,k));acc[a]+=k;acc[b]+=k;count[a]++;count[b]++}
 for(let i=0;i<index.length;i+=3){edge(index[i],index[i+1]);edge(index[i+1],index[i+2]);edge(index[i+2],index[i])}
 for(let i=0;i<vc;i++){let k=count[i]?acc[i]/count[i]:0;acc[i]=Math.max(.66,Math.min(1.04,1+Math.min(0,k)*.58+Math.max(0,k)*.08))}
 return acc
}
function colorGeometry(geometry,g,mode="anatomy"){let attr=geometry.getAttribute("color");if(!attr){attr=new T.BufferAttribute(new Float32Array(geometry.attributes.position.count*3),3);geometry.setAttribute("color",attr)}const arr=attr.array,shade=geometry.userData.shade||(geometry.userData.shade=curvature(geometry));for(const seg of g.segments||[{id:g.id,start:0,count:geometry.attributes.position.count}]){let color=new T.Color(baseFor(g,seg.id,mode));let tweak=mode==="anatomy"?(.94+(hash(seg.id)%11)/100):1;for(let i=seg.start;i<seg.start+seg.count;i++){let v=shade[i]*tweak;arr[i*3]=color.r*v;arr[i*3+1]=color.g*v;arr[i*3+2]=color.b*v}}attr.needsUpdate=true}
window.AnatomyAppearance={prepare,colorGeometry,baseFor,curvature};
})();
