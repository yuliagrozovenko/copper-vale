import {Geo,cos,sin,tau,vec,tone,blend,type P} from './geo'

// Sweep asymmetric cross-sections along the spine. Rings describe depth,
// centre height, width, distance to belly, distance to back and coat colour.
function spine(g:Geo,profile:number[][]){
 const n=g.compact?8:16
 const rings=profile.map(([z,y,w,b,h])=>Array.from({length:n},(_,i)=>{
   const a=tau*i/n
   return vec(w*cos(a),y-(sin(a)>0?b:h)*sin(a),z)
 }))
 g.shell(rings,profile.map(row=>row[5]))
}
// Move a contiguous section to its local pivot before 16-bit packing.
export function pivot(g:Geo,start:number,x:number,y:number,z:number){
 const points=g.pos
 for(let i=start;i<points.length;i+=3){points[i]-=x;points[i+1]-=y;points[i+2]-=z}
}
const ivory=0xefe1be,umber=0x493027,ink=0x16141c,amber=0xffac32
const pair=[-1,1]
export function wolf(g:Geo){
 const blue=0x45495a,silver=0x97918d,black=0x21232e
 for(const d of pair)for(const fore of pair){
   // A high elbow under the chest and a backwards hock on the hind leg.
   g.joint=4+(d>0?4:0)+(fore>0?2:0)
   const bend=fore===1?-.083:.138
   g.ball(0,-.076,0,.138,.25,.171,blue,10,7,0,black,false,true)
   g.rod([0,-.11,0],[0,-.35,bend],.139,.083,blue,9)
   const knee=g.pos.length
   g.joint++
   g.ball(0,-.35,bend,.087,.09,.089,blue,7,5)
   g.rod([0,-.35,bend],[0,-.571,bend*-.78],.087,.059,black,8)
   g.rod([0,-.563,bend*-.78],[0,-.739,.025],.068,.056,silver,8)
   g.ball(0,-.733,.047,.107,.079,.153,black,8,4)
   if(!g.compact)for(let toe=-1;toe<=1;toe++){
     g.ball(.054*toe,-.749,.151,.041,.046,.071,blue,6,4)
     g.rod([.054*toe,-.746,.186],[.059*toe,-.794,.237],.019,.001,ink,4)
   }
   pivot(g,knee,0,-.35,bend)
 }
 g.joint=3
 spine(g,[[-.95,-.446,.006,.007,.01,ivory],[-.71,-.468,.131,.126,.112,silver],
   [-.43,-.315,.166,.146,.148,blue],[-.18,-.116,.124,.119,.11,black],[0,0,.08,.08,.07,blue]])
 g.joint=1
 spine(g,[[-.21,.04,.066,.132,.148,black],[.012,.013,.299,.243,.277,blue],
   [.17,0,.274,.197,.235,silver],[.289,-.015,.181,.113,.139,blue],
   [.464,-.046,.138,.096,.092,ivory],[.553,-.06,.091,.066,.073,black]])
 g.ball(0,-.031,.54,.105,.069,.069,ink,10,5)
 const jaw=g.pos.length
 g.joint=2
 g.ball(0,-.167,.337,.13,.048,.193,ink)
 g.ball(0,-.209,.314,.124,.047,.201,silver)
 g.ball(0,-.155,.346,.092,.032,.164,0x904950,8,4)
 for(const d of pair)g.rod([d*.092,-.188,.387],[d*.081,-.093,.393],.026,.003,ivory,6)
 pivot(g,jaw,0,-.146,.146)
 g.joint=1
 for(const d of pair){
   const tip=vec(.252*d,.447,-.062)
   g.tri([.075*d,.169,.069],[.254*d,.085,.014],tip,black,blue,silver)
   g.tri([.075*d,.169,.069],tip,[.187*d,.168,-.171],blue)
   g.tri([.187*d,.168,-.171],tip,[.254*d,.085,.014],blue,silver,black)
   g.tri([.121*d,.18,.069],[.231*d,.139,.04],[.228*d,.368,-.024],0x835b5b,ink,silver)
   g.ball(.154*d,.051,.247,.086,.055,.052,ink,8,5)
   g.mode=4;g.rod([d*.122,.043,.298],[d*.203,.082,.271],.022,.013,amber);g.mode=0
   g.rod([d*.093,.091,.279],[d*.234,.153,.175],.038,.057,black,8)
   g.rod([d*.099,-.117,.414],[d*.091,-.229,.438],.028,.002,ivory)
   if(!g.compact){
     g.ball(.048*d,-.04,.593,.021,.015,.011,0x08070b)
     g.ball(.151*d,.057,.301,.012,.022,.01,ink,6,4)
     for(let i=0;i<4;i++)g.rod([.092*d,-.077,.371+i*.033],[d*(.285+.037*i),-.149+i*.025,.478+i*.019],.003,.001,silver,3,false)
   }
   for(let i=0;i<(g.compact?3:8);i++){
     const v=i*.021+.01*sin(i*8.1)
     g.tri([d*.09,.02-v,.324],[d*.242,.157-v,.187],[d*(.344+v*.49),-.087-v*1.6,-.072],i%2?silver:ivory,blue,black)
   }
 }
 g.joint=0
 spine(g,[[-.762,.927,.018,.062,.047,black],[-.593,.904,.278,.303,.289,blue],
   [-.329,.902,.241,.237,.27,black],[.037,.869,.28,.339,.349,blue],
   [.417,.937,.349,.49,.468,black],[.632,1.034,.292,.467,.36,silver],[.805,1.164,.18,.234,.169,ivory]])
 for(const d of pair)for(let i=0;i<(g.compact?8:25);i++){
   const k=i/(g.compact?8:25),z=.733-1.19*k,y=1.358-.22*k+.034*cos(i*9.5)
   g.tri([0,y,z],[d*(.29-.082*k),y-.216,z+.067],[d*(.36-.146*k),y+.037-.205*k+.042*sin(7*i),z-.247-.064*cos(i)],
     black,i%3?blue:silver,i%5?black:silver)
 }
}

