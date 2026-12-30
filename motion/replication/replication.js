(()=>{"use strict";
const $=id=>document.getElementById(id),preview=document.body.classList.contains("preview");
const steps=[
 ["解旋","ヘリカーゼがATPを使って二本鎖をほどき、鋳型となる2本の親鎖を露出させる。"],
 ["プライマー","プライマーゼ（真核生物ではPol αと協働）がRNAプライマーを作る。DNAポリメラーゼは既存の3′-OHからしか伸長できない。"],
 ["伸長","DNAポリメラーゼは鋳型を3′→5′に読み、新しいDNAを必ず5′→3′に伸長する。リーディング鎖はフォークと同じ向きに伸びる。"],
 ["岡崎フラグメント","ラギング鎖はフォークと逆向きに少しずつ合成される。RNAプライマーごとに短いDNA断片（岡崎フラグメント）ができる。"],
 ["置換・連結","RNAプライマーを除去し、DNAで置き換える。DNAリガーゼが隣のDNA断片間の切れ目を連結する。"],
 ["半保存的複製","2本の娘DNAが完成する。それぞれ親鎖1本と新生鎖1本を含む。染色体末端の問題はこの模型では省略。"]
];
const topics=[
 ["DNAの複製","DNA replication","半保存的複製によって遺伝情報をコピーする。親鎖は各々、相補的な新生鎖の鋳型になる。","fork",3],
 ["ヘリカーゼ","Helicase","ATPのエネルギーを利用してDNAの二本鎖をほどく。塩基間の水素結合を解離させるが、DNAの主鎖は切断しない。","fork",0],
 ["RNAプライマー","RNA primer","DNAポリメラーゼは伸長開始に必要な3′-OHがないと合成を開始できない。プライマーゼが短いRNAを作り、開始点を提供する。","fork",1],
 ["リーディング鎖","Leading strand","複製フォークが進む向きへ連続的に5′→3′合成される。真核生物では主にDNAポリメラーゼεが担当する。","fork",2],
 ["ラギング鎖","Lagging strand","鋳型の向きが逆なので、フォークと逆方向に5′→3′合成する短い岡崎フラグメントを繰り返し作る。真核生物では主にPol δが担当する。","fork",3],
 ["DNAリガーゼ","DNA ligase","RNAプライマー除去とDNAへの置換後、隣接するDNA断片の糖・リン酸骨格の切れ目をホスホジエステル結合で封じる。","fork",4],
 ["DNAポリメラーゼ δ","DNA polymerase delta","酵母S. cerevisiaeの触媒サブユニットPol3の実測構造（PDB 3IAY）。表面を切り替えるとCα主鎖とDNAの位置関係が見える。","polymerase"],
 ["活性部位","Active site","鋳型G（グアニン）にdCTPが相補的に結合している。通常、伸長鎖の3′-OHとdCTPのαリン酸が反応し、Mg²⁺が触媒作用を助ける。この実験構造はCa²⁺と末端ddCMPで反応を停止させている。","site"]
];
const qs=[
 ["DNAポリメラーゼが新生鎖を伸長する向きは？",["3′→5′","5′→3′","どちらでもよい"],1,"鋳型は3′→5′に読み、新生鎖を5′→3′に伸長する。"],
 ["二本鎖をほどく酵素は？",["DNAリガーゼ","プライマーゼ","ヘリカーゼ"],2,"ヘリカーゼがATPを利用して二本鎖をほどく。"],
 ["RNAプライマーの役割は？",["伸長開始に必要な3′-OHを提供","DNA断片をつなぐ","親鎖を切断"],0,"DNAポリメラーゼは既存の3′-OHから伸長する。"],
 ["ラギング鎖でできる短いDNA断片は？",["岡崎フラグメント","アミノ酸","ヌクレオソーム"],0,"ラギング鎖は不連続に合成される。"],
 ["DNAの切れ目を連結するのは？",["プライマーゼ","DNAリガーゼ","ヘリカーゼ"],1,"DNAリガーゼはDNA主鎖の切れ目を封じる。"],
 ["半保存的複製でできる娘DNA1分子の構成は？",["親鎖2本","新生鎖2本","親鎖1本と新生鎖1本"],2,"娘DNAは1本ずつ親鎖を受け継ぐ。"],
 ["実測構造3IAYでdCTPと対合する鋳型塩基は？",["A","G","T"],1,"G–Cは相補的な塩基対。"],
 ["真核生物のラギング鎖で主に働くポリメラーゼは？",["Pol δ","Pol ε","RNAポリメラーゼ"],0,"Pol δは主にラギング鎖、Pol εは主にリーディング鎖を合成する。"]
];
let mode="fork",time=3,playing=false,selected=0,lastStep=-1,labelsOn=true,solid=true,model=null,loadError=false,zoom=1,rotX=.05,rotY=0;
let scene,camera,renderer,root,fork,modelPromise,layout,draw=()=>{},updateFork=()=>{},resize=()=>{},pin=[];
function button(text,fn,parent){const b=document.createElement("button");b.textContent=text;b.onclick=fn;parent.appendChild(b);return b}
const topicButtons=topics.map((t,i)=>{let b=button(t[0],()=>select(i),$("topics"));b.className="topic";b.style.setProperty("--topic",["#288c83","#6383b7","#a779ad","#dcaa47","#dcaa47","#71a699","#809ab2","#c36377"][i]);return b});
const stepButtons=steps.map((s,i)=>button(s[0],()=>{playing=false;setTime(i);},$("steps")));
function info(i){selected=i;topicButtons.forEach((b,j)=>{b.setAttribute("aria-pressed",j===i);b.classList.toggle("on",j===i)});let t=topics[i];$("topic-title").textContent=t[0];$("topic-en").textContent=t[1];$("topic-description").textContent=t[2]}
function select(i){let t=topics[i];setMode(t[3]);if(t[4]!=null)setTime(t[4]);info(i)}
function setTime(t){time=Math.max(0,Math.min(5,t));let s=Math.min(5,Math.floor(time+1e-5));$("progress").value=Math.round(time*100);if(s!==lastStep){lastStep=s;$("step-title").textContent=steps[s][0];$("step-description").textContent=steps[s][1];$("step-count").textContent=$("progress-output").textContent=(s+1)+" / 6";stepButtons.forEach((b,i)=>b.setAttribute("aria-pressed",i===s));} $("play").textContent=playing?"Ⅱ 一時停止":"▶ 再生";updateFork();draw()}
function setMode(m){
 mode=m;playing=false;$("play").textContent="▶ 再生";
 document.querySelectorAll("[data-mode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mode===m));
 $("reaction-panel").hidden=m!=="fork";$("structure-panel").hidden=m==="fork";
 $("fork-legend").hidden=m!=="fork";$("protein-legend").hidden=m!=="polymerase";$("site-legend").hidden=m!=="site";$("surface-toggle").hidden=m!=="polymerase";
 $("species").textContent=m==="fork"?"真核生物のDNA複製（模式図）":"S. cerevisiae · PDB 3IAY · 2.00 Å";
 $("model-note").textContent=m==="fork"?"酵素の大きさ・時間は模式表現":m==="polymerase"?"原子座標から生成した近似表面｜実測構造":"G–dCTPの塩基対｜Ca²⁺・ddCMPで反応を停止した実験構造";
 $("structure-title").textContent=m==="site"?"活性部位 · G–dCTP":"DNAポリメラーゼ δ（Pol3）";
 $("structure-detail").textContent=m==="site"?"鋳型G · dCTP · 伸長鎖末端ddCMP · Ca²⁺":"酵母の触媒サブユニット · 鋳型鎖 · 伸長鎖 · dCTP";
 $("structure-note").textContent=m==="site"?"破線はGとdCTPの水素結合。通常の反応では伸長鎖の3′-OHとMg²⁺が必要。":"表面表示を切り替えると、Cα主鎖とDNAの位置関係を観察できる。";
 $("focus-site").textContent=m==="site"?"ポリメラーゼ全体へ ↗":"活性部位を拡大 ↗";
 if(root){fork.visible=m==="fork";if(model){model.full.visible=m==="polymerase";model.site.visible=m==="site"}}
 $("loading").hidden=m==="fork"||!!model;
 if(loadError&&m!=="fork")$("loading").textContent="実測データの読み込みに失敗しました。クリックで再試行";
 if(m!=="fork"&&!model&&!loadError)loadModel();
 reset();if(m!=="fork")info(m==="site"?7:6);else if(selected>=6)info(0);
}
function reset(){zoom=1;rotX=mode==="fork"?.04:mode==="site"?0:.08;rotY=mode==="fork"?0:mode==="site"?0:-.18;resize();draw()}
$("reset").onclick=reset;$("progress").oninput=e=>{playing=false;setTime(+e.target.value/100)};
$("play").onclick=()=>{if(time>=5)setTime(0);playing=!playing;setTime(time)};
$("zoom-out").onclick=()=>{zoom=Math.max(.65,zoom/1.2);resize();draw()};$("zoom-in").onclick=()=>{zoom=Math.min(3.5,zoom*1.2);resize();draw()};
$("labels-toggle").onclick=()=>{labelsOn=!labelsOn;$("labels-toggle").setAttribute("aria-pressed",labelsOn);draw()};
$("surface-toggle").onclick=()=>{solid=!solid;$("surface-toggle").setAttribute("aria-pressed",solid);$("surface-toggle").textContent=solid?"表面":"主鎖";if(model){model.surfaceMesh.visible=solid;model.trace.visible=!solid}draw()};
$("focus-site").onclick=()=>setMode(mode==="site"?"polymerase":"site");
document.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$("loading").onclick=()=>{if(loadError){loadError=false;modelPromise=null;$("loading").textContent="実測座標から分子モデルを構築中…";loadModel()}};
let qi=0,score=0,answered=false;function showQuestion(){let q=qs[qi];answered=false;$("answers").replaceChildren();$("question-count").textContent=(qi+1)+" / "+qs.length;$("question-text").textContent=q[0];$("feedback").textContent="";$("quiz-next").hidden=true;q[1].forEach((a,i)=>button(a,()=>{if(answered)return;answered=true;if(i===q[2])score++;[...$("answers").children].forEach((b,j)=>{b.disabled=true;if(j===q[2])b.classList.add("correct");else if(j===i)b.classList.add("wrong")});$("feedback").textContent=(i===q[2]?"正解！ ":"不正解。 ")+q[3];$("quiz-next").hidden=false;$("quiz-next").textContent=qi===qs.length-1?"結果を見る":"次の問題 →"},$("answers")))}
$("quiz").onclick=()=>{qi=score=0;showQuestion();$("quiz-dialog").showModal()};$("quiz-close").onclick=()=>$("quiz-dialog").close();
$("quiz-next").onclick=()=>{if(++qi<qs.length)showQuestion();else{$("question-count").textContent="完了";$("question-text").textContent=score+" / "+qs.length+" 問正解";$("answers").replaceChildren();$("feedback").textContent="複製の方向と各酵素の役割をもう一度確認しよう。";$("quiz-next").hidden=true}};
async function loadModel(){if(modelPromise||!root)return modelPromise;modelPromise=ReplicationMolecule.load().then(m=>{model=m;root.add(m.full,m.site);m.full.visible=mode==="polymerase";m.site.visible=mode==="site";layout.delta.add(m.forkSurface);layout.deltaPlaceholder.visible=false;$("loading").hidden=true;resize();draw();return m}).catch(err=>{console.error(err);loadError=true;if(mode!=="fork"){$("loading").hidden=false;$("loading").textContent="実測データの読み込みに失敗しました。クリックで再試行"}else $("model-note").textContent="模式モデル｜実測データ未読み込み"});return modelPromise}
function init(){
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),N=24,dx=.5,up=V(0,1,0),stage=$("stage"),canvas=stage.querySelector("canvas");
 const old=0x288c83,gold=0xdcaa47,rna=0xa779ad,blue=0x6383b7,rose=0xb57882;
 scene=new T.Scene();camera=new T.OrthographicCamera(-8,8,4,-4,.1,100);camera.position.set(0,0,25);camera.lookAt(0,0,0);
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(0xffffff,0);renderer.outputColorSpace=T.SRGBColorSpace;
 scene.add(new T.HemisphereLight(0xfff9eb,0x9dadb0,1.65));for(let [p,int] of [[V(-5,8,10),2.15],[V(7,-2,4),.65],[V(0,4,-5),.55]]){let l=new T.DirectionalLight(0xffffff,int);l.position.copy(p);scene.add(l)}
 root=new T.Group();fork=new T.Group();scene.add(root);root.add(fork);
 const ballGeo=new T.SphereGeometry(1,16,12),rodGeo=new T.CylinderGeometry(1,1,1,12),mat=new Map();
 function M(c){if(!mat.has(c))mat.set(c,new T.MeshStandardMaterial({color:c,roughness:.43}));return mat.get(c)}
 function mesh(g,geo,c){const m=new T.Mesh(geo,M(c));g.add(m);return m}
 function ball(g,c,r){let m=mesh(g,ballGeo,c);m.scale.setScalar(r);return m}
 function rod(m,a,b,r,c){if(a.distanceToSquared(b)<1e-8){m.visible=false;return}m.visible=true;m.material=M(c);m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());m.scale.set(r,a.distanceTo(b),r)}
 function points(){return Array.from({length:N},()=>V())}
 function strand(c){return {p:points(),b:Array.from({length:N},()=>ball(fork,c,.13)),r:Array.from({length:N-1},()=>mesh(fork,rodGeo,c))}}
 const strands=[strand(old),strand(old),strand(gold),strand(gold)],pair=Array.from({length:N},()=>[mesh(fork,rodGeo,old),mesh(fork,rodGeo,old),mesh(fork,rodGeo,gold)]),colors=[0x549c7c,0xd4a65b,0x7297c8,0xc97e81];
 function lobed(c,s=1){let g=new T.Group();for(let [x,y,z,r,a,b,d] of [[-.36,0,0,.54,1.1,1,.78],[.31,0,0,.49,1,1.2,.8],[0,.36,.12,.43,1.2,.75,.9],[-.08,-.32,.12,.34,1.2,.75,.9]]){let m=ball(g,c,r);m.position.set(x,y,z);m.scale.multiply(V(a,b,d))}g.scale.setScalar(s);return g}
 let helicase=new T.Group();fork.add(helicase);let ring=mesh(helicase,new T.TorusGeometry(.42,.15,12,48),blue);ring.rotation.y=Math.PI/2;for(let j=0;j<6;j++){let m=ball(helicase,blue,.22);m.position.set(0,.45*Math.cos(j*Math.PI/3),.45*Math.sin(j*Math.PI/3));m.scale.set(.3,.24,.24)}
 let eps=lobed(rose,.85),delta=new T.Group(),placeholder=lobed(0x809ab2,.95),primase=lobed(rna,.55),ligase=lobed(0x71a699,.7);delta.add(placeholder);fork.add(eps,delta,primase,ligase);layout={delta,deltaPlaceholder:placeholder};
 const x=i=>(i-(N-1)/2)*dx,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=v=>{v=clamp(v);return v*v*(3-2*v)},lerp=(a,b,u)=>a+(b-a)*u;
 const fragments=[[0,6],[7,13],[14,20],[21,23]],F=[6,9,15,22,25,31];
 let activeLabels=[];
 function label(text,p,type="",ox=0,oy=0){activeLabels.push({text,p,type,ox,oy})}
 function mark(t,p,type,dx=0,dy=0){label(t,p.clone(),type,dx,dy)}
 updateFork=()=>{
  let s=Math.min(4,Math.floor(time)),f=lerp(F[s],F[s+1],time-s),leadEnd=time>=5?N-1:time<1?-1:Math.min(N-1,Math.floor(f-2.8),Math.floor(1+(time-1)*7.6));
  let present=[Array(N).fill(true),Array(N).fill(true),Array(N).fill(false),Array(N).fill(false)],prim=[Array(N).fill(false),Array(N).fill(false),Array(N).fill(false),Array(N).fill(false)],fragId=Array(N).fill(-1);
  let current=-1,lagStart=-1;
  for(let i=0;i<=leadEnd;i++){present[2][i]=true;prim[2][i]=i<2&&time<4}
  fragments.forEach(([lo,hi],j)=>{if(time<j+1)return;let len=time>=5?hi-lo+1:Math.min(hi-lo+1,Math.floor(2+(time-j-1)*5.5));let start=hi-len+1;for(let i=start;i<=hi;i++){present[3][i]=true;fragId[i]=j;prim[3][i]=i>=hi-1&&time<[4,4.3,4.65,5][j]}current=j;lagStart=start});
  for(let i=0;i<N;i++){
   let o=smooth((f-i)/2.5),a=i*Math.PI/4.9,cy=Math.cos(a),sz=Math.sin(a),xx=x(i),u=lerp(.42*cy,1.68+.30*cy,o),l=lerp(-.42*cy,-1.68+.30*cy,o),z=lerp(.42*sz,.30*sz,o);
   strands[0].p[i].set(xx,u,z);strands[1].p[i].set(xx,l,-z);
   strands[2].p[i].set(xx,1.68-.30*cy,-.30*sz);strands[3].p[i].set(xx,-1.68-.30*cy,.30*sz);
   // Each daughter uses one parental strand, with the complementary rail opposite the parent around the daughter axis.
   for(let k=0;k<4;k++){let st=strands[k],c=k<2?old:prim[k][i]?rna:gold;st.b[i].visible=present[k][i];st.b[i].position.copy(st.p[i]);st.b[i].material=M(c);if(i>0){let join=present[k][i]&&present[k][i-1]&&(k!==3||fragId[i]===fragId[i-1]||time>=[4.18,4.48,5][fragId[i-1]]);if(join)rod(st.r[i-1],st.p[i-1],st.p[i],.105,c);else st.r[i-1].visible=false}}
   let a0=strands[0].p[i],a1=strands[1].p[i],a2=strands[2].p[i],a3=strands[3].p[i],c=colors[i%4];
   if(o<.38){rod(pair[i][0],a0,a1,.062,c);pair[i][1].visible=pair[i][2].visible=false}
   else{
    let end0=present[2][i]?a2:a0.clone().lerp(V(xx,1.68,0),.75),end1=present[3][i]?a3:a1.clone().lerp(V(xx,-1.68,0),.75);
    rod(pair[i][0],a0,end0,.065,c);rod(pair[i][1],a1,end1,.065,colors[(i+2)%4]);pair[i][2].visible=false;
   }
  }
  helicase.visible=time<5;helicase.position.set(x(clamp(f-1,0,N-1)),0,.12);
  eps.visible=time>=1.25&&time<5&&leadEnd>=0;eps.position.copy(strands[2].p[Math.max(0,leadEnd)]).add(V(.15,.65,.43));
  delta.visible=time>=2&&time<5&&lagStart>=0;delta.position.copy(strands[3].p[Math.max(0,lagStart)]).add(V(-.1,-.67,.49));delta.rotation.y=.22;
  primase.visible=time>=.8&&time<4&&current>=0;primase.position.copy(strands[3].p[current<0?0:fragments[current][1]]).add(V(.25,-.62,-.13));
  ligase.visible=time>=4&&time<5;ligase.position.copy(strands[3].p[6]).add(V(0,-.55,.35));activeLabels=[];
  mark("親鎖 3′",strands[0].p[0],"parent",0,-18);mark("親鎖 5′",strands[1].p[0],"parent",0,18);
  mark("5′",strands[0].p[N-1],"terminus",38,-22);mark("3′",strands[1].p[N-1],"terminus",38,22);
  if(leadEnd>=0){mark("新生鎖 5′",strands[2].p[0],"new",14,19);mark("3′",strands[2].p[leadEnd],"new",13,15);mark("リーディング鎖　5′ → 3′",V(-2.1,2.95,.1),"new")}
  if(current>=0){let [lo,hi]=fragments[current];mark("5′",strands[3].p[hi],time>=5?"new":"rna",19,-14);mark("3′",strands[3].p[time>=5?0:lagStart],"new",-10,-14);mark("ラギング鎖　3′ ← 5′",V(-1.8,-2.95,.1),"new")}
  if(helicase.visible)mark("ヘリカーゼ",helicase.position,"enzyme",10,-28);
  if(eps.visible)mark("Pol ε",eps.position,"enzyme",0,-24);
  if(delta.visible)mark("Pol δ",delta.position,"enzyme",0,26);
  if(primase.visible&&time<2)mark("プライマーゼ",primase.position,"rna",0,24);
  if(ligase.visible)mark("リガーゼ",ligase.position,"enzyme",0,22);
 };
 resize=()=>{let w=stage.clientWidth||840,h=stage.clientHeight||400,a=w/h,rad=mode==="fork"?3.55:mode==="site"?(model?.radiusSite||3.3)*1.27:(model?.radiusFull||4.6)*1.23;let half=mode==="fork"?Math.max(rad,6.9/a):(mode==="site"?Math.max(2.8,6.2/a):Math.max(5.3,rad/a));half/=zoom;camera.left=-half*a;camera.right=half*a;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
 function projectLabels(){
  let list=activeLabels;
  if(mode==="polymerase"&&model){let a=model.fullAnchor;list=[{text:"DNAポリメラーゼ δ",p:a.protein,type:"enzyme",ox:115,oy:-80},{text:"鋳型DNA",p:a.template,type:"parent",ox:-115,oy:-70},{text:"伸長鎖DNA",p:a.primer,type:"new",ox:-85,oy:58},{text:"dCTP",p:a.incoming,type:"rna",ox:125,oy:65}]}
  if(mode==="site"&&model){let a=model.siteAnchor;list=[{text:"鋳型G",p:a.template,type:"parent",ox:-12,oy:-72},{text:"dCTP",p:a.ligand,type:"rna",ox:-15,oy:-78},{text:"末端ddCMP",p:a.primer,type:"new",ox:-38,oy:72},{text:"Ca²⁺",p:a.metal,type:"enzyme",ox:60,oy:65},{text:"触媒残基",p:a.active,type:"enzyme",ox:52,oy:-76}]}
  const cont=$("labels");if(preview||!labelsOn||(!model&&mode!=="fork")){cont.hidden=true;return}cont.hidden=false;while(cont.children.length<list.length*2){cont.appendChild(document.createElement("span"));cont.appendChild(document.createElement("span"))}let w=stage.clientWidth,h=stage.clientHeight;list.forEach((l,i)=>{let q=l.p.clone().applyMatrix4(root.matrixWorld).project(camera),line=cont.children[2*i],el=cont.children[2*i+1];el.textContent=l.text;el.className="pin "+l.type;line.className="pin-line";let ax=(q.x+1)*w/2,ay=(1-q.y)*h/2,small=w<520?.6:1,edge=Math.min(w/3,Math.max(24,l.text.length*5+10)),px=Math.max(edge,Math.min(w-edge,ax+(l.ox||0)*small)),py=Math.max(15,Math.min(h-15,ay+(l.oy||0)));el.style.left=px+"px";el.style.top=py+"px";el.hidden=Math.abs(q.x)>1.12||Math.abs(q.y)>1.12;line.hidden=el.hidden||mode==="fork";line.style.left=ax+"px";line.style.top=ay+"px";line.style.width=Math.hypot(px-ax,py-ay)+"px";line.style.transform="rotate("+Math.atan2(py-ay,px-ax)+"rad)"});for(let i=list.length*2;i<cont.children.length;i++)cont.children[i].hidden=true;
 }
 draw=()=>{root.rotation.set(rotX,rotY,0);renderer.render(scene,camera);projectLabels()};
 let drag=null;canvas.addEventListener("pointerdown",e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)});canvas.addEventListener("pointermove",e=>{if(!drag)return;rotY+=(e.clientX-drag[0])*.006;rotX+=(e.clientY-drag[1])*.006;drag=[e.clientX,e.clientY];draw()});for(let ev of ["pointerup","pointercancel"])canvas.addEventListener(ev,()=>drag=null);canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.65,Math.min(3.5,zoom*Math.exp(-e.deltaY*.001)));resize();draw()},{passive:false});
 new ResizeObserver(()=>{resize();draw()}).observe(stage);
 let last=0;function frame(t){requestAnimationFrame(frame);if(playing&&mode==="fork"){let dt=last?Math.min(.05,(t-last)/1000):0;let next=time+dt*.42;if(next>=5){playing=false;next=5}setTime(next)}last=t}if(!preview)requestAnimationFrame(frame);
 updateFork();resize();draw();if(!preview)loadModel();
}
info(0);setTime(time);
try{init()}catch(e){console.error(e);$("fallback").hidden=false;$("loading").hidden=true}
})();
