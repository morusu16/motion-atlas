const parts=[["細胞壁","Cell wall","#9bc98a",[-3.02,2.1,0.5],"セルロースを主成分とする細胞壁は、細胞の形を保ち、膨圧を受け止める。細胞膜の外側にある。","セルロースを主成分とし、細胞の形を保つ構造は？"],["細胞膜","Plasma membrane","#45c5aa",[2.95,-1.82,0.65],"リン脂質二重層を基本とする膜。細胞壁の内側に位置し、物質の出入りを選択的に調節する。","細胞壁の内側で物質の出入りを調節する構造は？"],["液胞","Central vacuole","#72b9e0",[0.25,0.08,1.34],"成熟した植物細胞では中央に大きな液胞が発達することが多い。水や溶質を蓄え、膨圧の維持などに関わる。","水や溶質を蓄え、膨圧の維持に関わる大きな細胞小器官は？"],["液胞膜","Tonoplast","#2d7dbe",[1.65,0.12,0.84],"液胞を囲む膜。細胞質基質と液胞内の液を隔て、イオンなどの輸送を調節する。","液胞と細胞質基質を隔てる膜は？"],["核","Nucleus","#b18cdb",[-2.27,0.12,1.05],"二重の核膜で囲まれ、細胞のDNAの大部分を収める。大型の液胞により細胞の周辺に位置する場合が多い。","細胞のDNAの大部分を収める細胞小器官は？"],["葉緑体","Chloroplast","#62bf73",[0.85,1.7,1.05],"光合成を行う。内部のチラコイド膜には光合成色素があり、重なった構造をグラナという。光を利用する反応はチラコイド膜で、二酸化炭素の固定はストロマで行われる。","光合成を行い、グラナをもつ細胞小器官は？"],["ミトコンドリア","Mitochondrion","#f2a064",[-1.28,-1.78,0.92],"細胞呼吸に関わり、ATPを合成する。植物細胞にも存在し、光がないときも呼吸は行われる。","植物細胞にも存在し、呼吸によってATPの合成に関わるのは？"],["ゴルジ体","Golgi apparatus","#e7c267",[2.27,-0.98,0.97],"扁平な膜の袋が重なる。タンパク質などの加工・仕分けに加え、細胞壁を構成する一部の多糖の合成にも関わる。","扁平な膜の袋が重なり、物質の加工や仕分けを行うのは？"],["細胞質基質","Cytosol","#b3dbac",[-0.1,-1.75,0.51],"細胞小器官の周囲を満たす水溶液。解糖系など、さまざまな代謝反応の場となる。","細胞小器官の間を満たし、解糖系などの反応が起こるのは？"],["粗面小胞体","Rough endoplasmic reticulum","#6a9ddb",[-2.31,0.95,0.8],"膜の表面にリボソームが付着する。分泌タンパク質や膜タンパク質などの合成に関わる。","表面にリボソームが付き、分泌タンパク質などの合成に関わるのは？"],["リボソーム","Ribosome","#d2a86e",[-2.61,-0.75,0.75],"mRNAの情報に従ってアミノ酸をつなぎ、タンパク質を合成する。細胞質基質に遊離したものと粗面小胞体に結合したものがある。","mRNAを読み取ってタンパク質を合成する粒子は？"]];
const $=s=>document.querySelector(s),canvas=$("canvas"),stage=$("#stage"),T=THREE;
const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,40),model=new T.Group();
camera.position.z=14;scene.add(model,new T.HemisphereLight(0xeaffff,0x36505c,1.65));
function light(x,y,z,power,color){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}
light(-4,6,8,1.65,0xfff4df);light(5,3,-4,1.7,0xa5e3ff);light(2,-4,5,.45,0xffffff);
const sphere=new T.SphereGeometry(1,36,24),mats=new Map(),{sin,cos,PI}=Math;
let seed=86;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function mesh(id,color,geo,x=0,y=0,z=0){const key=id+color;if(!mats.has(key)){const m=new T.MeshPhongMaterial({color,shininess:32,specular:0x38494a,side:T.DoubleSide});m.userData.id=id;mats.set(key,m)}const m=new T.Mesh(geo,mats.get(key));m.position.set(x,y,z);model.add(m);return m}
function ball(id,color,x,y,z,a,b=a,c=a,angle=0){const m=mesh(id,color,sphere,x,y,z);m.scale.set(a,b,c);m.rotation.z=angle;return m}
function tube(id,color,r,points){return mesh(id,color,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(24,points.length*3),r,9,false))}
function outline(w,h,r){const s=new T.Shape();const x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function slab(id,col,w,h,depth,z,r){const geo=new T.ExtrudeGeometry(outline(w,h,r),{depth,bevelEnabled:true,bevelThickness:.07,bevelSize:.07,bevelSegments:4,curveSegments:16});return mesh(id,col,geo,0,0,z)}
// A cutaway of a mature photosynthetic plant cell, not a literal size model.
// Three nested slabs show the cell wall, plasma membrane and cytoplasm at the cut face.
slab(0,"#749750",6.65,4.85,1.35,-1.55,.55);
slab(0,"#b1ce8c",6.45,4.65,.27,-.35,.47);
slab(1,"#309d86",6.03,4.27,.18,-.14,.38);
slab(8,"#b8d8a6",5.83,4.08,.16,.02,.35);
// Large central vacuole and its distinct tonoplast.
ball(3,"#388cbb",.28,.02,.31,1.73,1.38,.61,-.05);
ball(2,"#84cbe6",.28,.02,.43,1.59,1.25,.55,-.05);
ball(2,"#a6daee",.05,.27,.79,1.14,.78,.16,-.05);
// Nucleus displaced to the periphery, with nucleolus and envelope.
ball(4,"#805bad",-2.16,.05,.53,.66,.66,.50);
ball(4,"#b995d7",-2.16,.05,.64,.59,.58,.46);
ball(4,"#7953a4",-2.27,.13,1.03,.23,.22,.12);
for(let i=0;i<22;i++){let a=i*PI*2/22;ball(4,"#9c76c2",-2.16+.62*cos(a),.05+.62*sin(a),.62,.025)}
function chl(x,y,angle,s,cut){const at=(u,v,z)=>[x+s*(u*cos(angle)-v*sin(angle)),y+s*(u*sin(angle)+v*cos(angle)),z];ball(5,"#2b8c54",x,y,.38,.72*s,.40*s,.27*s,angle);ball(5,"#69bf73",x,y,.50,.66*s,.34*s,.23*s,angle);if(!cut){for(let i=0;i<5;i++){const p=at((i-2)*.19,0,.69);ball(5,"#388f50",...p,.09*s,.21*s,.055*s,angle)}return}ball(5,"#a0d98a",x,y,.65,.59*s,.29*s,.10*s,angle);for(let j=0;j<4;j++){const u=(j-1.5)*.275;for(let k=0;k<4;k++){const p=at(u,0,.72+k*.046);const m=mesh(5,k%2?"#306a41":"#378e4e",new T.CylinderGeometry(.112*s,.112*s,.037,24),...p);m.rotation.x=PI/2}if(j<3)tube(5,"#4f9f59",.022,[at(u,0,.73),at(u+.12,.035,.73),at(u+.275,0,.73)])}}
chl(-1.60,1.69,.22,.92,true);chl(.88,1.70,-.08,1.05,true);chl(2.29,1.32,-.73,.88,false);chl(2.38,.35,1.26,.77,false);chl(-2.31,-1.22,-.78,.76,false);chl(.70,-1.65,.18,.86,true);
function mito(x,y,a,s){const at=(u,v,z)=>[x+s*(u*cos(a)-v*sin(a)),y+s*(u*sin(a)+v*cos(a)),z];ball(6,"#bb5f3b",x,y,.44,.57*s,.27*s,.25*s,a);ball(6,"#f2b381",x,y,.56,.49*s,.22*s,.17*s,a);tube(6,"#ab563b",.038*s,Array.from({length:42},(_,i)=>at(-.40+.8*i/41,.15*sin(i/41*8*PI),.68)))}
mito(-1.32,-1.68,-.16,.9);mito(2.12,-1.56,.22,.78);mito(-.6,1.71,.04,.58);
// Golgi cisternae and transport vesicles.
for(let i=0;i<5;i++){let y=-1.24+i*.115;tube(7,i%2?"#f1cb6c":"#d6a045",.058,Array.from({length:18},(_,j)=>{let t=j/17;return [1.93+t*.72,y+.13*(2*t-1)**2,.59+.08*sin(t*PI)]}))}
for(let j=0;j<6;j++)ball(7,"#f5d67b",2.68+rand()*.15,-1.24+rand()*.53,.63,.05+rand()*.04);
// Rough ER around the nucleus, dotted with individual ribosomes.
for(let i=0;i<3;i++){const pts=Array.from({length:24},(_,j)=>{const a=.24+j/23*2.18;return [-2.16+(.76+i*.15)*cos(a),.05+(.76+i*.15)*sin(a),.59+i*.025]});tube(9,"#638ec9",.055,pts);pts.filter((_,j)=>j%3===0).forEach(p=>ball(10,"#a97d55",p[0],p[1],p[2]+.07,.025))}
for(let i=0;i<28;i++){const x=-2.73+rand()*.54,y=-.93+rand()*.35;ball(10,"#8e7553",x,y,.34+rand()*.15,.029)}

const preview=document.body.classList.contains("preview")
let selected=-1, labels=!preview, rotating=false, zoom=1, width,height
let order=[], score=0, answered=false
const list=[], pins=[]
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
  mesh.material.emissive.setHex(mesh.material.userData.id===id && id>=0 ? 0x462d17:0)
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
 explain("断面を観察","Plant cell",flat?"この端末では3D描画が利用できません。一覧とクイズで学習できます。":"ドラッグで回転し、構造をタップ。成熟した光合成を行う植物細胞の断面モデルです。大きさ・数・色は理解のために調整しています。")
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
 const scale=Math.min(width,height-bottom)*zoom/7.95
 camera.left=-width/2/scale
 camera.right=-camera.left
 camera.top=(height/2-bottom*.45)/scale
 camera.bottom=camera.top-height/scale
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
 const placed=[]
 const ids=pins.map((_,i)=>i).sort((a,b)=>Number(b===selected)-Number(a===selected))
 for(const i of ids){
  const pin=pins[i]
  pin.hidden=flat || !labels || (order.length>0 && !answered)
  if(pin.hidden)continue
  const v=model.localToWorld(new T.Vector3(...parts[i][3])).project(camera)
  const x=(v.x+1)*width/2,y=(1-v.y)*height/2
  const w=pin.offsetWidth/2,h=pin.offsetHeight/2
  if(x<w || x>width-w || y<h || y>height-bottom-h || placed.some(p=>Math.abs(p.x-x)<w+p.w+3 && Math.abs(p.y-y)<h+p.h+3)){
   pin.hidden=true
   continue
  }
  pin.style.left=x+"px"
  pin.style.top=y+"px"
  placed.push({x,y,w,h})
 }
}
let previous=0, frame
function animate(time){
 model.rotation.y=.65*Math.sin(time*.00055); model.rotation.x=-.20+.09*Math.sin(time*.0004)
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
 model.rotation.set(-.24,-.18,0)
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