// Each scale fan is built into a single wing. A narrow bright vein sits
// just forward of the folded membrane to keep the back face darker.
export function firewing(g:Geo){
 for(const d of pair){
   g.joint=d<0?1:2
   const n=g.compact?10:21
   const at=(i:number,u:number,lift=0)=>{
     const k=i/n,r=.39+.66*k+.195*sin(k*tau*1.37)**2
     const a=-1.24+k*2.15
     return vec(d*(.022+r*u*cos(a)),r*u*sin(a),-.21*u*u+.058*sin(k*7.3)*u+lift)
   }
   for(let i=0;i<n;i++){
     const end=i%2?.94:1,c=blend(0xab2331,0xf26a1c,i/n)
     g.tri(at(0,0),at(i,.61),at(i+1,.61),ink,c,c)
     g.quad(at(i,.61),at(i+1,.61),at(i+1,i%2?1:.94),at(i,end),c,0x420f29)
     g.mode=4
     g.tri(at(i,.61,.009),at(i+.68,.72,.012),at(i+.29,end,.01),0xff6217,amber,0xff3f16)
     g.mode=0
     if(i%2===0)g.rod(at(0,0),at(i,end),.027,.007,umber,5,false)
   }
   const [x,y,z]=at(n*.78,.68,.027)
   g.ball(x,y,z,.135,.153,.029,ink,10,5)
   g.mode=4;g.ball(x,y,z+.024,.081,.099,.022,amber,9,5);g.mode=0
   g.ball(x,y,z+.039,.048,.062,.018,0x632130,8,4)
   g.joint=3
 }
 for(let i=0;i<6;i++)g.ball(0,-.068-i*.104,-.055-i*.059,.17-i*.019,.144,.158-i*.014,0x3f1727,10,6,0,i%2?0xa73a24:amber,false,true)
 g.joint=0
 g.ball(0,.116,0,.213,.269,.211,0x58212a,11,7,0,0xc45c28,false,true)
 for(const d of pair){
   g.ball(.128*d,.217,.138,.124,.145,.116,ink,10,6)
   g.mode=4;g.ball(.139*d,.24,.192,.086,.083,.086,amber,9,5);g.mode=0
   g.rod([d*.094,.274,0],[d*.211,.592,.097],.027,.018,umber)
   g.rod([d*.211,.592,.097],[d*.416,.689,.162],.031,.004,amber)
   for(let i=0;i<3;i++)g.rod([0,.086-i*.113,.058],[d*(.294-.065*i),-.134-i*.126,.247],.04,.008,umber)
 }
}
export function groveSpirit(g:Geo){
 for(const d of pair){
   g.joint=d<0?1:2
   const n=g.compact?4:9
   for(let i=0;i<n;i++){
     const k=i/n,v=vec(d*(.235+.299*k),-.421+.56*k,-.192-.12*k)
     const mid=vec(d*.204,.061*k,.068)
     g.tri([0,-.08,.011],mid,v,0x162f33,0x318476,0xcebb61)
     g.tri([0,.19,-.101],mid,v,0x142a37,0x58ab75,0x91bc74)
     g.rod(mid,v,.014,.001,0xb7b764,4,false)
   }
   g.joint=0
 }
 g.ball(0,.583,0,.293,.386,.261,0x173432,12,8,0,0x5d8055,false,true)
 const head=g.pos.length
 g.joint=3
 g.ball(0,.916,.025,.329,.279,.264,0x2d3930,12,8,0,0x898151,false,true)
 for(const d of pair){
   g.rod([d*.122,.97,0],[d*.294,1.321,-.084],.079,.044,umber)
   g.rod([d*.294,1.321,-.084],[d*.385,1.565,.007],.044,.004,0xcc9655)
   for(let j=0;j<3;j++){
     g.rod([d*(.188+j*.054),1.061+j*.114,-.042],[d*(.465+j*.043),1.206+j*.154,.017],.039,.003,0xa46e3b)
     g.tri([d*.327,1.188+j*.106,0],[d*.613,1.415+.084*j,-.076],[d*.421,1.289+.094*j,.045],0x155236,0xc8be45,0x69944d)
   }
   g.ball(.132*d,.904,.184,.174,.198,.107,0x613b21,11,7,0,ivory,false,true)
   g.ball(.135*d,.903,.256,.129,.125,.061,ink,10,6)
   g.mode=4;g.ball(.135*d,.904,.302,.073,.078,.034,amber,10,6);g.mode=0
   g.ball(.135*d,.901,.329,.039,.061,.021,ink)
   if(!g.compact)g.ball(.113*d,.931,.349,.016,.018,.009,ivory,6,4)
   g.rod([d*.039,.976,.312],[d*.342,1.128,.128],.052,.011,0x745029)
   for(let j=0;j<(g.compact?3:7);j++){
     const u=j*.034
     g.tri([d*u,.744-u,.223],[d*(u+.092),.715,.236],[d*u,.292+.745*u,.268],0x53704b,0xad9843,0x133436)
   }
 }
 g.joint=3
 g.rod([0,.901,.28],[0,.721,.346],.065,.003,0xe6b457,6)
 pivot(g,head,0,.846,0)
 g.joint=0
 g.mode=4;g.tube(0,.153,0,0,.085,.186,0x7dffd2,5);g.mode=0
}
export function watchman(g:Geo,boss:boolean,d:number,trim:number){
 g.mode=12
 for(let j=0;j<3;j++){
   const y=.32-.117*j
   g.rod([0,y,0],[.176*d,y-.21,0],.269,.302,trim,9)
   g.band(d*.151,y-.211,0,.286,.274,.029,boss?ivory:0x303856)
 }
 g.joint=d<0?3:4
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.117
   g.rod([x,-.406,.185],[x,-.61,.156],.072,.061,trim,6)
   g.rod([x,-.61,.156],[x,-.663,.018],.062,.047,0x29334d,6)
 }
 g.mode=0
}
export function gorget(g:Geo,boss:boolean,trim:number){
 g.mode=12
 for(const d of pair){
   for(let j=0;j<4;j++){
     const y=1.365-j*.131,z=.484-j*.035
     g.quad([0,y,z+.105],[d*.469,y+.113,z-.196],[d*.418,y+.023,z-.152],[0,y-.103,z+.076],trim,0x303650)
   }
   g.rod([d*.059,1.76,.356],[d*.316,1.836,.239],.078,.113,trim,7)
   g.rod([d*.271,1.701,.24],[d*.156,1.426,.33],.103,.061,trim,6)
   for(let j=0;j<3;j++)g.rod([d*(.02+j*.042),1.589,.376],[d*(.02+j*.034),1.424,.347],.014,.011,trim,5)
   if(boss)for(let j=0;j<4;j++)g.rod([d*.323,1.55+j*.096,-.094],[d*(.634+j*.077),1.416+j*.187,-.286],.107,.011,trim,6)
 }
 g.mode=0
}
