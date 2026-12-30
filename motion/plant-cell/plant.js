const parts=[
 [
  "細胞壁",
  "Cell wall",
  "#a49c59",
  [
   -3.33,
   1.62,
   0.48
  ],
  "セルロースを主成分とする細胞壁は、細胞の形を保ち、膨圧を受け止める。細胞膜の外側にある。",
  "セルロースを主成分とし、細胞の形を保つ構造は？"
 ],
 [
  "細胞膜",
  "Plasma membrane",
  "#319a90",
  [
   3.05,
   -1.67,
   0.35
  ],
  "リン脂質二重層を基本とする膜。細胞壁の内側に位置し、物質の出入りを選択的に調節する。",
  "細胞壁の内側で物質の出入りを調節する構造は？"
 ],
 [
  "液胞",
  "Central vacuole",
  "#75afd1",
  [
   0.42,
   0.03,
   0.58
  ],
  "成熟した植物細胞では中央に大きな液胞が発達することが多い。水や溶質を蓄え、膨圧の維持などに関わる。",
  "水や溶質を蓄え、膨圧の維持に関わる大きな細胞小器官は？"
 ],
 [
  "液胞膜",
  "Tonoplast",
  "#478fbd",
  [
   1.87,
   0.6,
   0.28
  ],
  "液胞を囲む膜。細胞質基質と液胞内の液を隔て、イオンなどの輸送を調節する。",
  "液胞と細胞質基質を隔てる膜は？"
 ],
 [
  "核",
  "Nucleus",
  "#9769b4",
  [
   -2.2,
   0.26,
   0.98
  ],
  "二重の核膜で囲まれ、細胞のDNAの大部分を収める。大型の液胞により細胞の周辺に位置する場合が多い。",
  "細胞のDNAの大部分を収める細胞小器官は？"
 ],
 [
  "葉緑体",
  "Chloroplast",
  "#3a9a68",
  [
   0.85,
   1.81,
   0.74
  ],
  "光合成を行う。内部のチラコイド膜には光合成色素があり、重なった構造をグラナという。光を利用する反応はチラコイド膜で、二酸化炭素の固定はストロマで行われる。",
  "光合成を行い、グラナをもつ細胞小器官は？"
 ],
 [
  "ミトコンドリア",
  "Mitochondrion",
  "#d77b4e",
  [
   -0.96,
   -1.79,
   0.66
  ],
  "細胞呼吸に関わり、ATPを合成する。植物細胞にも存在し、光がないときも呼吸は行われる。",
  "植物細胞にも存在し、呼吸によってATPの合成に関わるのは？"
 ],
 [
  "ゴルジ体",
  "Golgi apparatus",
  "#d09a31",
  [
   2,
   -1.56,
   0.69
  ],
  "扁平な膜の袋が重なる。タンパク質などの加工・仕分けに加え、細胞壁を構成する一部の多糖の合成にも関わる。",
  "扁平な膜の袋が重なり、物質の加工や仕分けを行うのは？"
 ],
 [
  "細胞質基質",
  "Cytosol",
  "#a1c7af",
  [
   -0.15,
   -1.69,
   0.28
  ],
  "細胞小器官の周囲を満たす水溶液。解糖系など、さまざまな代謝反応の場となる。",
  "細胞小器官の間を満たし、解糖系などの反応が起こるのは？"
 ],
 [
  "粗面小胞体",
  "Rough endoplasmic reticulum",
  "#5a88bb",
  [
   -2.6,
   0.72,
   0.66
  ],
  "膜の表面にリボソームが付着する。分泌タンパク質や膜タンパク質などの合成に関わる。",
  "表面にリボソームが付き、分泌タンパク質などの合成に関わるのは？"
 ],
 [
  "リボソーム",
  "Ribosome",
  "#374766",
  [
   -2.63,
   -0.58,
   0.5
  ],
  "mRNAの情報に従ってアミノ酸をつなぎ、タンパク質を合成する。細胞質基質に遊離したものと粗面小胞体に結合したものがある。",
  "mRNAを読み取ってタンパク質を合成する粒子は？"
 ]
];
const $=s=>document.querySelector(s),canvas=$("canvas"),stage=$("#stage"),T=THREE;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,40),model=new T.Group();
camera.position.z=14;scene.add(model,new T.HemisphereLight(0xfffcf3,0xc8ddd2,1.28));
function light(x,y,z,power,color){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
light(-4,6,8,1.85,0xfff5df);light(5,3,-4,1.25,0xd0edff);light(3,-5,5,.42,0xe9f5ff);
const {sin,cos,PI,sqrt}=Math, mats=new Map();
const sphere=new T.SphereGeometry(1,32,24), cylinder=new T.CylinderGeometry(1,1,1,22,1);
let seed=8067;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function mat(id,color,shine=24,vertexColors=false){
 const key=[id,color,shine,vertexColors].join(":");
 if(!mats.has(key)){const m=new T.MeshPhongMaterial({color,shininess:shine,specular:0x353d36,side:T.DoubleSide,vertexColors});m.userData.id=id;mats.set(key,m)}
 return mats.get(key)
}
function mesh(id,color,geo,x=0,y=0,z=0,shine=24,vertexColors=false){const m=new T.Mesh(geo,mat(id,color,shine,vertexColors));m.position.set(x,y,z);model.add(m);return m}
function ball(id,color,x,y,z,a,b=a,c=a,angle=0,shine=26){const m=mesh(id,color,sphere,x,y,z,shine);m.scale.set(a,b,c);m.rotation.z=angle;return m}
function tube(id,color,r,points,closed=false){return mesh(id,color,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)),closed),Math.max(22,points.length*2),r,8,closed),0,0,0,16)}
function path(points,n=128){const c=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)),true,"centripetal");return Array.from({length:n},(_,i)=>{const p=c.getPoint(i/n);return [p.x,p.y]})}
function ring(curve,sx,sy,z,cx=0,cy=0,wave=0){return curve.map(([x,y],i)=>[cx+x*sx,cy+y*sy,z+wave*sin(i/curve.length*PI*6+.4)])}
// Closed surfaces join the successive rings. The outer ring is open at the cut face.
function loft(id,color,rings,shine=14,variation=0){
 const n=rings[0].length,positions=[],indices=[],colors=[],base=new T.Color(color);
 rings.forEach((r,j)=>r.forEach((p,i)=>{positions.push(...p);if(variation){const f=1+variation*(.45*sin(i*.71+j*.6)+.3*cos(i*1.67-j*.9)+.25*sin(i*.16+j*1.4));colors.push(base.r*f,base.g*f,base.b*f)}}));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=j*n+i,b=j*n+k,c=(j+1)*n+i,d=(j+1)*n+k;indices.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setIndex(indices);if(variation)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 return mesh(id,variation?"#ffffff":color,g,0,0,0,shine,!!variation)
}
// A shallow, gently curved section surface. The contour defines the organelle, not a sphere.
function face(id,color,curve,cx,cy,z,relief,shine=15,variation=0){
 const n=curve.length,rings=12,positions=[cx,cy,z+relief],indices=[],colors=[],base=new T.Color(color);
 function shade(i,j){const [ox,oy]=curve[i%curve.length],x=ox*j/rings,y=oy*j/rings;const f=1+variation*(.50*sin(x*7+y*2)+.32*cos(y*9-x*3)+.18*sin(x*15+y*11));return[base.r*f,base.g*f,base.b*f]}
 if(variation)colors.push(...shade(0,0));
 for(let j=1;j<=rings;j++){const f=j/rings;curve.forEach(([x,y],i)=>{positions.push(cx+x*f,cy+y*f,z+relief*(1-f*f)+.009*sin(i*.16+j)*f*(1-f));if(variation)colors.push(...shade(i,j))})}
 for(let i=0;i<n;i++){const k=(i+1)%n;indices.push(0,i+1,k+1)}
 for(let j=0;j<rings-1;j++)for(let i=0;i<n;i++){const k=(i+1)%n,a=j*n+i+1,b=j*n+k+1,c=(j+1)*n+i+1,d=(j+1)*n+k+1;indices.push(a,c,b,b,c,d)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setIndex(indices);if(variation)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();return mesh(id,variation?"#ffffff":color,g,0,0,0,shine,!!variation)
}
function scaleCurve(c,sx,sy=sx){return c.map(([x,y])=>[x*sx,y*sy])}
function ellipse(a,b,n=80,rough=.025,phase=0){return Array.from({length:n},(_,i)=>{const t=i/n*2*PI,f=1+rough*(sin(3*t+phase)+.5*cos(5*t-phase));return[a*cos(t)*f,b*sin(t)*f]})}
// Geometry is deliberately open at the observation plane; outer walls curve back into a continuous shell.
const outer=path([[-3.41,-1.62],[-2.95,-2.30],[-1.37,-2.47],[.27,-2.52],[2.45,-2.37],[3.26,-1.82],[3.48,-.45],[3.39,1.18],[2.95,2.14],[1.51,2.47],[-.24,2.44],[-2.13,2.27],[-3.23,1.77],[-3.50,.35]]);
loft(0,"#8f8950",[ring(outer,.88,.88,-1.35),ring(outer,.96,.96,-1.13),ring(outer,1.006,1.006,-.43),ring(outer,1,1,.28)],12,.065);
face(0,"#a29c5f",scaleCurve(outer,.88),0,0,-1.35,-.03,12,.07);
loft(0,"#beb77b",[ring(outer,1,1,.28),ring(outer,.988,.984,.335),ring(outer,.967,.957,.35)],10,.065);
loft(0,"#ded6a0",[ring(outer,.967,.957,.35),ring(outer,.938,.919,.354),ring(outer,.925,.904,.315)],10,.075);
loft(0,"#bcb77e",[ring(outer,.925,.904,.315),ring(outer,.916,.894,.27)],10,.06);
// Fine cellulose-like striations run along the outer and cut wall; they are schematic, not literal fibril scale.
for(let i=0;i<3;i++)tube(0,["#c4ba85","#d0c58f","#b6af74"][i],.012,ring(outer,.981-i*.018,.976-i*.024,.355+.006*i),true);
for(let i=0;i<5;i++)tube(0,i%2?"#a49e65":"#b0aa70",.011,ring(outer,1.004,1.004,-.77+i*.17,0,0,.015),true);
// Plasma membrane follows the inner wall, not a separate rectangular board.
loft(1,"#2d9184",[ring(outer,.918,.899,.27),ring(outer,.912,.889,.34),ring(outer,.899,.873,.34),ring(outer,.892,.865,.245)],24,.04);
tube(1,"#65bbac",.018,ring(outer,.908,.884,.354),true);
const cytocurve=scaleCurve(outer,.895,.87);
face(8,"#b8d8c2",cytocurve,0,0,.22,.045,14,.10);
loft(8,"#a3c6ab",[ring(outer,.892,.865,.245),ring(outer,.86,.84,-.76)],13,.05);
// Vacuole occupies the center with a shaped, broad cross section. The narrow envelope is the tonoplast.
const vac=path([[-1.83,.28],[-1.47,1.06],[-.64,1.42],[.35,1.51],[1.31,1.32],[1.78,.76],[1.9,.03],[1.69,-.70],[1.16,-1.23],[.28,-1.43],[-.61,-1.4],[-1.3,-1.12],[-1.68,-.64]],112);
const vx=.33,vy=.02;
loft(3,"#519abf",[ring(vac,1,1,.278,vx,vy),ring(vac,.992,.986,.36,vx,vy),ring(vac,.963,.951,.38,vx,vy),ring(vac,.95,.943,.318,vx,vy)],22,.055);
face(2,"#a7d3e6",scaleCurve(vac,.957,.945),vx,vy,.322,.115,12,0);
// Fine particulate detail is confined to cytoplasmic areas, never used to fill the vacuole.
const specks=[];
function dot(id,color,x,y,z,r){specks.push([id,color,x,y,z,r])}
function inside(x,y,c){let ok=false;for(let i=0,j=c.length-1;i<c.length;j=i++){const a=c[i],b=c[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])ok=!ok}return ok}
for(let i=0,attempt=0;i<950&&attempt<7000;attempt++){const x=(rand()-.5)*6.5,y=(rand()-.5)*4.7;if(!inside(x,y,cytocurve)||inside(x-vx,y-vy,vac))continue;i++;dot(8,i%3===0?"#86b99e":i%3===1?"#d7e7d1":"#a4c9bc",x,y,.279+rand()*.018,.009+.025*rand()**2)}
// Nucleus: double-envelope rim, exposed nucleoplasm, nucleolus and fine chromatin granules.
const nx=-2.10,ny=.14,nu=ellipse(.69,.68,88,.034,.6);
loft(4,"#8061a6",[ring(nu,.86,.86,.26,nx,ny),ring(nu,1.04,1.04,.47,nx,ny),ring(nu,1,1,.60,nx,ny),ring(nu,.91,.91,.61,nx,ny)],22,.045);
tube(4,"#b197d2",.028,ring(nu,.965,.965,.622,nx,ny),true);
face(4,"#bfa0d2",scaleCurve(nu,.916),nx,ny,.615,.21,18,.10);
ball(4,"#8052a6",nx-.16,ny+.11,.825,.225,.208,.153,.2,25);
for(let i=0;i<104;i++){const a=rand()*PI*2,r=.22+.36*sqrt(rand()),x=nx+r*cos(a),y=ny+r*sin(a);if(Math.hypot(x-nx+.16,y-ny-.11)<.26)continue;dot(4,i%3===0?"#8b66ad":"#aa85c0",x,y,.615+.21*(1-(r/.66)**2)+.014,.012+rand()*.021)}
for(let i=0;i<36;i++){const a=i*PI*2/36;dot(4,"#765e9a",nx+.667*cos(a),ny+.65*sin(a),.615,.025)}
// Curved flattened cisternae around the nucleus; attached ribosomes distinguish rough ER.
function ribbon(id,color,points,halfWidth,zThick=.034){
 const points2=points.map((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1;return[p[0]-dy/l*halfWidth,p[1]+dx/l*halfWidth,p[2]]});
 const points3=points.map((p,i)=>[2*p[0]-points2[i][0],2*p[1]-points2[i][1],p[2]]);
 const outline=points2.concat([...points3].reverse()),n=outline.length;return loft(id,color,[outline.map(p=>[p[0],p[1],p[2]-zThick]),outline,outline.map(p=>[p[0],p[1],p[2]+zThick])],18,.025)
}
function sheet(id,col,pts,w){ // paired flattened tubes give a visible cisternal lumen.
 tube(id,col,w*.48,pts.map(p=>[p[0],p[1],p[2]-.032]));
 tube(id,col,w*.54,pts.map(p=>[p[0],p[1],p[2]+.035]));
}
for(let j=0;j<4;j++){const r=.72+j*.105;const ps=Array.from({length:37},(_,i)=>{const a=.98+i/36*2.52;return[nx+.83*r*cos(a)+.026*sin(9*a+j),ny+r*sin(a),.49+.028*sin(6*a+j)]});
 sheet(9,j%2?"#759fca":"#527eaf",ps,.103);for(let i=1;i<ps.length;i+=2){const p=ps[i];dot(10,"#334768",p[0]+.015*sin(i),p[1],p[2]+.101,.028+.007*rand())}
}
for(let j=0;j<3;j++){const r=.74+j*.105;const ps=Array.from({length:24},(_,i)=>{const a=3.72+i/23*1.22;return[nx+.85*r*cos(a),ny+r*sin(a),.48+.033*sin(7*a+j)]});sheet(9,"#6b94c1",ps,.094);ps.forEach((p,i)=>{if(i%3===0)dot(10,"#334768",p[0],p[1],p[2]+.094,.03)})}
// Chloroplast cutaway: two envelope contours, visible stroma, internal grana stacks and connecting lamellae.
function chloroplast(x,y,angle,s,phase){
 const a=.70*s,b=.36*s,z=.34;
 const C=ellipse(a,b,70,.045,phase).map(([u,v])=>[u*cos(angle)-v*sin(angle),u*sin(angle)+v*cos(angle)]);
 const at=(u,v,h)=>[x+s*(u*cos(angle)-v*sin(angle)),y+s*(u*sin(angle)+v*cos(angle)),h];
 loft(5,"#428452",[ring(C,.83,.83,z,x,y),ring(C,1.035,1.035,z+.13,x,y),ring(C,1,1,z+.25,x,y),ring(C,.918,.918,z+.27,x,y)],21,.06);
 tube(5,"#86b97d",.022*s,ring(C,.95,.94,z+.276,x,y),true);
 face(5,"#9acb8b",scaleCurve(C,.909,.90),x,y,z+.27,.025,14,.06);
 const sites=[[-.40,-.09],[-.25,.105],[-.06,-.105],[.12,.10],[.30,-.09],[.44,.07]];
 const axis=new T.Vector3(-sin(angle)*.86,cos(angle)*.86,.51).normalize();
 for(let j=0;j<sites.length;j++){
  const [u,v]=sites[j],center=new T.Vector3(...at(u,v,z+.34));const n=4+((j+Math.round(phase*2))%3),radius=(.085+.018*sin(j+phase))*s;
  if(j>0){const p=sites[j-1];tube(5,"#599665",.027*s,[at(p[0],p[1],z+.35),at((p[0]+u)/2,(p[1]+v)/2+.035,z+.35),at(u,v,z+.35)])}
  for(let k=0;k<n;k++){const p=center.clone().addScaledVector(axis,(k-(n-1)/2)*.039*s);const m=mesh(5,k%2===0?"#256943":"#3e9057",cylinder,p.x,p.y,p.z,14);m.scale.set(radius,.029*s,radius);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)}
 }
 for(let i=0;i<16;i++){const u=(rand()-.5)*1.06,v=(rand()-.5)*.44;if((u/.57)**2+(v/.27)**2<1){dot(5,"#6da972",...at(u,v,z+.304),.013*s)}}
}
// Positions sit in the peripheral cytoplasm around the central vacuole.
chloroplast(-2.15,1.50,.29,1.01,.6);
chloroplast(-.56,1.90,.02,.94,1.1);
chloroplast(.94,1.91,-.10,.98,2.2);
chloroplast(2.66,.87,-1.02,1.02,.8);
chloroplast(2.69,-.50,1.28,.84,1.8);
chloroplast(.64,-1.86,-.14,1.04,1.3);
chloroplast(-2.19,-1.49,-.50,.92,2.4);
// Mitochondria with a double rim, exposed matrix and continuous folded inner membrane.
function mitochondrion(x,y,a,s,phase){
 const C=ellipse(.52*s,.257*s,64,.035,phase).map(([u,v])=>[u*cos(a)-v*sin(a),u*sin(a)+v*cos(a)]),z=.35;
 const at=(u,v,h)=>[x+s*(u*cos(a)-v*sin(a)),y+s*(u*sin(a)+v*cos(a)),h];
 loft(6,"#b9603d",[ring(C,.86,.86,z,x,y),ring(C,1.035,1.035,z+.11,x,y),ring(C,1,1,z+.19,x,y),ring(C,.88,.87,z+.20,x,y)],20,.06);
 tube(6,"#e7a16e",.022*s,ring(C,.94,.92,z+.212,x,y),true);
 face(6,"#ad593c",scaleCurve(C,.87,.85),x,y,z+.20,.024,16,.055);
 const points=Array.from({length:68},(_,i)=>{const t=i/67;return at(-.41+.82*t,.155*sin(t*8*PI+.4)*sqrt(Math.max(0,1-((t-.5)*1.7)**2)),z+.264)});
 tube(6,"#ffc08a",.043*s,points); 
}
mitochondrion(-.86,-1.84,.15,1.12,.6);
mitochondrion(2.12,1.61,-.50,.81,1.3);
mitochondrion(-2.84,-.79,-1.21,.69,1.9);
mitochondrion(.19,1.55,.10,.56,1.1);
// Golgi stack: curved flat cisternae, buds and adjacent vesicles.
for(let j=0;j<6;j++){const ps=Array.from({length:26},(_,i)=>{const t=i/25;return[1.48+.95*t-.032*j,-1.91+j*.105+.17*(2*t-1)**2+.05*sin(t*PI),.47+.053*sin(t*PI)+j*.012]});sheet(7,j%2?"#e7bb58":"#cf9b32",ps,.09);for(const p of [ps[0],ps[ps.length-1]])ball(7,"#e8b94d",...p,.07,.06,.05)}
for(let i=0;i<13;i++){const x=1.41+rand()*1.20,y=-1.85+rand()*.62;if(y<-1.29)ball(7,i%2?"#edb953":"#d5a33e",x,y,.54,.032+rand()*.045)}
// Free ribosomes remain small and scattered only through the cytosol.
for(let i=0,attempt=0;i<125&&attempt<1800;attempt++){const x=(rand()-.5)*6.3,y=(rand()-.5)*4.5;if(!inside(x,y,cytocurve)||inside(x-vx,y-vy,vac)||Math.hypot(x-nx,y-ny)<.72)continue;i++;dot(10,"#405371",x,y,.315+rand()*.035,.022+rand()*.017)}
for(let i=0;i<16;i++){const x=-2.72+rand()*.35,y=-.48+rand()*.20;dot(10,"#405371",x,y,.352,.031)}
// Instanced details keep the many organelle and cytosol particles inexpensive.
for(const id of new Set(specks.map(p=>p[0]))){const batch=specks.filter(d=>d[0]===id),geometry=new T.SphereGeometry(1,9,7),material=new T.MeshPhongMaterial({color:0xffffff,shininess:15,vertexColors:false});material.userData.id=id;const m=new T.InstancedMesh(geometry,material,batch.length);for(let i=0;i<batch.length;i++){const [_,color,x,y,z,r]=batch[i];m.setMatrixAt(i,new T.Matrix4().makeScale(r,r,r).setPosition(x,y,z));m.setColorAt(i,new T.Color(color))}m.instanceMatrix.needsUpdate=true;model.add(m)}

