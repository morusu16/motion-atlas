(()=>{"use strict";
const exon1="ATGGCT",intron="GTAAGTCCCTAG",exon2="TTTGGATAA",coding=exon1+intron+exon2,template=[...coding].map(x=>({A:"T",T:"A",G:"C",C:"G"}[x])).join(""),pre=coding.replace(/T/g,"U"),mature=(exon1+exon2).replace(/T/g,"U"),codons=mature.match(/.{3}/g),aa=["Met","Ala","Phe","Gly","STOP"],amino=["メチオニン","アラニン","フェニルアラニン","グリシン","終止"],anti=codons.map(x=>[...x].map(y=>({A:"U",U:"A",G:"C",C:"G"}[y])).join(""));
const pal={coding:0x407eb3,template:0x278a83,rna:0xd7a046,pol:0x738bc3,intron:0x9b6caf,exon:0x397e72,cap:0xe07d53,tail:0xd5b34d,large:0x88a6b8,small:0x6a998d,trnaE:0x9e79ba,trnaP:0x426fa8,trnaA:0x369d8b,mrna:0xf0b84f,peptide:0xd69459,release:0xc96e79};
const st=(name,en,text,keys,extra={})=>({name,en,text,keys,...extra});
const lessons={
transcription:{title:"転写",en:"Transcription",intro:"DNAの情報を、相補的なRNAの塩基配列として書き写す。真核生物では主に核内で起こる。",structure:"1Y1W",source:"酵母RNAポリメラーゼII・PDB 1Y1W",next:"processing",nextTitle:"RNAの成熟へ",legend:[["coding","非鋳型DNA（コード鎖）"],["template","鋳型DNA"],["rna","合成中のRNA"],["pol","RNAポリメラーゼII"]],steps:[
st("開始","Initiation","転写因子などがプロモーター付近に集まり、RNAポリメラーゼIIが転写開始点を認識する。DNAの情報を読み取る準備が始まる。",["プロモーターは転写開始の目印。","DNAを複製する酵素とは別の酵素。","RNA合成にプライマーは不要。"],{phase:"init"}),
st("転写バブル形成","Open complex","DNAの二重らせんが局所的にほどける。2本のうち鋳型鎖だけがRNA合成の鋳型になる。",["DNAは切断せず、一時的に塩基対がほどける。","鋳型DNAを3′→5′に読む。"],{phase:"open"}),
st("相補的にRNAを伸長","Elongation","RNAポリメラーゼIIが鋳型鎖に沿って移動する。ATP・UTP・GTP・CTPが相補的に選ばれ、RNAの3′末端に付加される。通過後のDNAは再び二重らせんに戻る。",["A↔U、T↔A、G↔C、C↔G。","RNAは5′→3′に伸びる。","RNAは非鋳型鎖とほぼ同じ配列（T→U）。"],{phase:"elongate"}),
st("転写の終結","Termination","真核生物のPol IIではRNAの3′末端形成に関連するシグナルを経て転写が終結する。ここでは複雑な過程を、RNAと酵素がDNAから離れる動きとして表す。",["翻訳の終止コドンとは別の仕組み。","転写されたRNAはDNAから離れる。"],{phase:"terminate"}),
st("RNA前駆体","Pre-mRNA","RNA前駆体（pre-mRNA）ができる。真核細胞ではRNAの成熟が必要で、実際には転写中から成熟反応の一部が進む。",["エキソンとイントロンを含む例。","次はスプライシングなどのRNA成熟。"],{phase:"pre"})
]},
processing:{title:"RNAの成熟",en:"RNA processing",intro:"真核生物では、前駆体RNAが成熟mRNAへ加工される。転写と成熟は時間的に重なることがある。",structure:null,source:"OpenStax Biology 2e · RNA Processing",next:"translation",nextTitle:"翻訳へ",legend:[["exon","エキソン"],["intron","イントロン"],["cap","5′キャップ"],["tail","ポリA鎖"]],steps:[
st("RNA前駆体","Pre-mRNA","転写直後のRNAには残される領域（エキソン）と、取り除かれる領域（イントロン）がある。模式配列には説明用に短いイントロンを配置した。",["すべての遺伝子にイントロンがあるわけではない。"],{phase:"pre"}),
st("5′キャップ","5′ capping","RNAの5′端に修飾グアノシンが付加される。RNAの保護、核外輸送、翻訳開始に関与する。",["5′端に付加。","通常は転写の早い段階で起こる。"],{phase:"cap"}),
st("3′末端の形成","3′ cleavage and polyadenylation","多くの真核生物mRNAでは3′側が切断され、その末端に多数のAが付加される。ここでは付加の様子を短く表示する。",["ポリA鎖はDNAの鋳型を直接写したものではない。","RNAの安定性などに関係する。"],{phase:"tail"}),
st("スプライシング","Splicing","スプライソソームがイントロンを切り出し、前後のエキソンを連結する。一般的な核内スプライシングではイントロンが投げ縄状（ラリアット）になる。",["イントロンを除去。","エキソン同士を連結する。","実際の配列・切断点はこの模式例より複雑。"],{phase:"splice"}),
st("成熟mRNA","Mature mRNA","成熟したmRNAは核外へ輸送され、細胞質のリボソームで翻訳される。表示するのは短縮したコード領域で、実際には非翻訳領域もある。",["コード領域：AUGから終止コドンまで。","5′キャップ・ポリA鎖は翻訳されるアミノ酸配列ではない。"],{phase:"mature"})
]},
translation:{title:"翻訳",en:"Translation",intro:"リボソームがmRNAを3塩基ずつ読み取り、アミノ酸を順番につないでポリペプチドを合成する。",structure:"4V6F",source:"細菌70Sリボソーム・PDB 4V6F",next:null,legend:[["mrna","mRNA"],["large","大サブユニット"],["small","小サブユニット"],["trnaE","E部位のtRNA"],["trnaP","P部位のtRNA"],["trnaA","A部位のtRNA"],["peptide","ポリペプチド"]],steps:[
st("開始：AUGを認識","Initiation","開始コドンAUGに開始tRNAが結合し、大小のサブユニットがそろう。真核細胞では最初のアミノ酸はメチオニン。開始tRNAはP部位に入る。",["mRNAの読み取り方向は5′→3′。","AUGは開始コドンとして働く。","開始tRNAはP部位。"],{phase:"start",index:0})
]}
};
for(let i=1;i<4;i++){
 lessons.translation.steps.push(
 st("A部位："+codons[i]+"を認識","Codon recognition",codons[i]+"に相補的なアンチコドンを持つtRNAがA部位に入る。"+amino[i]+"を運んできた。",["コドンはmRNAの3塩基。","アンチコドンはtRNA側。","tRNAにアミノ酸を結合する際はATPが使われる。"],{phase:"entry",index:i}),
 st("ペプチド結合："+aa[i],"Peptide bond formation","P部位の伸長中の鎖がA部位のアミノ酸へ転移する。大サブユニットのrRNAがペプチド結合形成の中心を担う。",["N末端からC末端へ鎖が伸長。","アミノ酸の順序はmRNAが指定。"],{phase:"bond",index:i}),
 st("リボソームが1コドン進む","Translocation","リボソームが3塩基分移動し、鎖を持つtRNAがA部位からP部位へ、空のtRNAがP部位からE部位へ移る。E部位からtRNAが離れる。",["A → P → E。","伸長因子とGTPが関与する。"],{phase:"shift",index:i})
 );
}
lessons.translation.steps.push(st("終止：UAA","Termination","終止コドンUAAがA部位に現れる。対応するアミノ酸を運ぶtRNAはなく、代わりに放出因子が働く。",["終止コドンはUAA・UAG・UGA。","終止コドンはアミノ酸を指定しない。"],{phase:"stop",index:4}),st("ポリペプチドを放出","Release","放出因子の働きでポリペプチドが切り離され、リボソームは再利用される。生成物はMet–Ala–Phe–Gly。実際のタンパク質では折りたたみや加工も起こる。",["ポリペプチドとmRNAは異なる分子。","合成された鎖が折りたたまれ、機能を持つ。"],{phase:"release",index:4}));
const questions=[
["transcription","転写でRNAポリメラーゼが読む鋳型DNAの向きは？",["5′→3′","3′→5′","両方向同時"],1,"鋳型DNAは3′→5′に読み、RNAを5′→3′に合成する。"],
["transcription","鋳型DNAの3′-TAC-5′に対応するRNAは？",["5′-ATG-3′","5′-AUG-3′","5′-UAC-3′"],1,"RNAではTの代わりにUを用いる。"],
["transcription","RNA合成を触媒する酵素は？",["DNAリガーゼ","DNAポリメラーゼ","RNAポリメラーゼ"],2,"DNAを鋳型としてRNAを合成する。"],
["processing","スプライシングで一般に除去されるのは？",["エキソン","イントロン","5′キャップ"],1,"イントロンを除き、エキソンを連結する。"],
["processing","成熟mRNAの3′末端に付加されることが多いものは？",["ポリA鎖","ポリU鎖","tRNA"],0,"多くの真核mRNAでは3′末端にポリA鎖が付加される。"],
["translation","開始コドンAUGと結合した開始tRNAが最初に入る部位は？",["A部位","P部位","E部位"],1,"開始tRNAは例外的にP部位へ入り、伸長tRNAはA部位へ入る。"],
["translation","mRNAの5′-GCU-3′に対応するアンチコドンは？",["3′-CGA-5′","3′-GCU-5′","3′-CGT-5′"],0,"逆平行にG–C、C–G、U–Aが塩基対を作る。"],
["translation","終止コドンがA部位に来たとき、通常結合するのは？",["アミノ酸を持つtRNA","DNAポリメラーゼ","放出因子"],2,"終止コドンはアミノ酸を指定せず、放出因子が働く。"],
["translation","5′-AUG GCU UUU GGA UAA-3′から作られるアミノ酸の個数は？",["5個","4個","15個"],1,"終止コドンUAAはアミノ酸を指定しないので4個。"]
];
window.ExpressionData={exon1,intron,exon2,coding,template,pre,mature,codons,aa,amino,anti,pal,lessons,questions};
})();
