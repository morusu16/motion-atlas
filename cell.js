const parts = [
 ["核","Nucleus","#9864bc",[-.48,.15,1.3],"二重の核膜に囲まれ、細胞のDNAの大部分を収める。核内でDNAの遺伝情報がRNAに転写される。","細胞のDNAの大部分を収め、二重の膜で囲まれているのは？"],
 ["ミトコンドリア","Mitochondrion","#ed744a",[1.53,1.47,.53],"呼吸によりATPを多くつくる。内膜のひだ（クリステ）は、ATP合成に関わる膜の表面積を大きくする。","内膜がクリステを形成し、呼吸によってATPを多くつくるのは？"],
 ["粗面小胞体","Rough ER","#487dbb",[-1.7,1.22,.53],"膜の表面にリボソームが付着している。分泌されるタンパク質などがここで合成され、ゴルジ体へ運ばれる。","リボソームが表面に付着し、分泌タンパク質の合成に関わる膜構造は？"],
 ["ゴルジ体","Golgi apparatus","#da9c21",[1.63,-.38,.52],"扁平な袋が重なる。小胞体から届いたタンパク質などを加工し、行き先ごとに仕分けて小胞で送り出す。","小胞体から届いたタンパク質を加工し、仕分けて送り出すのは？"],
 ["リソソーム","Lysosome","#62a140",[.68,-1.83,.39],"内部は酸性で、さまざまな分解酵素を含む。取り込んだ物質や古くなった細胞小器官を分解する。","酸性の内部に分解酵素をもち、古い細胞小器官を分解するのは？"],
 ["リボソーム","Ribosome","#314366",[.23,2.32,.22],"mRNAの情報をもとにアミノ酸を順につなぐ。細胞質基質に遊離するものと、粗面小胞体などに結合するものがある。","mRNAの情報を読み、アミノ酸をつなげる粒子は？"],
 ["細胞膜","Cell membrane","#219888",[-2.67,-1.34,0],"リン脂質二重層を基本とし、タンパク質を含む。細胞の内外を隔て、物質の出入りを調節する。","細胞の内外を隔て、物質の出入りを調節するのは？"]
]
const $ = selector => document.querySelector(selector)
const canvas = $("canvas")
const stage = $("#stage")
const T = THREE
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-4,4,4,-4,.1,40)
camera.position.z = 12
const model = new T.Group()
scene.add(model,new T.HemisphereLight(0xfffaff,0xd3c0af,1.68))
function light(x,y,z,intensity){
 const sun = new T.DirectionalLight(0xfff9ef,intensity)
 sun.position.set(x,y,z)
 scene.add(sun)
}
light(-4,6,4,2.3)
light(2,2,-4,2)
const sphere = new T.SphereGeometry(1,40,28)
const materials = new Map()
function shape(id,color,geometry,x,y,z){
 const key = id+color
 if(!materials.has(key)){
   const material = new T.MeshPhongMaterial({color,shininess:38,specular:0x484040,side:T.DoubleSide})
   material.userData.id=id
   materials.set(key,material)
 }
 const mesh = new T.Mesh(geometry,materials.get(key))
 mesh.position.set(x,y,z)
 model.add(mesh)
 return mesh
}
function ball(id,color,x,y,z,a,b=a,c=a,angle=0){
 const mesh=shape(id,color,sphere,x,y,z)
 mesh.scale.set(a,b,c)
 mesh.rotation.z=angle
 return mesh
}
const {sin,cos,PI}=Math
function tube(id,color,r,point,steps=48){
 const points=Array.from({length:steps+1},(_,i)=>new T.Vector3(...point(i/steps)))
 shape(id,color,new T.TubeGeometry(new T.CatmullRomCurve3(points),steps,r,10),0,0,0)
}
let seed=77
function rand(){
 seed=(seed*16807)%2147483647
 return seed/2147483647
}
const dots = []
function dot(id,color,x,y,z,r){dots.push({id,color,x,y,z,r})}
// Section through the equator, with the back half of the membrane intact.
const shell=shape(6,"#50b6a8",new T.SphereGeometry(3,96,48,PI,PI),0,0,0)
shell.scale.z=.76
shape(-1,"#b4ded3",new T.CircleGeometry(2.98,120),0,0,.005)
for(let j=0;j<2;j++){
 const radius=2.9+j*.12
 shape(6,"#388d89",new T.TorusGeometry(radius,.06,10,180),0,0,0)
 for(let i=0;i<220;i++){
   const a=i*PI/110
   dot(6,j?"#56bdb1":"#90ddd1",radius*cos(a),radius*sin(a),.05,.049)
 }
}
for(let i=0;i<1100;i++){
 const a=rand()*2*PI,r=Math.sqrt(rand())*2.83
 dot(-1,rand()<.5?"#8ac7c1":"#d9f2df",r*cos(a),r*sin(a),.018,.009+rand()**4*.04)
}
ball(0,"#9967ba",-.48,.15,.33,1.08,1.08,.87)
ball(0,"#c29bda",-.48,.15,.53,.97,.97,.74)
ball(0,"#764094",-.67,.25,1.11,.39,.39,.3)
for(let i=0;i<150;i++){
 const a=rand()*PI*2,r=.45+.49*rand()
 dot(0,i%2?"#b07ccc":"#dbb3eb",-.48+r*cos(a),.15+r*sin(a),.53+.74*Math.sqrt(1-(r/.97)**2),.015+rand()*.038)
}
for(let i=0;i<32;i++){
 const a=i*PI/16
 dot(0,"#6d428f",-.48+cos(a),.15+sin(a),.62,.055)
}
// Curved cisternae and bound ribosomes
for(let i=0;i<5;i++){
 function fold(t){
  const a=.65+i*.31+t*(4.65-i*.63)
  const r=1.22+i*.205+.062*sin(7*a+i)
  return [-.48+r*cos(a),.15+r*sin(a),.42+.086*sin(6*a)]
 }
 for(let j=0;j<4;j++)tube(2,j===3?"#72a8de":"#426ca7",.085,t=>{
  const [x,y,z]=fold(t)
  return [x,y,z-.3+j*.1]
 },90)
 for(let k=0;k<40;k++){
  const [x,y,z]=fold(rand())
  dot(5,"#243159",x+rand()*.09-.045,y,z+.09,.034)
 }
}
for(let i=0;i<6;i++){
 function layer(t){return [1.08+1.22*t-.055*i,-.96+i*.18+.27*(2*t-1)**2+.05*sin(t*7+i*.3),.37+.1*sin(PI*t)]}
 tube(3,i%2?"#f4ae36":"#e79728",.091,layer)
 for(let t of [0,1])ball(3,"#ffc35c",...layer(t),.126)
}
for(let i=0;i<12;i++)ball(3,"#efae38",2.27+.36*rand(),-.92+rand()*1.4,.22+rand()*.24,.05+rand()*.072)
function mitochondrion(x,y,a,s){
 const at=(u,v,z)=>[x+s*(u*cos(a)-v*sin(a)),y+s*(u*sin(a)+v*cos(a)),z*s]
 ball(1,"#da5537",x,y,.29*s,.81*s,.395*s,.29*s,a)
 ball(1,"#ff9967",x,y,.4*s,.75*s,.344*s,.225*s,a)
 ball(1,"#ad392f",x,y,.5*s,.66*s,.267*s,.155*s,a)
 tube(1,"#ffad71",s*.043,t=>{
  const u=t*1.15-.575
  return at(u,.193*sin(t*10*PI)*Math.sqrt(1-u*u*1.8),.653-u*u*.21)
 },96)
}
mitochondrion(1.52,1.45,-.66,1)
mitochondrion(-.69,-2.15,.14,1.06)
mitochondrion(-1.86,-1.53,-.84,.72)
mitochondrion(-.72,2.27,.3,.74)
for(let [x,y,r] of [[.68,-1.83,.345],[.55,1.42,.25],[-2.43,.98,.2],[1.8,-1.56,.215]]){
 ball(4,"#81b44c",x,y,r,r)
 for(let j=0;j<22;j++){
  const a=rand()*PI*2,d=rand()*.9
  dot(4,"#c4df6d",x+r*d*cos(a),y+r*d*sin(a),r*(1+Math.sqrt(1-d*d)),r*.09)
 }
}
for(let [x,y] of [[.23,2.32],[1.2,-1.51],[-2.54,-.76],[.87,.65],[-1.67,1.89]]){
 for(let i=0;i<15;i++)dot(5,"#27375e",x+rand()*.42-.21,y+rand()*.5-.25,.1+rand()*.13,.048)
}
for(const id of new Set(dots.map(d=>d.id))){
 const batch=dots.filter(d=>d.id===id)
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshPhongMaterial(),batch.length)
 mesh.material.userData.id=id
 batch.forEach((d,i)=>{
  mesh.setMatrixAt(i,new T.Matrix4().makeScale(d.r,d.r,d.r).setPosition(d.x,d.y,d.z))
  mesh.setColorAt(i,new T.Color(d.color))
 })
 model.add(mesh)
}
const preview=document.body.className==="preview"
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
 $("p").textContent=detail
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
 explain("断面を観察","Animal cell",flat?"2D表示中。ラベルや一覧から構造を選ぼう。":"ドラッグで向きを変え、気になる部分をタップしよう。色や大きさは観察しやすく調整した模式図です。")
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
// Canvas projection for devices with WebGL disabled.
function planarRenderer(){
 const ctx=canvas.getContext("2d")
 const matrix=new T.Matrix4(), color=new T.Color()
 function ellipse(x,y,a,b,angle,paint){
  ctx.beginPath()
  ctx.ellipse(x,y,a,b,angle,0,PI*2)
  ctx.fillStyle=paint
  ctx.fill()
 }
 function render(){
  model.rotation.x=model.rotation.y=0
  model.updateMatrixWorld()
  camera.updateMatrixWorld()
  const scale=width/(camera.right-camera.left)
  ctx.setTransform(1,0,0,1,0,0)
  ctx.clearRect(0,0,width,height)
  ctx.translate(width/2,camera.top*scale)
  ctx.scale(scale,-scale)
  ctx.rotate(model.rotation.z)
  for(const mesh of model.children){
   const id=mesh.material.userData.id
   const paint=mesh.material.color.getStyle()
   if(mesh.isInstancedMesh){
    if(id===-1)continue
    for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,matrix)
     mesh.getColorAt(i,color)
     const m=matrix.elements
     ellipse(m[12],m[13],m[0],m[0],0,color.getStyle())
    }
   }else if(mesh.geometry===sphere){
    const {x,y}=mesh.position
    const r=mesh.scale.x
    const gradient=ctx.createRadialGradient(x-r*.25,y+r*.28,0,x,y,r)
    gradient.addColorStop(0,mesh.material.color.clone().lerp(new T.Color("white"),.23).getStyle())
    gradient.addColorStop(1,paint)
    ellipse(x,y,r,mesh.scale.y,mesh.rotation.z,gradient)
   }else if(mesh.geometry.type==="TubeGeometry"){
    const {path,radius}=mesh.geometry.parameters
    ctx.strokeStyle=paint
    ctx.lineWidth=radius*2
    ctx.lineCap="round"
    ctx.beginPath()
    path.points.forEach(p=>ctx.lineTo(p.x,p.y))
    ctx.stroke()
   }else if(mesh.geometry.type==="CircleGeometry"){
    ellipse(0,0,3,3,0,paint)
   }
  }
 }
 return {render,setSize(w,h){canvas.width=w;canvas.height=h}}
}
let renderer, flat=false
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,2))
}catch{
 renderer=planarRenderer()
 flat=true
}
function draw(){
 if(!renderer)return
 const bottom=preview?0:58
 const scale=Math.min(width,height-bottom)*zoom/6.95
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
  pin.hidden=!labels || (order.length>0 && !answered)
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
 model.rotation.z+=Math.min(time-previous,60)*.00034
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
 model.rotation.set(-.39,-.12,0)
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
 if(!renderer)return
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