const preview=document.body.classList.contains("preview")
let selected=-1, labels=false, rotating=false, zoom=1, width,height
let order=[], score=0, answered=false
const list=[], pins=[], leaders=[]
const quiz=$("#quiz"), next=$("#next"), spin=$("#spin")
parts.forEach(([name,,color],id)=>{
 for(const target of [list,pins]){
  const button=document.createElement("button")
  button.style.setProperty("--color",color)
  button.innerHTML="<i></i>"+name
  button.onclick=()=>choose(id)
  if(target===pins)button.className="pin"
  target.push(button)
  const parent=target===list?$("#list"):stage
  parent.append(button)
 }
 const line=document.createElement('span');line.className='leader';line.hidden=true;line.setAttribute('aria-hidden','true');stage.append(line);leaders.push(line);
})
function explain(title,en,detail){
 $("h2").textContent=title
 $("article em").textContent=en
 $("article p").textContent=detail
}
function highlight(id){
 selected=id
 list.forEach((button,i)=>{
  button.classList.toggle("on",i===id)
  pins[i].classList.toggle("on",i===id)
 })
 if(id>=0)list[id].scrollIntoView({block:"nearest",inline:"nearest"})
 for(const mesh of model.children){
  mesh.material.emissive.setHex(mesh.material.userData.id===id && id>=0 ? 0x263527:0)
 }
 draw()
}
function choose(id){
 if(order.length){
  if(answered)return
  answered=true
  const correct=order[0]
  score+=Number(id===correct)
  explain((id===correct?"正解！ ":"正解は ")+parts[correct][0],score+" / "+parts.length+" 正解",parts[correct][4])
  highlight(correct)
  next.hidden=false
  next.textContent=order.length===1?"結果を見る":"次へ →"
 }else{
  explain(parts[id][0],parts[id][1],parts[id][4])
  highlight(id)
 }
}
function question(){
 answered=false
 next.hidden=true
 highlight(-1)
 explain("第 "+(parts.length-order.length+1)+" 問","全 "+parts.length+" 問",parts[order[0]][5]+"　一覧から選ぼう。")
}
function explore(){
 order=[]
 next.hidden=true
 quiz.textContent="確認クイズ　→"
 highlight(-1)
 explain("断面を観察","Plant cell",flat?"この端末では3D描画が利用できません。一覧とクイズで学習できます。":"ドラッグで回転。模型や構造一覧を選ぶと、名称と働きが表示されます。成熟した光合成を行う植物細胞の模式断面です。")
}
quiz.onclick=()=>{
 if(order.length)return explore()
 order=parts.map((_,i)=>i)
 for(let i=order.length-1;i>0;i--){
  const j=Math.floor(rand()*(i+1))
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 score=0
 quiz.textContent="観察に戻る"
 question()
}
next.onclick=()=>{
 order.shift()
 if(order.length)return question()
 explore()
 explain(score+" / "+parts.length+" 正解","Quiz result","一覧から構造を選ぶと、形と働きを復習できます。")
}
let renderer,flat=false;
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));}
catch(e){flat=true;const msg=document.createElement("div");msg.className="render-fallback";msg.textContent="WebGLを利用できません。構造一覧から学習できます。";stage.append(msg);renderer={render(){},setSize(){}};}
function draw(){
 if(!renderer)return
 if(!width||!height)return; const bottom=preview?0:58; if(height<=bottom)return
 const scale=Math.min((width-24)/(width>720&&labels?9.4:7.45),(height-bottom-15)/5.55)*zoom
 camera.left=-width/2/scale
 camera.right=-camera.left
 camera.top=(height/2-bottom*.48)/scale
 camera.bottom=camera.top-height/scale
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 const entries=[],placed=[];
 for(let i=0;i<pins.length;i++){pins[i].hidden=true;leaders[i].hidden=true;
  if(preview||flat||order.length&&!answered||(!labels&&i!==selected))continue;
  const v=model.localToWorld(new T.Vector3(...parts[i][3])).project(camera);
  const x=(v.x+1)*width/2,y=(1-v.y)*height/2;
  if(x<2||x>width-2||y<2||y>height-bottom-2)continue;
  entries.push({i,x,y,side:x<width/2?-1:1});
 }
 const wide=width>=650&&zoom<=1.15;
 if(wide){
  for(const side of [-1,1]){
   const group=entries.filter(e=>e.side===side).sort((a,b)=>a.y-b.y);
   const gap=34,top=19,limit=height-bottom-18;
   if(group.length*gap>limit-top+gap){const protectedEntry=group.find(e=>e.i===selected);while(group.length*gap>limit-top+gap&&group.length>1){let ix=group.findLastIndex(e=>e!==protectedEntry);group.splice(ix,1)}}
   let last=top-gap;for(const e of group){e.targetY=Math.max(e.y,last+gap,top);last=e.targetY}
   if(last>limit){const d=last-limit;for(const e of group)e.targetY-=d}
   for(const e of group){const pin=pins[e.i];pin.hidden=false;const w=pin.offsetWidth/2,h=pin.offsetHeight/2;const cx=side<0?Math.max(w+10,Math.min(width*.17,e.x-w-24)):Math.min(width-w-10,Math.max(width*.83,e.x+w+24));const cy=Math.max(h+3,Math.min(limit,e.targetY));position(e,cx,cy,side,w)}
  }
 }else{
  entries.sort((a,b)=>Number(b.i===selected)-Number(a.i===selected));
  for(const e of entries){const pin=pins[e.i];pin.hidden=false;const w=pin.offsetWidth/2,h=pin.offsetHeight/2;const cy=Math.max(h+4,e.y-25),cx=Math.max(w+4,Math.min(width-w-4,e.x));if(cy>height-bottom-h||placed.some(p=>Math.abs(p.x-cx)<w+p.w+4&&Math.abs(p.y-cy)<h+p.h+4)){pin.hidden=true;continue}placed.push({x:cx,y:cy,w,h});position(e,cx,cy,0,w)}
 }
 function position(e,cx,cy,side,w){
  const pin=pins[e.i],line=leaders[e.i];pin.style.left=cx+'px';pin.style.top=cy+'px';
  const x2=side===0?cx:cx-side*w,dx=x2-e.x,dy=cy-e.y;
  line.hidden=false;line.style.left=e.x+'px';line.style.top=e.y+'px';line.style.width=Math.hypot(dx,dy)+'px';line.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
 }

}
let previous=0, frame
function animate(time){
 model.rotation.y=.58*Math.sin(time*.00055); model.rotation.x=-.25+.09*Math.sin(time*.0004)
 previous=time
 draw()
 frame=requestAnimationFrame(animate)
}
function rotate(on){
 if(on===rotating)return
 rotating=on
 spin.textContent=on?"Ⅱ 停止":"▷ 回転"
 if(on)frame=requestAnimationFrame(animate)
 else cancelAnimationFrame(frame)
}
spin.onclick=()=>rotate(!rotating)
$("#tags").onclick=()=>{
 labels=!labels
 $("#tags").classList.toggle("active",labels)
 $("#tags").setAttribute("aria-pressed",String(labels))
 draw()
}
function resize(){
 width=stage.clientWidth
 height=stage.clientHeight
 renderer?.setSize(width,height,false)
 draw()
}
function reset(){
 rotate(false)
 zoom=1
 model.rotation.set(-.26,-.20,.035)
 resize()
}
function magnify(factor){
 zoom=T.MathUtils.clamp(zoom*factor,.7,2)
 draw()
}
$("#plus").onclick=()=>magnify(1.2)
$("#out").onclick=()=>magnify(1/1.2)
$("#reset").onclick=reset
canvas.onwheel=e=>{
 e.preventDefault()
 magnify(Math.exp(-e.deltaY*.001))
}
let start
canvas.onpointerdown=e=>{
 if(!renderer||flat)return
 rotate(false)
 canvas.setPointerCapture(e.pointerId)
 start={x:e.clientX,y:e.clientY,tilt:model.rotation.x,angle:model.rotation.y}
}
canvas.onpointermove=e=>{
 if(!start)return
 if(flat){
  model.rotation.z+=(e.clientX-start.x)*.01
  start.x=e.clientX
  draw()
  return
 }
 model.rotation.y=T.MathUtils.clamp(start.angle+(e.clientX-start.x)*.008,-1.1,1.1)
 model.rotation.x=T.MathUtils.clamp(start.tilt+(e.clientY-start.y)*.008,-1.1,1.1)
 draw()
}
canvas.onpointercancel=()=>start=null
canvas.onpointerup=e=>{
 if(!start)return
 const distance=Math.hypot(e.clientX-start.x,e.clientY-start.y)
 start=null
 if(distance>6 || order.length || flat)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.offsetX/width*2-1,y:1-e.offsetY/height*2},camera)
 const id=ray.intersectObjects(model.children)[0]?.object.material.userData.id
 if(id>=0)choose(id)
}
reset()
explore()
new ResizeObserver(resize).observe(stage)