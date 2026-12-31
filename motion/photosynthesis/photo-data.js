(()=>{"use strict";const steps=[
{name:"葉緑体の構造",en:"Chloroplast · compartments",text:"葉緑体は外膜・内膜に包まれ、内側のストロマにチラコイド膜系がある。チラコイドの重なった部分がグラナ、グラナをつなぐ部分がストロマラメラ。光化学反応はチラコイド膜、カルビン回路はストロマで行われる。",keys:["チラコイド内腔（ルーメン）はストロマと隔てられる。","クロロフィルはチラコイド膜の色素タンパク質複合体に含まれる。","葉緑体には独自のDNAとリボソームもある。"],region:"葉緑体・断面",p:[0,0,0],size:3.6},
{name:"光の吸収｜アンテナ色素",en:"Light harvesting · antenna complex",text:"クロロフィルa、bなどのアンテナ色素が光を吸収し、励起エネルギーを反応中心へ伝える。反応中心のクロロフィルaから電子が一次電子受容体へ移ると光化学反応が始まる。",keys:["アンテナ色素から反応中心へ渡るのは主に励起エネルギー。","クロロフィルは青紫・赤の光をよく吸収する。","吸収スペクトルと光合成の作用スペクトルは区別する。"],region:"チラコイド膜",p:[0,0,0],size:2.9},
{name:"光化学系II｜水の酸化",en:"Photosystem II (PSII · P680)",text:"光で励起された反応中心P680から高エネルギーの電子が受容体に移る。失った電子は酸素発生複合体による水の酸化で補われる。水から酸素とH⁺が生じ、H⁺はチラコイド内腔側に放出される。",keys:["2H₂O → O₂ + 4H⁺ + 4e⁻。","発生する酸素はCO₂ではなく水に由来。","光化学系IIが直線的電子伝達の出発点。"],region:"チラコイド膜・内腔側",p:[-4.25,-.15,.5],size:2.8},
{name:"電子伝達｜H⁺の蓄積",en:"Electron transport · PQ, cytochrome b₆f, PC",text:"PSIIから電子を受け取ったプラストキノン（PQ）が膜内を移動し、シトクロムb₆f複合体へ電子を渡す。電子は内腔側のプラストシアニン（PC）からPSIへ移る。この過程は内腔へのH⁺蓄積に寄与する。",keys:["PQは脂溶性の電子・H⁺運搬体。","b₆fはQサイクルを通じてH⁺勾配の形成に寄与。","PCはルーメン側の電子運搬体。"],region:"チラコイド膜",p:[-1.5,-.15,.5],size:3},
{name:"光化学系I｜NADPH生成",en:"Photosystem I (PSI · P700)",text:"PCから届いた電子を光化学系Iが受け取り、光で再び励起する。電子はストロマ側のフェレドキシン（Fd）を経由し、FNR（NADP⁺還元酵素）によってNADP⁺を還元する。",keys:["NADP⁺ + 2e⁻ + H⁺ → NADPH。","NADPHはカルビン回路に還元力を供給。","PSIとPSIIの両方で光による励起が起こる。"],region:"チラコイド膜・ストロマ側",p:[1.5,.2,.5],size:3},
{name:"ATP合成｜光リン酸化",en:"Photophosphorylation · ATP synthase",text:"チラコイド内腔にH⁺が蓄積すると電気化学的勾配が生まれる。H⁺がATP合成酵素を通りストロマへ戻ると回転子が回転し、ADPと無機リン酸からATPが合成される。",keys:["H⁺の移動方向は内腔 → ストロマ。","触媒部分CF₁はストロマ側に向く。","ATP・NADPHはカルビン回路で利用される。"],region:"チラコイド膜・ストロマ側",p:[0,.4,.1],size:3.3},
{name:"循環的電子伝達",en:"Cyclic electron flow around PSI",text:"PSIからフェレドキシンに渡った電子の一部は、NADP⁺の還元へ向かわずPQなどを経てb₆f、PCを通りPSIへ戻る。H⁺勾配の形成に寄与し、追加のATPを供給できる。",keys:["PSIを中心とする循環ルート。","この電子経路自体ではNADPHとO₂を正味生成しない。","直線的電子伝達との組み合わせでATPとNADPHの需要に対応。"],region:"チラコイド膜",p:[.2,0,.4],size:3.7},
{name:"カルビン回路①｜CO₂固定",en:"Calvin–Benson cycle · carbon fixation",text:"ストロマでRuBisCOがCO₂を5炭素のRuBP（リブロース1,5-ビスリン酸）と結合させ、不安定な6炭素中間体を経て2分子の3-PGA（3-ホスホグリセリン酸）を生じる。図ではCO₂を3分子固定する。",keys:["3CO₂（3C）＋3RuBP（15C）→6 3-PGA（18C）。","RuBisCOは炭素固定の触媒。","光を直接使わないが光化学反応の産物が必要。"],region:"ストロマ",p:[0,0,0],size:3.6},
{name:"カルビン回路②｜還元",en:"Calvin–Benson cycle · reduction",text:"3-PGAはATPとNADPHを使って還元され、G3P（グリセルアルデヒド3-リン酸）になる。CO₂を3分子固定した場合は6分子の3-PGAから6分子のG3Pを形成する。",keys:["ATP×6、NADPH×6を消費。","ADP・NADP⁺・無機リン酸などは再利用される。","G3Pは糖などの有機物の合成に利用される。"],region:"ストロマ",p:[0,0,0],size:3.6},
{name:"カルビン回路③｜RuBPの再生",en:"Calvin–Benson cycle · regeneration",text:"6分子のG3Pのうち1分子分（3C）が回路から正味取り出され、残りの5分子（15C）はATPを3分子使って3分子のRuBP（15C）を再生する。再生したRuBPで次のCO₂固定を行う。",keys:["6G3P（18C）＝正味1G3P（3C）＋再生用5G3P（15C）。","再生にはATP×3が必要。","3CO₂の固定全体でATP×9、NADPH×6を消費。"],region:"ストロマ",p:[0,0,0],size:3.8},
{name:"収支｜光合成と呼吸",en:"Photosynthesis · overall balance",text:"光のエネルギーをATP・NADPHに取り込み、CO₂から有機物を合成する。正味G3Pを2分子作るにはCO₂を6分子固定し、ATPを18分子、NADPHを12分子消費する。植物も呼吸を行うので、見かけの光合成速度は呼吸の影響を受ける。",keys:["酸素は光化学系IIで水から生じる。","カルビン回路で直接得られる糖リン酸はG3P。","見かけの光合成＝真の光合成−呼吸（高校生物の単純化）。"],region:"葉緑体・葉全体",p:[0,0,0],size:4}
];
const loc=[
{name:"光化学系II（PSII）",p:[-4.28,.05,.7],why:"光エネルギーを利用して水由来電子を電子伝達系に渡す。"},
{name:"酸素発生複合体",p:[-4.3,-.78,.7],why:"内腔側で水を酸化しO₂・H⁺・電子を生じる。"},
{name:"プラストキノン（PQ）",p:[-2.96,.06,.7],why:"膜内を移動し電子とH⁺を運ぶ。"},
{name:"シトクロムb₆f",p:[-1.7,.02,.7],why:"PQ由来の電子をPCへ伝え、H⁺勾配を形成する。"},
{name:"プラストシアニン（PC）",p:[-.2,-.68,.7],why:"内腔側でb₆fからPSIへ電子を運ぶ。"},
{name:"光化学系I（PSI）",p:[1.05,.1,.7],why:"光で電子を再励起しFdへ渡す。"},
{name:"フェレドキシン（Fd）",p:[2.05,.81,.7],why:"ストロマ側で電子を受け取りFNRなどへ伝える。"},
{name:"FNR",p:[3.0,.95,.7],why:"NADP⁺を還元してNADPHを生じる酵素。"},
{name:"ATP合成酵素",p:[4.56,1.02,.7],why:"内腔からストロマへのH⁺の移動をATP合成に利用する。"}
];
const leafTypes={sun:{label:"陽葉モデル",amax:19,alpha:.047,rd:1.5},shade:{label:"陰葉モデル",amax:9.8,alpha:.056,rd:.65}};
const baseline={light:450,co2:400,temp:25,type:"sun"};
function vars(c){let p=leafTypes[c.type]||leafTypes.sun,q=Math.max(0,c.co2),cf=q/(q+280)/(400/680),tf=Math.exp(-.5*((c.temp-25)/12)**2),cap=p.amax*cf*tf,alpha=p.alpha,rd=p.rd*Math.pow(1.65,(c.temp-25)/10);return{cap,alpha,rd}}
function rate(c){const{cap,alpha,rd}=vars(c);let gross=cap>1e-8?cap*(-Math.expm1(-alpha*Math.max(0,c.light)/cap)):0;return{gross,rd,net:gross-rd,cap,alpha}}
function compensation(c){const{cap,alpha,rd}=vars(c);return cap>rd?-cap*Math.log1p(-rd/cap)/alpha:Infinity}
function saturation(c){const{cap,alpha}=vars(c);return cap>0?-Math.log(.05)*cap/alpha:Infinity}
const questions=[
{title:"反応の場所",text:"光化学反応とカルビン回路の場所の組み合わせで正しいものは？",choices:["光化学反応：ストロマ／カルビン回路：内腔","光化学反応：チラコイド膜／カルビン回路：ストロマ","両方とも葉緑体外膜","両方とも細胞質基質"],answer:1,why:"光化学反応の複合体はチラコイド膜、カルビン回路の酵素はストロマにある。"},
{title:"酸素の由来",text:"H₂¹⁸Oを含む水を与え、CO₂には通常の酸素同位体を含ませた。光合成で発生するO₂に¹⁸Oが見つかった。この実験が示すことは？",choices:["酸素は水に由来","酸素はCO₂の炭素に由来","酸素はATPのリン酸基に由来","酸素はRuBPにしか由来しない"],answer:0,why:"PSIIの酸素発生複合体で水が酸化されて酸素が生じる。"},
{title:"H⁺の移動",text:"葉緑体のATP合成酵素におけるH⁺の移動方向は？",choices:["ストロマ→細胞質","ストロマ→内腔","内腔→ストロマ","内膜→外膜の間"],answer:2,why:"内腔に蓄積したH⁺が勾配に従ってストロマへ戻る。"},
{title:"循環的電子伝達",text:"PSIを中心とする循環的電子伝達の正味の産物として適切なのは？",choices:["ATPのみ（NADPH・O₂は正味生成しない）","NADPHのみ","O₂のみ","CO₂"],answer:0,why:"循環する電子がH⁺勾配形成に寄与し、追加のATP供給が可能。"},
{title:"炭素数",text:"3分子のRuBP（5C）に3CO₂を結合させた場合、生じる3-PGA（3C）の数は？",choices:["3","5","6","9"],answer:2,why:"15C＋3C＝18C。18÷3＝6分子。"},
{title:"ATP・NADPH収支",text:"CO₂を3分子固定し、G3Pを正味1分子得るためのATPとNADPH消費は？",choices:["ATP6、NADPH6","ATP9、NADPH6","ATP6、NADPH9","ATP3、NADPH3"],answer:1,why:"還元で6ATP・6NADPH、RuBP再生で3ATPを使う。"},
{title:"光補償点",text:"ある葉の真の光合成速度が3、呼吸速度も3だった。この光の強さで正しいのは？",choices:["見かけの光合成は6","呼吸が完全停止","光合成が完全停止","見かけの光合成は0"],answer:3,why:"光補償点ではCO₂の取り込みと放出が釣り合い、正味のCO₂交換が0。"},
{title:"実験：律速要因",text:"強光条件でさらに光を強くしてもCO₂吸収速度がほとんど増えず、CO₂濃度を高めると増えた。この条件の解釈は？",choices:["光だけが唯一の律速要因","CO₂供給が光合成を制限していた可能性","CO₂吸収は光合成と無関係","呼吸が常に0"],answer:1,why:"光が十分なときはCO₂供給や炭素固定能力など別の要因が制限になりうる。"}
];window.PhotoData={steps,loc,leafTypes,baseline,vars,rate,compensation,saturation,questions};})();