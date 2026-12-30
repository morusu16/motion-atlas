(()=>{"use strict";
const $=id=>document.getElementById(id),preview=document.body.classList.contains("preview"),overview=window.AnatomyParts||[],detailAll=window.AnatomyDetails||[],systems=window.AnatomySystems||{},T=window.THREE;
AnatomyAppearance.prepare(overview,detailAll);
let parts=overview,detailMode=false,detailScope=null,detailTitle="",detailRegion="all";
const regions={head:"頭部",trunk:"脊柱・胸郭・骨盤",arm:"上肢",leg:"下肢",neuro:"神経系",cardio:"循環器系",resp:"呼吸器系",digest:"消化器系",urine:"泌尿器系"};
const detailRegions={head:"頭頸部",trunk:"体幹",arm:"上肢",leg:"下肢"};
const summaries={all:["人体全体","Human anatomy","骨格と主要臓器（内部構造を含む）の位置関係を観察できる。骨格の不透明度を下げると体内の臓器が見やすくなる。"],bone:["骨格全体","Skeletal system","体を支え、内臓を保護し、筋肉と協働して運動を可能にする。部位を選択して観察しよう。"],organ:["主要臓器","Internal organs","呼吸・循環・消化・排泄などを支える臓器の位置と働きを観察する。肺・肝臓は内部構造を表示。"]};
let view="bone",selected=null,isolate=false,hidden=new Set(),labelsOn=true,boneOpacity=1,explode=0,yaw=0,pitch=0,zoom=1,focusId=null,model=null,root,scene,camera,renderer,raycaster,layout=new Map(),meshes=new Map(),loadToken=0,animation=null,request=0,stage=$("stage"),canvas=stage.querySelector("canvas"),modelReady=false;
let regionOpen=new Set(Object.keys(regions)),drag=null,raf=0,panMode=false,colorMode="anatomy",pointers=new Map(),gesture=null,multiTouch=false;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),toHex=c=>"#"+c.toString(16).padStart(6,"0");
const pan=V();
function resetPan(){pan.set(0,0,0)}
function activeView(p){return (view==="all"||view===p.system)&&(p.system==="bone"?$("layer-bone").checked:$("layer-organ").checked)}
function available(p){return !!meshes.get(p.id)}
function visible(p){return available(p)&&(isolate?selected===p.id:activeView(p)&&!hidden.has(p.id))}
function make(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
function catalog(){
 const host=$("parts"),q=$("search").value.trim().toLowerCase();host.replaceChildren();const filtered=parts.filter(p=>(view==="all"||p.system===view)&&(!q||(p.ja+" "+p.en+" "+p.id+" "+p.fma.join(" ")+" "+(p.aliases||[]).join(" ")).toLowerCase().includes(q)));
 $("part-count").textContent=filtered.length+" 部位";
 for(const [key,name] of Object.entries(detailMode?detailRegions:regions)){
  const ps=filtered.filter(p=>p.region===key);if(!ps.length)continue;const details=make("details","part-section");details.open=!!q||regionOpen.has(key);const summary=make("summary","",name+"（"+ps.length+"）");details.append(summary);details.addEventListener("toggle",()=>{if(details.open)regionOpen.add(key);else regionOpen.delete(key)});const rows=make("div");
  for(const p of ps){const r=make("div","part-row"+(selected===p.id?" selected":"")+(hidden.has(p.id)||modelReady&&!available(p)?" inactive":""));const b=make("button","select");b.setAttribute("aria-pressed",String(selected===p.id));b.disabled=modelReady&&!available(p);const dot=make("span","swatch");dot.style.setProperty("--color",toHex(colorMode==="study"?AnatomyAppearance.baseFor(p,p.elements[0],colorMode):p.color));const name=make("span","part-name",p.ja);if(detailMode){name.title=p.en+" · "+p.id+" · "+p.fma.join("");if(p.translated)name.append(make("small","part-en-mini",p.en))}b.append(dot,name);b.onclick=()=>choose(p.id);b.ondblclick=()=>{choose(p.id);focusPart(p.id)};const eye=make("button","eye",hidden.has(p.id)?"＋":"◉");eye.setAttribute("aria-label",(hidden.has(p.id)?"表示する：":"隠す：")+p.ja);eye.disabled=!available(p);eye.onclick=()=>toggleHidden(p.id);r.append(b,eye);rows.append(r)}details.append(rows);host.append(details);
 }
 if(!filtered.length)host.append(make("p","english","一致する部位がありません"));
}
function showDetail(){let p=parts.find(x=>x.id===selected),s=detailMode?[detailTitle,"Detailed anatomical structures","個別メッシュを選択して観察できます。同名の構造が複数に分かれる場合は番号で区別しています。"]:summaries[view];$("part-title").textContent=p?p.ja:s[0];$("description-kind").hidden=!detailMode||!p;$("description-kind").textContent=p?.knowledge?"位置・機能":"系統の学習メモ";$("part-en").textContent=p?p.en:s[1];$("part-description").textContent=p?p.description:s[2];$("selected-system").textContent=detailMode?(p?systems[p.category][0]:detailTitle):(p?regions[p.region]:view==="all"?"全身":view==="bone"?"骨格":"臓器");$("part-meta").hidden=!detailMode||!p;if(p&&detailMode)$("part-meta").textContent=p.id+" · "+p.fma.join(" · ")+ (p.kana?" · "+p.kana:"")+ (p.translated?" · "+(p.jaSource||"学習用訳"):"");$("subparts").hidden=detailMode||!p||p.elements.length<2;$("subparts").textContent=p&&!detailMode?"個別部位を見る（"+p.elements.length+"）":"個別部位を見る";for(const id of ["focus","isolate","hide"])$(id).disabled=!p||!available(p);$("isolate").setAttribute("aria-pressed",String(isolate));$("isolate").textContent=isolate?"全体に戻す":"単独表示";$("hide").textContent=p&&hidden.has(p.id)?"部位を表示":"部位を隠す"}
function choose(id){const p=parts.find(x=>x.id===id);if(!p||!available(p))return;selected=id;hidden.delete(id);if(isolate){focusId=id;resetPan();zoom=1}updateVisibility();updatePositions();catalog();showDetail();if(isolate)fit();applyMaterials();render()}
function focusPart(id){if(!id||!available({id}))return;focusId=id;resetPan();zoom=1;fit();render()}
function toggleHidden(id){if(!available({id}))return;if(hidden.has(id))hidden.delete(id);else hidden.add(id);if(isolate&&selected===id){isolate=false;focusId=null;resetPan();zoom=1}if(focusId===id&&hidden.has(id)){focusId=null;resetPan();zoom=1}updateVisibility();updatePositions();catalog();showDetail();fit();render()}
function setView(next){
 const back=detailMode;detailMode=false;detailScope=null;parts=overview;document.body.classList.remove("detail-mode");$("detailed-system").value="";$("detail-region-wrap").hidden=true;$("detail-back").hidden=true;$("search").placeholder="部位を検索";$("search").value="";if(back){modelReady=false;selected=null}
 view=next;isolate=false;focusId=null;hidden.clear();zoom=1;resetPan();explode=0;animation=null;
 $("layer-bone").checked=true;$("layer-organ").checked=true;
 boneOpacity=view==="all"?.40:1;$("bone-opacity").value=Math.round(boneOpacity*100);$("opacity-value").textContent=Math.round(boneOpacity*100)+"%";
 if(selected&&!parts.find(p=>p.id===selected&&activeView(p)))selected=null;
 document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===view)));$("view-title").textContent=view==="all"?"全身":view==="bone"?"骨格":"主要臓器";
 catalog();showDetail();updateVisibility();setExplode(0);setAngle("front",false);fit();render();if(back)startLoad();
}
function startLoad(){
 $("loading").hidden=false;$("load-actions").hidden=true;$("load-title").textContent="人体モデルを読み込んでいます";$("load-progress").hidden=false;$("load-progress").value=1;$("load-detail").textContent="部位データを確認中";loadEmbedded();
}
function openDetails(scope,title,region="all"){
 cancelAnimation();detailMode=true;detailScope=scope;detailTitle=title;detailRegion=region;parts=scope.filter(p=>region==="all"||p.region===region);
 selected=null;view="all";modelReady=false;isolate=false;focusId=null;hidden.clear();zoom=1;resetPan();explode=0;boneOpacity=1;labelsOn=true;
 $("layer-bone").checked=true;$("layer-organ").checked=true;$("bone-opacity").value=100;$("opacity-value").textContent="100%";
 document.body.classList.add("detail-mode");document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-pressed","false"));
 $("detail-region-wrap").hidden=false;$("detail-back").hidden=false;$("detail-region").value=region;
 $("search").placeholder="日本語・英語・FMA・IDで検索";$("search").value="";
 $("view-title").textContent=title+(region==="all"?"":" / "+detailRegions[region]);$("model-status").textContent="読み込み中";
 catalog();showDetail();setExplode(0);setAngle("front",false);startLoad();
}
$("detailed-system").addEventListener("change",e=>{const k=e.target.value;if(!k){setView("bone");return}const scope=detailAll.filter(p=>p.category===k);openDetails(scope,systems[k][0])});
$("detail-region").addEventListener("change",e=>{if(detailScope)openDetails(detailScope,detailTitle,e.target.value)});
$("detail-back").onclick=()=>setView("bone");
$("subparts").onclick=()=>{const p=overview.find(x=>x.id===selected);if(p){const ids=new Set(p.elements);$("detailed-system").value="";openDetails(detailAll.filter(x=>ids.has(x.id)),p.ja+" / 個別部位")}};
for(const [k,[name]] of Object.entries(systems)){let option=make("option","",name+"（"+detailAll.filter(p=>p.category===k).length+"）");option.value=k;$("detailed-system").append(option)}
function setControlsHidden(on){document.body.classList.toggle("controls-hidden",on);(on?$("restore-controls"):$("hide-controls")).focus({preventScroll:true})}
$("hide-controls").onclick=()=>setControlsHidden(true);
$("restore-controls").onclick=()=>setControlsHidden(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&document.body.classList.contains("controls-hidden")&&!$("source-dialog").open&&!$("quiz-dialog").open){e.preventDefault();setControlsHidden(false)}});
$("wide-view").onclick=()=>{let on=document.body.classList.toggle("wide-stage");document.body.classList.remove("controls-hidden");$("wide-view").textContent=on?"通常画面":"大画面";$("wide-view").setAttribute("aria-pressed",String(on));requestAnimationFrame(()=>{buildLayout();updatePositions();fit();render()})};
function updateColorMode(){colorMode=colorMode==="anatomy"?"study":"anatomy";$("color-mode").textContent=colorMode==="study"?"部位色":"解剖色";$("color-mode").setAttribute("aria-pressed",String(colorMode==="study"));for(const obj of meshes.values())AnatomyAppearance.colorGeometry(obj.geometry,obj.userData.part,colorMode);catalog();render()}
$("color-mode").onclick=updateColorMode;
function applyMaterials(){
 for(const [id,obj] of meshes){const p=obj.userData.part,m=obj.material;const on=selected===id;m.color.setHex(0xffffff);m.emissive.setHex(on?0xb78319:0x000000);m.emissiveIntensity=on?.22:0;const opacity=!detailMode&&p.system==="bone"&&(!on||!isolate)?boneOpacity:1;m.opacity=opacity;m.transparent=opacity<.999;m.depthWrite=opacity>=.999;obj.renderOrder=opacity<.999?2:0;m.needsUpdate=true;}
}
function updateVisibility(){for(const [id,obj] of meshes)obj.visible=visible(obj.userData.part);applyMaterials();buildLayout()}
function buildLayout(){layout.clear();if(!modelReady)return;const list=model.groups.filter(visible);if(!list.length)return;
 // Shelf layout keeps parts at the same model scale; all structures visible in the anterior exploded view.
 const aspect=Math.max(.60,(stage.clientWidth||650)/(stage.clientHeight||450)),gap=detailMode?.16:.42,minSize=detailMode?.10:.28,rects=list.map(g=>({g,w:Math.max(minSize,g.max[0]-g.min[0])+gap,h:Math.max(minSize,g.max[1]-g.min[1])+gap}));
 const area=rects.reduce((a,r)=>a+r.w*r.h,0),limit=Math.max(...rects.map(r=>r.w),Math.min(detailMode?70:15,Math.max(detailMode?1.2:5.5,Math.sqrt(area*aspect)*1.30)));
 let x=0,y=0,rowH=0,usedW=0;const placed=[];for(const r of rects){if(x>0&&x+r.w>limit){y+=rowH;rowH=0;x=0}placed.push({g:r.g,x:x+r.w/2,y:y+r.h/2});x+=r.w;rowH=Math.max(rowH,r.h);usedW=Math.max(usedW,x)}let usedH=y+rowH;
 for(const r of placed)layout.set(r.g.id,V(r.x-usedW/2,usedH/2-r.y,0));
}
function updatePositions(){if(!modelReady)return;const s=explode/100,t=s*s*(3-2*s);for(const g of model.groups){const o=meshes.get(g.id);const p=V(...g.pivot),target=layout.get(g.id)||p;o.position.copy(p).lerp(target,t)}}
function setExplode(n){explode=clamp(Math.round(n),0,100);$("explode").value=explode;$("explode-value").textContent=explode+"%";$("explode-caption").textContent=explode===0?"組み立てた状態":explode===100?"部位を分解した状態":"位置関係を確認しながら展開";$("animate").textContent=animation?"■ 停止":explode>=95?"▶ 組み立てる":"▶ 分解する";updatePositions();fit();render()}
function setAngle(next,draw=true){yaw=next==="back"?Math.PI:next==="side"?Math.PI/2:0;pitch=0;document.querySelectorAll("[data-angle]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.angle===next)));$("orientation-text").textContent=next==="front"?"前面":next==="back"?"背面":"側面";$("leftRight").textContent=next==="front"?"右　　左":next==="back"?"左　　右":"";if(draw){fit();render()}}
function setFree(){document.querySelectorAll("[data-angle]").forEach(x=>x.setAttribute("aria-pressed","false"));$("orientation-text").textContent="自由視点";$("leftRight").textContent=""}
function fit(){
 if(!renderer||!camera)return;const w=stage.clientWidth||650,h=stage.clientHeight||430,aspect=w/h;renderer.setSize(w,h,false);
 const list=[...meshes.values()].filter(o=>o.visible&&(!focusId||o.userData.part.id===focusId));const bounds=new T.Box3();
 for(const o of list){const g=o.userData.part,off=o.position.clone().sub(V(...g.pivot));bounds.expandByPoint(V(...g.min).add(off));bounds.expandByPoint(V(...g.max).add(off))}
 const center=bounds.isEmpty()?V():bounds.getCenter(V());const radius=bounds.isEmpty()?5:Math.max(.35,bounds.getSize(V()).length()/2);
 const target=center.clone().add(pan);camera.position.copy(target).add(V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(Math.max(30,radius*4)));camera.lookAt(target);camera.updateMatrixWorld(true);
 const viewMat=camera.matrixWorldInverse;let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
 if(!bounds.isEmpty())for(let x of [bounds.min.x,bounds.max.x])for(let y of [bounds.min.y,bounds.max.y])for(let z of [bounds.min.z,bounds.max.z]){let q=V(x,y,z).applyMatrix4(viewMat);left=Math.min(left,q.x);right=Math.max(right,q.x);bottom=Math.min(bottom,q.y);top=Math.max(top,q.y)}
 const half=(bounds.isEmpty()?5.8:Math.max(.10,(top-bottom)*.55,(right-left)*.55/aspect))/zoom;
 camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
}
// Camera space translation and cursor-centred orthographic zoom. Keep the world point under the pointer stationary.
function cameraAxes(){return [V().setFromMatrixColumn(camera.matrixWorld,0).normalize(),V().setFromMatrixColumn(camera.matrixWorld,1).normalize()]}
function panBy(dx,dy){if(!modelReady||!camera)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const [right,up]=cameraAxes();pan.addScaledVector(right,-dx*(camera.right-camera.left)/r.width);pan.addScaledVector(up,dy*(camera.top-camera.bottom)/r.height);fit();render()}
function zoomAt(factor,x,y){if(!modelReady||!camera)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const next=clamp(zoom*factor,.4,24);if(next===zoom)return;const ratio=1-zoom/next,nx=x==null?0:clamp((x-r.left)/r.width*2-1,-1,1),ny=y==null?0:clamp(1-(y-r.top)/r.height*2,-1,1),[right,up]=cameraAxes();pan.addScaledVector(right,nx*(camera.right-camera.left)/2*ratio);pan.addScaledVector(up,ny*(camera.top-camera.bottom)/2*ratio);zoom=next;fit();render()}
function pickPart(x,y){if(!modelReady)return null;const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return null;const p=new T.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2);raycaster.setFromCamera(p,camera);const hits=raycaster.intersectObjects([...meshes.values()].filter(o=>o.visible),false);return hits.length?(hits.find(h=>h.object.material.opacity>.6)||hits[0]).object.userData.part.id:null}
function setPanMode(on){panMode=on;$("pan-mode").setAttribute("aria-pressed",String(on));canvas.classList.toggle("pan-cursor",on)}
$("pan-mode").onclick=()=>setPanMode(!panMode);
function resetCamera(){focusId=null;zoom=1;resetPan();setAngle("front");fit();render()}
function render(){if(!renderer||request)return;request=requestAnimationFrame(()=>{request=0;renderer.render(scene,camera);drawLabels()})}
function drawLabels(){const host=$("labels");if(preview||!labelsOn||!modelReady){host.hidden=true;return}host.hidden=false;let show=[];
 if(selected&&meshes.get(selected)?.visible)show=[selected];
 else if(explode>=70)show=[];
 else show=(view==="bone"?["skull","thoracic","hip_l","humerus_r","femur_l"]:view==="organ"?["brain","heart","lung_l","liver","kidney_l","large"]:["skull","heart","liver","femur_l"]).filter(id=>meshes.get(id)?.visible);
 host.replaceChildren();const w=stage.clientWidth,h=stage.clientHeight;
 show.forEach((id,i)=>{const o=meshes.get(id),q=o.position.clone().project(camera);if(Math.abs(q.x)>1||Math.abs(q.y)>1)return;const ax=(q.x+1)*w/2,ay=(1-q.y)*h/2,dir=ax>w/2?1:-1;const p=o.userData.part,wide=p.ja.length*5+17;let px=clamp(ax+dir*(selected?77:56),wide,w-wide),py=clamp(ay+(selected?-30:(i%2?9:-10)),18,h-26);const l=make("span","pin-line"),b=make("span","pin",p.ja);l.style.left=ax+"px";l.style.top=ay+"px";l.style.width=Math.hypot(px-ax,py-ay)+"px";l.style.transform="rotate("+Math.atan2(py-ay,px-ax)+"rad)";b.style.left=px+"px";b.style.top=py+"px";host.append(l,b)});
}
function geometry(g){let geo=new T.BufferGeometry();geo.setAttribute("position",new T.BufferAttribute(g.positions,3));if(g.normals)geo.setAttribute("normal",new T.BufferAttribute(g.normals,3));geo.setIndex(new T.BufferAttribute(g.indices,1));if(!g.normals)geo.computeVertexNormals();geo.computeBoundingSphere();AnatomyAppearance.colorGeometry(geo,g,colorMode);return geo}
function attach(data){
 if(!detailMode&&data.groups.length<25)throw Error("モデル部位が不足しています");
 for(const obj of meshes.values()){root.remove(obj);obj.geometry.dispose();obj.material.dispose()}meshes.clear();model=data;
 for(const g of data.groups){let geo=geometry(g),mat=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78,metalness:0,side:T.DoubleSide});const mesh=new T.Mesh(geo,mat);mesh.position.set(...g.pivot);mesh.userData.part=g;root.add(mesh);meshes.set(g.id,mesh)}
 modelReady=true;$("loading").hidden=true;$("model-status").textContent=model.groups.length+(detailMode?" 個別メッシュ":" 部位")+" · 3Dモデル";$("model-info").textContent=model.source+" / "+model.groups.length+(detailMode?" 個別メッシュ・":" 部位・")+model.triangles.toLocaleString()+" 三角形"+(model.missing.length?"（欠落 "+model.missing.length+"）":"");updateVisibility();catalog();showDetail();updatePositions();fit();render();
}
function progress(n,detail){$("load-progress").hidden=false;$("load-progress").value=n;$("load-detail").textContent=detail}
function askFile(reason){$("loading").hidden=false;$("load-actions").hidden=false;$("load-progress").hidden=true;$("load-title").textContent="人体データを読み込む";$("load-detail").textContent=reason||"BodyParts3Dの公式OBJ ZIPファイルを選択してください。"}
function initScene(){
 if(!T)throw Error("Three.jsが読み込めません");scene=new T.Scene();root=new T.Group();scene.add(root);camera=new T.OrthographicCamera(-6,6,6,-6,.01,300);raycaster=new T.Raycaster();
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 scene.add(new T.HemisphereLight(0xf8f2e8,0x788c99,.85));for(const [p,n,c] of [[[-4,7,7],2.30,0xfff6e6],[[6,1,3],.45,0xe5f0ff],[[0,5,-6],.85,0xf5fafb]]){const l=new T.DirectionalLight(c,n);l.position.set(...p);scene.add(l)}
 canvas.addEventListener("contextmenu",e=>e.preventDefault());
 function getGesture(){const a=[...pointers.values()];if(a.length<2)return null;const [p,q]=a;return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,d:Math.max(1,Math.hypot(p.x-q.x,p.y-q.y))}}
 canvas.addEventListener("pointerdown",e=>{if(!modelReady||e.button>2)return;canvas.focus({preventScroll:true});pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});canvas.setPointerCapture(e.pointerId);if(pointers.size>1){multiTouch=true;drag=null;gesture=getGesture();return}multiTouch=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,moved:false,mode:panMode||e.shiftKey||e.button===1||e.button===2?"pan":"rotate",primary:e.button===0}});
 canvas.addEventListener("pointermove",e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>1){const next=getGesture();if(next&&gesture){panBy(next.x-gesture.x,next.y-gesture.y);zoomAt(next.d/gesture.d,next.x,next.y)}gesture=next;return}if(!drag||drag.id!==e.pointerId||multiTouch)return;const dx=e.clientX-drag.px,dy=e.clientY-drag.py;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>3)drag.moved=true;if(drag.moved){if(drag.mode==="pan"||e.shiftKey)panBy(dx,dy);else{yaw-=dx*.008;pitch=clamp(pitch+dy*.008,-Math.PI*.43,Math.PI*.43);setFree();fit();render()}}drag.px=e.clientX;drag.py=e.clientY});
 function endPointer(e,cancel=false){const was=drag;pointers.delete(e.pointerId);gesture=getGesture();if(pointers.size===0){drag=null;const skip=multiTouch;multiTouch=false;if(!cancel&&!skip&&was&&!was.moved&&was.primary&&modelReady){const id=pickPart(e.clientX,e.clientY);if(id)choose(id)}}}
 canvas.addEventListener("pointerup",e=>endPointer(e));canvas.addEventListener("pointercancel",e=>endPointer(e,true));canvas.addEventListener("lostpointercapture",e=>{if(pointers.has(e.pointerId))endPointer(e,true)});
 canvas.addEventListener("dblclick",e=>{const id=pickPart(e.clientX,e.clientY);if(id){choose(id);focusPart(id)}});
 canvas.addEventListener("wheel",e=>{e.preventDefault();const dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);zoomAt(Math.exp(-clamp(dy,-900,900)*.0017),e.clientX,e.clientY)},{passive:false});
 canvas.addEventListener("keydown",e=>{const moves={ArrowLeft:[32,0],ArrowRight:[-32,0],ArrowUp:[0,32],ArrowDown:[0,-32]};if(moves[e.key]){e.preventDefault();panBy(...moves[e.key])}else if(e.key==="+"||e.key==="="){e.preventDefault();zoomAt(1.22)}else if(e.key==="-"){e.preventDefault();zoomAt(1/1.22)}else if(e.key==="Home"){e.preventDefault();resetCamera()}});
 new ResizeObserver(()=>{buildLayout();updatePositions();fit();render()}).observe(stage);fit();render();
}
function cacheOpen(){return new Promise((resolve,reject)=>{if(!window.indexedDB)return reject(Error("cache unavailable"));const req=indexedDB.open("anatomy-atlas-data",1);req.onupgradeneeded=()=>req.result.createObjectStore("archive");req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function saveArchive(file){try{const db=await cacheOpen();await new Promise((r,j)=>{const tx=db.transaction("archive","readwrite");tx.objectStore("archive").put(file,"bp3d");tx.oncomplete=r;tx.onerror=()=>j(tx.error)});db.close()}catch(e){console.warn("Local archive cache unavailable",e)}}
async function readArchive(){try{const db=await cacheOpen();const data=await new Promise((r,j)=>{const q=db.transaction("archive").objectStore("archive").get("bp3d");q.onsuccess=()=>r(q.result);q.onerror=()=>j(q.error)});db.close();return data}catch{return null}}
async function loadEmbedded(){let token=++loadToken;try{const data=await AnatomyLoader.fromEmbedded(parts,(a,b)=>{if(token===loadToken)progress(a,b)});if(token===loadToken)attach(data)}catch(e){console.error(e);if(token!==loadToken)return;if(detailMode){$("load-title").textContent="詳細モデルを読み込めませんでした";$("load-detail").textContent="系統・範囲を変更するか、全体表示に戻ってください。";$("load-progress").hidden=true;return}const cached=await readArchive();if(cached){try{const data=await AnatomyLoader.fromArchive(cached,parts,progress);if(token===loadToken)attach(data);return}catch(e){console.error(e)}}if(token===loadToken)askFile("公開モデルを読み込めませんでした。公式ZIPを端末から読み込めます。")}}
async function importArchive(file){if(!file||!renderer||detailMode)return;let token=++loadToken;$("loading").hidden=false;$("load-actions").hidden=true;$("load-title").textContent="人体モデルを構築しています";try{const data=await AnatomyLoader.fromArchive(file,parts,progress);if(token!==loadToken)return;attach(data);await saveArchive(file)}catch(e){console.error(e);if(token===loadToken)askFile(e.message||"モデルを読み込めませんでした")}}
function animate(now){if(!animation)return;const t=clamp((now-animation.start)/1000,0,1),s=t*t*(3-2*t);setExplode(animation.from+(animation.to-animation.from)*s);if(t<1)raf=requestAnimationFrame(animate);else{animation=null;setExplode(explode)}}
function cancelAnimation(){if(animation){cancelAnimationFrame(raf);animation=null}$("animate").textContent=explode>=95?"▶ 組み立てる":"▶ 分解する"}
$("animate").onclick=()=>{if(!modelReady)return;if(animation){cancelAnimation();return}focusId=null;resetPan();setAngle("front",false);zoom=1;animation={from:explode,to:explode>=95?0:100,start:performance.now()};raf=requestAnimationFrame(animate)};
$("explode").oninput=e=>{cancelAnimation();if(focusId||pan.lengthSq()>0||zoom!==1){focusId=null;resetPan();zoom=1}setExplode(+e.target.value)};
$("assemble").onclick=()=>{cancelAnimation();focusId=null;resetPan();zoom=1;setExplode(0)};$("explode-all").onclick=()=>{cancelAnimation();focusId=null;resetPan();zoom=1;setAngle("front",false);setExplode(100)};
$("reset").onclick=resetCamera;$("zoom-in").onclick=()=>zoomAt(1.22);$("zoom-out").onclick=()=>zoomAt(1/1.22);$("labels-toggle").onclick=()=>{labelsOn=!labelsOn;$("labels-toggle").setAttribute("aria-pressed",String(labelsOn));render()};
$("search").oninput=catalog;document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));document.querySelectorAll("[data-angle]").forEach(b=>b.onclick=()=>setAngle(b.dataset.angle));
$("focus").onclick=()=>focusPart(selected);$("isolate").onclick=()=>{if(!selected||!available({id:selected}))return;isolate=!isolate;focusId=isolate?selected:null;resetPan();zoom=1;updateVisibility();updatePositions();showDetail();fit();render()};$("hide").onclick=()=>{if(selected)toggleHidden(selected)};$("show-all").onclick=()=>{hidden.clear();isolate=false;focusId=null;resetPan();zoom=1;$("layer-bone").checked=true;$("layer-organ").checked=true;updateVisibility();updatePositions();catalog();showDetail();fit();render()};
for(const id of ["layer-bone","layer-organ"])$(id).onchange=()=>{isolate=false;focusId=null;resetPan();zoom=1;updateVisibility();updatePositions();fit();render()};
$("bone-opacity").oninput=e=>{boneOpacity=+e.target.value/100;$("opacity-value").textContent=Math.round(boneOpacity*100)+"%";applyMaterials();render()};
$("archive").onchange=e=>{let f=e.target.files?.[0];if(f)importArchive(f)};$("import-new").onclick=()=>$("archive").click();
$("sources").onclick=()=>$("source-dialog").showModal();document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).close());
const quizzes=[["脳を保護する骨は？",["大腿骨","頭蓋骨","胸骨"],1,"頭蓋骨が頭蓋腔をつくり脳を保護する。","skull"],["通常、肋骨は何対ある？",["7対","12対","24対"],1,"通常12対（計24本）。胸郭は心臓と肺を守る。","ribs_r"],["膝関節の内側で体重を支える下腿の骨は？",["腓骨","上腕骨","脛骨"],2,"脛骨が下腿の主な荷重支持骨。","tibia_r"],["肺で行われる主な働きは？",["胆汁の生成","ガス交換","尿の貯蔵"],1,"肺胞で酸素と二酸化炭素のガス交換が起こる。","lung_r"],["インスリンを分泌する臓器は？",["膵臓","肝臓","胃"],0,"膵臓のランゲルハンス島β細胞がインスリンを分泌する。","pancreas"],["尿をつくる臓器は？",["膀胱","腎臓","小腸"],1,"腎臓で尿が作られ、膀胱は尿を貯蔵する。","kidney_r"],["胆汁を作るのはどこ？",["胆嚢","肝臓","胃"],1,"胆汁は肝臓で作られ、胆嚢で貯蔵・濃縮される。","liver"],["養分の吸収が主に行われるのは？",["小腸","食道","大動脈"],0,"消化・栄養素吸収の中心は小腸。","small"]];
let qi=0,score=0,answered=false;
function showQuiz(){const q=quizzes[qi];answered=false;$("quiz-count").textContent=(qi+1)+" / "+quizzes.length;$("quiz-question").textContent=q[0];$("quiz-answers").replaceChildren();$("quiz-feedback").textContent="";$("quiz-next").hidden=true;q[1].forEach((label,i)=>{const b=make("button","",label);b.onclick=()=>{if(answered)return;answered=true;if(i===q[2])score++;[...$("quiz-answers").children].forEach((el,j)=>{el.disabled=true;if(j===q[2])el.classList.add("correct");else if(j===i)el.classList.add("wrong")});$("quiz-feedback").textContent=(i===q[2]?"正解！ ":"不正解。 ")+q[3];$("quiz-next").hidden=false;$("quiz-next").textContent=qi===quizzes.length-1?"結果を見る":"次の問題";};$("quiz-answers").append(b)})}
$("quiz").onclick=()=>{qi=score=0;showQuiz();$("quiz-dialog").showModal()};$("quiz-next").onclick=()=>{if(++qi<quizzes.length)showQuiz();else{$("quiz-count").textContent="完了";$("quiz-question").textContent=score+" / "+quizzes.length+" 問正解";$("quiz-answers").replaceChildren();$("quiz-feedback").textContent="気になった部位を3Dモデルで確認しよう。";$("quiz-next").hidden=true}};
catalog();showDetail();
try{initScene();loadEmbedded()}catch(e){console.error(e);askFile("WebGLを利用できません。モデルの表示にはWebGL対応ブラウザーが必要です。")}
})();
