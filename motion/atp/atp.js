(() => {
"use strict";
const $=s=>document.querySelector(s),T=THREE,preview=document.body.classList.contains("preview"),stage=$("#stage"),canvas=stage.querySelector("canvas");
const topics=[
 ["アデニン","Adenine","#4176b7","窒素を含む塩基。プリン塩基の一つで、リボースと結合する。"],
 ["リボース","Ribose","#7b9b85","炭素5個をもつ単糖。アデニンとリボースが結合したものをアデノシンという。ATPではリボースの5′位にリン酸鎖がつながる。"],
 ["αリン酸","Alpha phosphate","#c78c27","リボースに最も近いリン酸。ATP・ADP・AMPのいずれにも含まれる。"],
 ["βリン酸","Beta phosphate","#d69a32","中央のリン酸。ATPがADPになる際には、αリン酸とともにADPに残る。"],
 ["γリン酸","Gamma phosphate","#e1ad51","末端のリン酸。よく見られるATPの加水分解では、ADPと無機リン酸（Pi）が生じる。"],
 ["エネルギーとATP","Energy coupling","#5a9b83","ATPの加水分解では反応全体の自由エネルギーが低下する。その変化を細胞の仕事と結び付ける。ATPの再合成にはエネルギー供給が必要。"]
];
const col={C:0x505b63,N:0x437bc0,O:0xd85c53,P:0xde9b2d,H:0xe7e1d7},radii={C:.183,N:.194,O:.207,P:.260,H:.117};
// Original schematic heavy-atom arrangement based on ATP connectivity (PubChem CID 5957).
// Atom positions are not measured conformer coordinates. Hydrogens, formal charges and bond orders are omitted.
const atoms=[
 // Purine base: six-membered ring N1-C2-N3-C4-C5-C6; fused five-membered C4-C5-N7-C8-N9.
 ["C4","C",0,-3.31,.26,0],["C5","C",0,-3.31,.93,0],["C6","C",0,-3.89,1.26,0],
 ["N1","N",0,-4.47,.93,0],["C2","C",0,-4.47,.26,0],["N3","N",0,-3.89,-.08,0],
 ["N7","N",0,-2.66,1.13,0],["C8","C",0,-2.25,.60,0],["N9","N",0,-2.65,.04,0],["N6","N",0,-3.89,1.99,0],
 // Ribose: C1'-C2'-C3'-C4'-O4' ring, C5' branch, 2'/3' hydroxyl oxygens.
 ["C1p","C",1,-2.05,-.57,.02],["C2p","C",1,-1.91,-1.32,.24],["C3p","C",1,-1.17,-1.44,-.13],["C4p","C",1,-.79,-.73,.16],["O4p","O",1,-1.36,-.25,-.16],
 ["C5p","C",1,-.04,-.53,.09],["O2p","O",1,-2.23,-1.98,.30],["O3p","O",1,-.85,-2.10,-.24],["O5p","O",1,.36,.12,.18],
 // Phosphate chain. Oab and Obg are bridging oxygens, assigned to the preceding phosphate.
 ["Pa","P",2,1.12,.38,.14],["Oa1","O",2,.99,1.14,-.04],["Oa2","O",2,1.17,-.11,.80],["Oab","O",2,1.85,.05,.02],
 ["Pb","P",3,2.55,.38,-.06],["Ob1","O",3,2.41,1.15,.16],["Ob2","O",3,2.61,-.13,-.75],["Obg","O",3,3.29,.09,.04],
 ["Pg","P",4,4.03,.38,.11],["Og1","O",4,3.94,1.15,.02],["Og2","O",4,4.09,-.08,.80],["Og3","O",4,4.67,.04,-.38],
 // Water is explicit only in reaction modes. Its oxygen becomes the fourth terminal oxygen of Pi in the scheme.
 ["Ow","O",5,5.04,1.86,.42],["Hw1","H",5,4.74,2.07,.51],["Hw2","H",5,5.35,2.02,.28]
];
const edges=[
 ["C4","C5"],["C5","C6"],["C6","N1"],["N1","C2"],["C2","N3"],["N3","C4"],["C5","N7"],["N7","C8"],["C8","N9"],["N9","C4"],["C6","N6"],["N9","C1p"],
 ["C1p","C2p"],["C2p","C3p"],["C3p","C4p"],["C4p","O4p"],["O4p","C1p"],["C4p","C5p"],["C2p","O2p"],["C3p","O3p"],["C5p","O5p"],["O5p","Pa"],
 ["Pa","Oa1"],["Pa","Oa2"],["Pa","Oab"],["Oab","Pb"],["Pb","Ob1"],["Pb","Ob2"],["Pb","Obg"],
 ["Obg","Pg","scission"],["Pg","Og1"],["Pg","Og2"],["Pg","Og3"],["Ow","Hw1","water"],["Ow","Hw2","water"],["Pg","Ow","product"]
];
const byId=new Map(),bondDraw=[],scene=new T.Scene(),model=new T.Group(),camera=new T.OrthographicCamera(-5,5,3,-3,.1,50);camera.position.z=18;
scene.add(model,new T.HemisphereLight(0xfffdf1,0xb1c0b2,1.40));
function light(x,y,z,color,intensity){const l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);scene.add(l)}
light(-4,6,8,0xfff2db,1.8);light(5,3,-4,0xd9e9ff,1.25);light(3,-5,4,0xfff7ed,.35);
const sphere=new T.SphereGeometry(1,32,24),cylinder=new T.CylinderGeometry(.057,.057,1,16),up=new T.Vector3(0,1,0);
function material(element,shine=28){return new T.MeshPhongMaterial({color:col[element],shininess:shine,specular:0x353b39})}
for(const [id,element,group,x,y,z] of atoms){
 const atom={id,element,group,base:new T.Vector3(x,y,z),p:new T.Vector3(x,y,z)};
 atom.mesh=new T.Mesh(sphere,material(element));atom.mesh.scale.setScalar(radii[element]);atom.mesh.userData.group=group;model.add(atom.mesh);byId.set(id,atom)
}
for(const [a,b,kind="normal"] of edges){
 const p=byId.get(a),q=byId.get(b),m1=new T.Mesh(cylinder,material(p.element,18)),m2=new T.Mesh(cylinder,material(q.element,18));
 m1.userData.group=p.group;m2.userData.group=q.group;model.add(m1,m2);bondDraw.push({a:p,b:q,kind,m1,m2});
}
let mode="structure",progress=0,selected=-1,allLabels=false,zoom=1,playing=false,frame=0,started=0,width=0,height=0,renderer=null,flat=false;
const controls=[$("#zoom-out"),$("#zoom-in"),$("#reset"),$("#labels-toggle")],list=[],pins=[],lines=[];
for(let i=0;i<topics.length;i++){
 const button=document.createElement("button");button.type="button";button.className="topic";button.style.setProperty("--topic",topics[i][2]);button.textContent=topics[i][0];button.onclick=()=>choose(i);$("#topics").append(button);list.push(button);
 if(i===5)continue;
 const line=document.createElement("span"),pin=document.createElement("button");line.className="pin-line";line.hidden=true;line.setAttribute("aria-hidden","true");pin.type="button";pin.className="pin";pin.hidden=true;pin.textContent=topics[i][0];pin.onclick=()=>choose(i);$("#labels").append(line,pin);pins.push(pin);lines.push(line);
}
const clamp=x=>Math.min(1,Math.max(0,x));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
function bondHalf(mesh,a,b){const v=new T.Vector3().subVectors(b,a),l=v.length();mesh.position.copy(a).addScaledVector(v,.5);mesh.scale.set(1,Math.max(l,.00001),1);mesh.quaternion.setFromUnitVectors(up,v.normalize())}
function reactionT(){return mode==="structure"?0:mode==="synthesis"?1-progress:progress}
function setMolecule(){
 const t=reactionT(),reaction=mode!=="structure",product=t>=.49,offset=new T.Vector3(1.38,-.95,.16).multiplyScalar(ease((t-.36)/.64));
 for(const a of byId.values()){
  a.p.copy(a.base);if(a.group===4)a.p.add(offset);
  a.mesh.visible=a.group!==5||reaction;
 }
 const water=byId.get("Ow"),gamma=byId.get("Pg");
 if(reaction){
  const target=gamma.p.clone().add(new T.Vector3(-.62,-.19,-.46));
  const join=ease(t/.49);water.p.copy(water.base).lerp(target,join);
  for(const id of ["Hw1","Hw2"]){const h=byId.get(id);h.p.copy(h.base).add(water.p.clone().sub(water.base));h.mesh.visible=!product}
  water.mesh.userData.group=product?4:5
 }else water.mesh.userData.group=5;
 for(const a of byId.values())a.mesh.position.copy(a.p);
 for(const b of bondDraw){
  const show=b.kind==="scission"?!product:b.kind==="water"?reaction&&!product:b.kind==="product"?reaction&&product:true;
  b.m1.visible=b.m2.visible=show;if(!show)continue;
  const mid=b.a.p.clone().lerp(b.b.p,.5);bondHalf(b.m1,b.a.p,mid);bondHalf(b.m2,mid,b.b.p);
  if(b.kind==="product")b.m1.userData.group=b.m2.userData.group=4;
 }
 paintSelection()
}
function paintSelection(){
 list.forEach((b,i)=>{b.classList.toggle("on",i===selected);b.setAttribute("aria-pressed",String(i===selected))});
 pins.forEach((p,i)=>p.classList.toggle("on",i===selected));
 for(const m of model.children){const matches=selected>=0&&selected<5&&m.userData.group===selected;m.material.emissive.setHex(matches?0x343320:0)}
}
function topicInfo(i){
 if(i<0){$("#topic-title").textContent="ATPの構造";$("#topic-en").textContent="Adenosine triphosphate";$("#topic-description").textContent="アデノシン（アデニン＋リボース）にリン酸が3個結合した分子。ドラッグで回転し、一覧や原子を選択して構造の働きを学ぼう。";return}
 $("#topic-title").textContent=topics[i][0];$("#topic-en").textContent=topics[i][1];$("#topic-description").textContent=topics[i][3]
}
function choose(i){selected=i;paintSelection();topicInfo(i);draw()}
function phaseCopy(t){
 if(mode==="structure")return ["ATP · リン酸 3個","",""];
 if(mode==="hydrolysis"){
  if(t<.12)return ["ATP + H₂O","反応前","ATPと水。末端のγリン酸が加水分解される模式反応を観察する。"];
  if(t<.49)return ["ATP + H₂O","反応の進行","水が関わり、リン酸間の結合が切断される。結合を切るだけでエネルギーが放出されるわけではない。"];
  if(t<.90)return ["ADP + Pi","生成物へ","ADPと無機リン酸（Pi）が生じる。水由来の酸素はPi側に表現している。"];
  return ["ADP + Pi","反応完了","生成物の自由エネルギーが低くなるため、反応全体で利用可能な自由エネルギーが得られる。"]
 }
 if(progress<.12)return ["ADP + Pi","反応前","ADPと無機リン酸からATPを再合成するには、エネルギーの供給が必要。"];
 if(t>=.49)return ["ADP + Pi","結合へ","細胞では呼吸や光合成などで得たエネルギーを利用してATPを再合成する。"];
 if(progress<.91)return ["ATP + H₂O","ATP形成","第三のリン酸がつながる。これは反応の収支を示す模式アニメーションで、ATP合成酵素の機構ではない。"];
 return ["ATP + H₂O","反応完了","再合成されたATPは、再び細胞の活動に利用できる。"]
}
function renderState(){
 setMolecule();
 const [species,phase,detail]=phaseCopy(reactionT());$("#species").textContent=species;$("#step").textContent=phase;$("#reaction-detail").textContent=detail;$("#progress").value=String(Math.round(progress*100));$("#hydrogen").hidden=mode==="structure";draw()
}
function stop(){if(frame)cancelAnimationFrame(frame);frame=0;playing=false;$("#play").textContent="▶ 再生"}
function changeMode(next){
 stop();mode=next;progress=0;selected=-1;
 document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mode===mode)));
 $("#reaction-panel").hidden=mode==="structure";
 $("#equation").textContent=mode==="hydrolysis"?"ATP + H₂O → ADP + Pi":"ADP + Pi → ATP + H₂O";
 $("#energy").textContent=mode==="hydrolysis"?"自由エネルギーが低下（ΔG < 0）":"エネルギー供給が必要";
 if(mode==="structure")topicInfo(-1);else topicInfo(5);
 renderState()
}
function animate(now){
 if(!playing)return;if(!started)started=now;
 progress=clamp((now-started)/5100);renderState();
 if(progress>=1){stop();return}frame=requestAnimationFrame(animate)
}
$("#play").onclick=()=>{if(mode==="structure")return;if(playing){stop();return}if(progress>=1)progress=0;playing=true;started=performance.now()-progress*5100;$("#play").textContent="Ⅱ 停止";frame=requestAnimationFrame(animate)};
$("#progress").oninput=e=>{stop();progress=clamp(Number(e.target.value)/100);renderState()};
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>changeMode(b.dataset.mode));
try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2))}catch(e){flat=true;$("#fallback").hidden=false;controls.forEach(b=>b.disabled=true)}
function draw(){
 if(width<=0||height<=0)return;
 const room=preview?0:25,span=mode==="structure"?9.9:12.5,scale=Math.max(10,Math.min((width-18)/span,(height-room-10)/4.85))*zoom,center=mode==="structure"?0:.65;
 camera.left=-width/2/scale+center;camera.right=width/2/scale+center;camera.top=height/2/scale;camera.bottom=-height/2/scale;camera.updateProjectionMatrix();
 if(renderer)renderer.render(scene,camera);
 model.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const seen=[],anchors=[["C4","C5","C6","N9"],["C1p","C2p","C3p","C4p"],["Pa"],["Pb"],["Pg"]];
 const order=[0,1,2,3,4].sort((a,b)=>Number(b===selected)-Number(a===selected));
 for(const i of order){
  const pin=pins[i],line=lines[i];pin.hidden=line.hidden=true;if(flat||preview||(!allLabels&&i!==selected))continue;
  const point=new T.Vector3();anchors[i].forEach(id=>point.add(byId.get(id).p));point.multiplyScalar(1/anchors[i].length);model.localToWorld(point);point.project(camera);
  const x=(point.x+1)*width/2,y=(1-point.y)*height/2;if(x<0||x>width||y<0||y>height)continue;
  pin.textContent=i===4&&reactionT()>=.49?"無機リン酸（Pi）":topics[i][0];pin.hidden=false;
  const w=pin.offsetWidth/2,h=pin.offsetHeight/2,px=Math.max(w+5,Math.min(width-w-5,x)),py=Math.max(h+5,Math.min(height-h-10,y+(i===1?55:-53)));
  if(seen.some(a=>Math.abs(px-a.x)<w+a.w+5&&Math.abs(py-a.y)<h+a.h+4)){pin.hidden=true;continue}seen.push({x:px,y:py,w,h});
  pin.style.left=px+"px";pin.style.top=py+"px";line.hidden=false;line.style.left=x+"px";line.style.top=y+"px";line.style.width=Math.hypot(px-x,py-y)+"px";line.style.transform="rotate("+Math.atan2(py-y,px-x)+"rad)";
 }
}
function resize(){width=stage.clientWidth;height=stage.clientHeight;if(renderer)renderer.setSize(width,height,false);draw()}
function magnify(f){zoom=T.MathUtils.clamp(zoom*f,.7,2.1);draw()}
function reset(){zoom=1;model.rotation.set(-.15,-.12,.018);draw()}
$("#zoom-out").onclick=()=>magnify(1/1.17);$("#zoom-in").onclick=()=>magnify(1.17);$("#reset").onclick=reset;
$("#labels-toggle").onclick=()=>{allLabels=!allLabels;$("#labels-toggle").setAttribute("aria-pressed",String(allLabels));draw()};
let pointer=null;
canvas.onpointerdown=e=>{if(flat||preview||!e.isPrimary)return;canvas.setPointerCapture(e.pointerId);pointer={id:e.pointerId,x:e.clientX,y:e.clientY,rx:model.rotation.x,ry:model.rotation.y}};
canvas.onpointermove=e=>{if(!pointer||e.pointerId!==pointer.id)return;model.rotation.y=pointer.ry+(e.clientX-pointer.x)*.008;model.rotation.x=T.MathUtils.clamp(pointer.rx+(e.clientY-pointer.y)*.008,-1.3,1.3);draw()};
canvas.onpointercancel=()=>pointer=null;
canvas.onpointerup=e=>{if(!pointer)return;const d=Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y);pointer=null;if(d>6||flat)return;const rect=canvas.getBoundingClientRect(),v=new T.Vector2((e.clientX-rect.left)/width*2-1,1-(e.clientY-rect.top)/height*2),ray=new T.Raycaster();ray.setFromCamera(v,camera);const hit=ray.intersectObjects(model.children.filter(m=>m.visible))[0];const i=hit?.object.userData.group;if(i>=0&&i<5)choose(i)};
canvas.addEventListener("wheel",e=>{if(preview||flat)return;e.preventDefault();magnify(Math.exp(-e.deltaY*.001))},{passive:false});
const questions=[
 ["ATPの塩基と糖の組み合わせは？",["グアニン＋デオキシリボース","アデニン＋リボース","アデニン＋デオキシリボース"],1,"ATPはアデノシン（アデニン＋リボース）に3個のリン酸がつながる。"],
 ["ATPに含まれるリン酸基はいくつ？",["1個","2個","3個"],2,"tri- は3を表す。ATPにはα・β・γリン酸がある。"],
 ["ATPがADPとPiになる加水分解に必要な反応物は？",["水","二酸化炭素","酸素分子"],0,"ATP + H₂O → ADP + Pi の模式反応。"],
 ["ATPからADPが生じるとき、通常外れるのは？",["αリン酸","γリン酸","リボース"],1,"末端のγリン酸が無機リン酸（Pi）として分離する。"],
 ["ATPの加水分解で細胞が利用できるのはなぜ？",["結合を切るだけでエネルギーが出るから","ATPの原子が消滅するから","反応全体の自由エネルギーが低下するから"],2,"ATPと水からADPとPiへの反応全体で自由エネルギーが低下する。"],
 ["ADPとPiからATPを再合成するには？",["エネルギーの供給が必要","水だけを加えればよい","エネルギーの供給は不要"],0,"ATP合成には呼吸・光合成など由来のエネルギーを利用する。"]
];
let qi=0,score=0,answered=false;
function showQuestion(){
 const q=questions[qi];answered=false;$("#question-count").textContent=(qi+1)+" / "+questions.length+" 問";$("#question-text").textContent=q[0];$("#answers").replaceChildren();$("#feedback").textContent="";$("#quiz-next").hidden=true;
 q[1].forEach((a,i)=>{const b=document.createElement("button");b.type="button";b.textContent=a;b.onclick=()=>{if(answered)return;answered=true;score+=Number(i===q[2]);Array.from($("#answers").children).forEach((el,j)=>{el.disabled=true;if(j===q[2])el.classList.add("correct");else if(j===i)el.classList.add("wrong")});$("#feedback").textContent=(i===q[2]?"正解！ ":"不正解。 ")+q[3];$("#quiz-next").hidden=false;$("#quiz-next").textContent=qi===questions.length-1?"結果を見る":"次の問題 →"};$("#answers").append(b)})
}
$("#quiz").onclick=()=>{stop();qi=0;score=0;showQuestion();$("#quiz-dialog").showModal()};
$("#quiz-close").onclick=()=>$("#quiz-dialog").close();
$("#quiz-next").onclick=()=>{if(!answered)return;qi++;if(qi<questions.length){showQuestion();return}$("#question-count").textContent="確認クイズ完了";$("#question-text").textContent=score+" / "+questions.length+" 正解";$("#answers").replaceChildren();$("#feedback").textContent="構造と反応モードに戻って、間違えた内容をもう一度確認しよう。";$("#quiz-next").hidden=true};
reset();topicInfo(-1);renderState();resize();new ResizeObserver(resize).observe(stage);
})();