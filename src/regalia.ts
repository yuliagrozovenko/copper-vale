import {antlerHelm,wolfShoulder} from './north'
import {fanHelm,fanShoulder} from './plume'
import {forgeHelm,forgeShoulder} from './titan'
import {lotusHelm,scales} from './seirin'
import {antlers,leafMantle} from './erdan'
import {skyMantle,wingCrown} from './zephyr'
import {navigatorPlate,navigatorCrown} from './airship'
import {plumeCrown,plumePlate} from './aria'
import {groveCrown,grovePlate} from './stag'
import {reliquary,wingPlate as abbeyPlate} from './seraph'
import {kabuto,lamellar} from './hoshiko'
import {coronet,ravenShoulder} from './malric'
import {falconArmor,falconCrown} from './astragar'
import {reefArmor,reefCrown} from './nereus'
import {sunArmor,sunCrown} from './raen'
import {laurels,mantle as mistMantle} from './thorn'
import {tiara,wingPlate} from './aurex'
import {circlet,thorn} from './thorns'
import {epaulette,tricorn} from './privateers'
import {diadem,plume} from './lunar'
import {emberCrown,phoenixArmor} from './ember'
import {sculpt,plate,spaulder} from './atelier'
import {crest} from './lions'
import {Geo,abs,cos,sin,blend,tone,vec,type P} from './geo'

const brass=0xc28d49,light=0xffdb94,night=0x14182b,leather=0x41232b
export function palette(shade:number,cape:number,armor:number){
 if(armor===206)return shade%2?
  {cape:blend(0x335978,cape,.07),cloth:0x211831,base:0x477495,gold:0xdb9353,trim:0xfff1de,jewel:0x6effff,hair:0xe9dec3,tier:34}:
  {cape:blend(0xad2921,cape,.06),cloth:0x10182c,base:0x25445e,gold:0xd9a467,trim:0xffe6a3,jewel:0xff844a,hair:0x302339,tier:34}
 if(armor===200)return shade%2?
  {cape:blend(0x671940,cape,.07),cloth:0x311831,base:0x993e45,gold:0xe9a852,trim:0xffebad,jewel:0xff8fae,hair:0x432241,tier:33}:
  {cape:blend(0x12374c,cape,.06),cloth:0x111931,base:0x275779,gold:0xd9a467,trim:0xfff4db,jewel:0x71ffde,hair:0xe3c284,tier:33}
 if(armor===194)return shade%2?
  {cape:blend(0x392670,cape,.07),cloth:0x151d3e,base:0x5684a7,gold:0xe9a852,trim:0xffebad,jewel:0x9bdcff,hair:0x45323f,tier:32}:
  {cape:blend(0x144933,cape,.06),cloth:0x092e32,base:0x167764,gold:0xdb9353,trim:0xffedb8,jewel:0x52ffbf,hair:0xe9d2ad,tier:32}
 if(armor===188)return shade%2?
  {cape:blend(0x235467,cape,.07),cloth:0x142452,base:0x6997b2,gold:0xe9a852,trim:0xffebad,jewel:0x8cffff,hair:0xebe6d7,tier:31}:
  {cape:blend(0x522334,cape,.06),cloth:0x272235,base:0x3c465b,gold:0xcd783a,trim:0xffda73,jewel:0xffaa4a,hair:0x522d28,tier:31}
 if(armor===182)return shade%2?
  {cape:blend(0xaf3767,cape,.07),cloth:0x681b46,base:0xb76c92,gold:0xe4af66,trim:0xffe6d9,jewel:0xffadcd,hair:0xe1b4df,tier:30}:
  {cape:blend(0x26193f,cape,.06),cloth:0x291734,base:0x343057,gold:0xcd783a,trim:0xffc78b,jewel:0xff575d,hair:0x120e2d,tier:30}
 if(armor===176)return shade%2?
  {cape:blend(0x13403f,cape,.097),cloth:0x102e34,base:0x416578,gold:0xcb9751,trim:0xf8e8ce,jewel:0x70fff8,hair:0xecddc5,tier:29}:
  {cape:blend(0x6a1534,cape,.07),cloth:0x251733,base:0x273650,gold:0xc49143,trim:0xffe6b6,jewel:0xf8a23a,hair:0x191521,tier:29}
 if(armor===170)return shade%2?
  {cape:blend(0x163754,cape,.107),cloth:0x151b38,base:0x455b7c,gold:0xd9a05f,trim:0xffefdb,jewel:0x8be4ff,hair:0xe9c9ad,tier:28}:
  {cape:blend(0x881922,cape,.11),cloth:0x241624,base:0x292639,gold:0xb5662d,trim:0xffce73,jewel:0xff8c32,hair:0x29121a,tier:28}
 if(armor===164)return shade%2?
  {cape:blend(0x753161,cape,.12),cloth:0x151b38,base:0x879ac1,gold:0xe9a75b,trim:0xffe7ca,jewel:0xff9bea,hair:0xd9cce9,tier:27}:
  {cape:blend(0x0e435a,cape,.14),cloth:0x081c2e,base:0x14445e,gold:0xd7a24f,trim:0xb3fbff,jewel:0x68ffeb,hair:0x39314b,tier:27}
 if(armor===158)return shade%2?
  {cape:blend(0x235b86,cape,.09),cloth:0x151f3e,base:0x899fbc,gold:0xeeb15a,trim:0xfff8d7,jewel:0x62eeff,hair:0x37233a,tier:26}:
  {cape:blend(0x861730,cape,.16),cloth:0x2a1923,base:0x664039,gold:0xf9aa44,trim:0xffdda1,jewel:0xff6845,hair:0x361b19,tier:26}
 if(armor===152)return shade%2?
  {cape:blend(0x125862,cape,.063),cloth:0x183449,base:0x83aeb2,gold:0xe7be67,trim:0xfffae7,jewel:0x98faff,hair:0xecc78b,tier:25}:
  {cape:blend(0x095347,cape,.077),cloth:0x122931,base:0x15564d,gold:0xe3aa55,trim:0xffe6bc,jewel:0x62ffb9,hair:0x45231a,tier:25}
 if(armor===146)return shade%2?
  {cape:blend(0x67185b,cape,.063),cloth:0x39113c,base:0xa4929e,gold:0xffcb76,trim:0xffede6,jewel:0xff6ab4,hair:0xe9b58e,tier:24}:
  {cape:blend(0x9c202a,cape,.077),cloth:0x2d0b26,base:0x472441,gold:0xf9a94c,trim:0xffe6bc,jewel:0xff8437,hair:0x391634,tier:24}
 if(armor===140)return shade%2?
  {cape:blend(0x20669a,cape,.093),cloth:0x151f32,base:0x466787,gold:0xeac88f,trim:0xccebff,jewel:0x62fffc,hair:0xeace9e,tier:23}:
  {cape:blend(0x8e2224,cape,.077),cloth:0x171d24,base:0x2a4357,gold:0xffae46,trim:0xffe6bc,jewel:0xff8039,hair:0x66371c,tier:23}
 if(armor===134)return shade%2?
  {cape:blend(0x632777,cape,.094),cloth:0x32294e,base:0x86578d,gold:0xe9b264,trim:0xfff0cc,jewel:0xff8adf,hair:0xe9e5e9,tier:22}:
  {cape:blend(0x09636f,cape,.09),cloth:0x192442,base:0x215274,gold:0xf2bc68,trim:0xfff4d0,jewel:0x5effee,hair:0x27193b,tier:22}
 if(armor===128)return shade%2?
  {cape:blend(0x10377b,cape,.17),cloth:0x151633,base:0x617699,gold:0xefcd85,trim:0xfdf6da,jewel:0x34e6ff,hair:0xe9e5e9,tier:21}:
  {cape:blend(0x7d0916,cape,.09),cloth:0x2a1325,base:0x382f40,gold:0xffae38,trim:0xffe6af,jewel:0xff5e21,hair:0x30212a,tier:21}
 if(armor===122&&shade%2)return {sun:true,cape:blend(0x441837,cape,.42),cloth:0x321427,base:0xb02a23,gold:0xffc04c,trim:0xffefd8,jewel:0xffb536,hair:0x231527,tier:20}
 if(armor===122)return {sun:false,cape:blend(0x12528a,cape,.49),cloth:0x15122e,base:0x1762a1,gold:0xffb835,trim:0xffefd8,jewel:0x91ffff,hair:0x211336,tier:20}
 if(armor===116)return {cape:blend(0x0d523c,cape,.062),cloth:0x17342b,base:0x278067,gold:0xe79535,trim:0xffe6a9,jewel:0x8dff8d,hair:0xa05d27,tier:19}
 if(armor===110)return {cape:blend(0x086099,cape,.056),cloth:0x102f59,base:0x4275a0,gold:0xe9a551,trim:0xfff6d5,jewel:0x57f9ff,hair:0xe9dcbe,tier:18}
 if(armor===104)return {cape:blend(0xab0930,cape,.093),cloth:0x230f21,base:0x42304e,gold:0xe69747,trim:0xffe6c9,jewel:0xff2241,hair:0xe2c7af,tier:17}
 if(armor===98)return {cape:blend(0x0e5362,cape,.18),cloth:0x101b32,base:0x1b4152,gold:0xe69739,trim:0xffe6af,jewel:0x54fcd2,hair:0x4c2624,tier:16}
 if(armor===92)return {cape:0x284898,cloth:0x162343,base:0xabc8df,gold:0xe5ac54,trim:0xffebc7,jewel:0x78feff,hair:0xe6dcee,tier:15}
 if(armor===86)return {cape:0xa51c16,cloth:0x240d1c,base:0x25394a,gold:0xe79839,trim:0xffe6a2,jewel:0x65efda,hair:0x271323,tier:14}
 if(armor===-1)return {cape:0x143769,cloth:0x0d1523,base:0x425369,gold:0xc38a39,trim:0xf1d893,jewel:0xbf231b,hair:[0xc3b798,0x692132,0xe0b476,0x37314c,0x593321,0xab5534][shade],tier:13}
 if(armor===80)return {cape:blend(0x5810a4,cape,.113),cloth:0x110e2a,base:0x41528d,gold:0xefac52,trim:0xffefcf,jewel:0x55fff3,hair:0xe6dbfa,tier:12}
 if(armor===74)return {cape:blend(0x9e001e,cape,.083),cloth:0x171529,base:0x899bae,gold:0xd99637,trim:0xffe6a2,jewel:0xed280e,hair:0x39172b,tier:11}
 if(armor===66)return {cape:blend(0xab0a14,cape,.16),cloth:0x151227,base:0x284458,gold:0xe69725,trim:0xffe5b3,jewel:0x73faff,hair:0x3f1c12,tier:10}
 if(armor===60)return {cape:blend(0x42178e,cape,.19),cloth:0x09182e,base:0x128191,gold:0xe9a456,trim:0xfff0da,jewel:0x6fffed,hair:0xe5defa,tier:9}
 if(armor===54)return {cape:blend(0xab0c33,cape,.13),cloth:0x101932,base:0x254285,gold:0xe79831,trim:0xfff2d5,jewel:0x58faff,hair:0xf1eddf,tier:8}
 if(armor===48)return {cape:blend(0x066354,cape,.17),cloth:0x10213a,base:0x138370,gold:0xe6972f,trim:0xffe6ae,jewel:0x44ffcd,hair:0xe5edff,tier:7}
 if(armor===42)return {cape:blend(0x9b1125,cape,.24),cloth:0x191329,base:0x243050,gold:0xe79535,trim:0xffe6a8,jewel:0xff3d27,hair:0x242139,tier:6}
 if(armor===36)return {cape:blend(0xbe3724,cape,.23),cloth:0x142539,base:0x137076,gold:0xe49132,trim:0xffe6a3,jewel:0x5cffff,hair:0x291937,tier:5}
 if(armor===30)return {cape:blend(0x53207c,cape,.32),cloth:0x201534,base:0x705ca5,gold:0xefad72,trim:0xffefd7,jewel:0xffadfb,hair:0xe6e1ff,tier:4}
 if(armor===24)return {cape,cloth:0x102039,base:0x185762,gold:0xe79852,trim:0xffe6a3,jewel:0x69fcff,hair:0xf9e3ce,tier:3}
 const base=[0x768393,0x849fbb,0x4c446a][armor-7]
 return {cape:blend(cape,night,.35),cloth:blend(cape,night,.65),base,gold:armor===8?0xd4dce6:brass,trim:armor===8?0xc2ecff:light,
   jewel:[0x60ffe8,0xff6587,0x62c5ff,0xd18aff,0x97ffbb,0xffa631][shade],
   hair:[0xc8bfa9,0x692132,0xe0b476,0x37314c,0x593321,0xab5534][shade],tier:armor-7}
}
type Colors=ReturnType<typeof palette>
function inlay(g:Geo,center:P,w:number,h:number,c:number){
 const [x,y,z]=center
 const points:P[]=[[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z]]
 const mode=g.mode
 for(let i=0;i<4;i++){
   const a=points[i],b=points[(i+1)%4]
   g.mode=12;g.rod(a,b,w*.17,w*.17,light,4)
   g.mode=4;g.tri(a,b,[x,y,z+.42*w],tone(c,i>1?.42:.74),c,0xeaffff)
 }
 g.mode=mode
}
// Swept profiles preserve the cheekbone, jaw and brow silhouettes in profile.
export function portrait(g:Geo,p:Colors,look:number){
 if(look===9){
   // Full visor, embossed jaws and a mane swept down the neck.
   g.mode=12
   g.ball(0,.144,-.027,.158,.181,.172,0x253049,16,9,0,0xacc4d3)
   for(const d of [-1,1]){
     const a=(u:number,y:number,z:number)=>vec(d*u,y,z)
     for(let i=0;i<12;i++){
       const t=i/11,root=a(.087+.074*sin(t*3),.269-t*.176,.081-t*.176)
       const mid=a(.154+.07*sin(t*4.77),.36-.229*t,.069-t*.29)
       const tip=a(.241+.083*sin(t*4.56),.449-.55*t,-.031-.322*t)
       g.tri(root,mid,tip,0x879baa,0xf2f9ff,0xe6bf8c)
       g.rod(mid,tip,.027,.001,0xe4e5e9,6)
       g.rod(root,mid,.037,.024,i%4?0xb7c7d7:p.gold,7)
     }
     for(let i=0;i<5;i++){
       const t=i*.044
       g.rod(a(.128,.219-t,.034),a(.093,.131-t,.149),.042,.016,i%2?0x566680:p.gold,6)
     }
     g.tri(a(0,.151,.184),a(.155,.19,.021),a(.099,.052,.066),night)
     g.rod(a(.018,.138,.176),a(.12,.167,.105),.019,.011,light,6)
     g.mode=4;g.rod(a(.027,.131,.176),a(.119,.153,.102),.008,.006,0xff461a,5)
     g.mode=12
     for(let i=0;i<4;i++)g.rod(a(.023*i,.093,.162-i*.008),a(.018*i,-.023+i*.01,.128),.011,.005,p.gold)
   }
   crest(g,0,.24,.163,.134);g.mode=0;return
 }
 const hair=look===8?0x271d21:look===7?0x682418:look===6?0xd4c7ff:look===5?0xf9ead9:look===4?0xb7dcf6:look===3?0x1e1e3a:look===1?0x462331:look===2?0xa63626:p.hair,root=tone(hair,.42),tip=tone(hair,1.12)
 const face=look===5?0x8e452d:look===1?0xb46a48:look===2?0xe29264:0xe6a681
 g.mode=14
 g.tube(0,-.071,-.011,.078,.062,.157,tone(face,.76),12,.94,0,face,false)
 sculpt(g,face,p,look,hair)
 // Ridged locks swept from a central part. Cross sections follow the head.
 g.mode=15
 function lock(path:P[],width:number,c:number){
   let low:P[]=[]
   for(let i=0;i<path.length;i++){
     const [x,y,z]=path[i],w=width*(i===0?.36:i===path.length-1?.013:i===1?1:.72)
     const high:P[]=[[x-w,y,z],[x,y,z+w*.64],[x+w,y,z],[x,y,z-w*.63]]
     if(i)g.join(low,high,i===1?root:c,i===path.length-1?tip:c)
     low=high
   }
 }
 g.ball(0,.207,-.028,.137,.112,.14,hair,14,7)
 // Fine loose strands sit on the outside of the broad sculpted curls.
 for(const d of [-1,1])for(let i=0;i<8;i++){
   const k=i/7,dx=.131+.009*cos(i*2.4),h=.21+.028*sin(3.2*k)
   lock([[.026*d,.297,-.013],[d*.098,.294,.063-k*.104],[dx*d,h,.092-.128*k],
     [d*(dx-.016),h-.109,.089-k*.146],[d*(.133-.031*sin(i)),.052-.054*k,.036-.12*k]],
     .006+.005*k,blend(hair,p.trim,.06+i*.029))
 }
 if(look===8){
   for(let j=-13;j<=13;j++){
     const x=.0097*j,u=cos(j*3.13),c=blend(0x1e131b,0x72422b,.433+.246*u)
     lock([[.032,.295,-.057],[x*.617,.323,.064],[x,.257,.114],[x-.048,.167+.046*sin(j*.347),.133-.045*abs(x)*7]],.018,c)
     lock([[x,.213,-.104],[x*.917,.281,-.128],[x*1.13,.098,-.178],[x+.013*u,-.172,-.236],[x+.028*u,-.328+.091*sin(j),-.36]],.021,c)
   }
   for(const d of [-1,1])for(let i=0;i<5;i++){
     const z=.066-.021*i
     lock([[d*.075,.28,z],[d*.122,.207,z+.019],[d*.125,.076,.098-i*.027],[d*.157,-.057,.087],[d*.144,-.183+.061*sin(i),.173]],.017,tone(hair,1.51-.16*i))
     g.ball(.061*d,.104-.005*i,.108+i*.001,.002,.002,.002,0xb36a51,4,2)
   }
   g.mode=0;return
 }else if(look===7){
   // A high braided ponytail with a lacquered comb and copper hairpins.
   g.ball(0,.274,-.123,.096,.088,.107,hair,12,7)
   for(let j=-7;j<=7;j++){
     const x=.017*j,f=cos(j*3.44),c=blend(0x43172a,0xe05a24,.661+.289*f)
     lock([[.37*x,.32,-.024],[x,.271,.086],[x*1.143+.036,.153+.063*cos(j*.32),.157-.081*abs(j)/7],[x*1.12+.053,.142+.062*cos(j*.35),.145-.077*abs(j)/7]],.027,c)
     lock([[x,.172,-.06],[x*.74,.357,-.144],[x*.412,.342,-.225],[x*.886,.172,-.279],[x+.024*f,-.073,-.314],[x*.58,-.291+.091*f,-.371]],.03,c)
   }
   for(const d of [-1,1]){
     for(let j=0;j<3;j++)lock([[d*.116,.215,.041-.048*j],[d*.149,.112,.048-.042*j],[d*(.133+j*.009),-.038,.123],[d*.122,-.119-.032*j,.121]],.021,0x9a3521)
     g.mode=12;g.rod([0,.31,-.166],[.231*d,.396,-.112],.011,.005,p.gold,6)
     g.mode=4;g.ball(.213*d,.391,-.118,.023,.023,.023,0xff591e,8,4)
     g.mode=15
   }
 }else if(look===6){
   for(let j=-9;j<=9;j++){
     const x=.014*j,f=.019*cos(j*2.7),v=abs(x)*7
     lock([[x*.61,.289,.039],[x,.277,-.109],[x*1.17,.085,-.185],[x+f,-.118,-.218],[x*1.147,-.252,-.316],[x*.89+f,-.395+.073*sin(j),-.362]],.029,blend(hair,0x855de3,.369+.21*sin(j*4)))
     lock([[x*.14,.296,-.048],[x*.41,.314,.065],[x,.239,.131-.063*v],[x*1.13+.012*cos(j*.31),.212+.015*v+.019*sin(.46*j),.147-.094*v]],.024,tone(hair,.925+.13*sin(j)))
   }
   for(const d of [-1,1]){
     for(let j=0;j<4;j++)lock([[d*.088,.279,.075],[d*.124,.204,.085-.011*j],[d*(.133+j*.009),.043,.087],[d*.137,-.065,.169],[d*(.127+.013*j),-.232+.026*j,.19]],.019,tone(hair,.82+.051*j))
     g.rod([d*.152,.139,.034],[d*.168,.036,.061],.004,.003,p.gold,6)
     g.ball(d*.168,.032,.061,.019,.032,.018,0xfffcf6,7,5)
     for(let j=0;j<3;j++)g.ball(d*(.061+j*.012),.093+.007*j,.118-.007*j,.004,.004,.004,0x78ffee,5,3)
   }
 }else if(look===5){
   for(let i=-6;i<=6;i++){
     const f=i/6,x=.019*i,h=.325+.034*cos(i*3)-.032*f*f
     lock([[x,.219,.094-.053*f*f],[x-.03,h,.073],[x+.014,h+.014,-.094],[x+.065,.26-.075*f*f,-.193-.021*sin(i)]],.039,tone(hair,.8+.161*sin(i*4)))
     lock([[x*.893,.021,.114-.051*f*f],[x*.86,-.009,.12-.065*f*f],[x*.52,-.082+.078*f*f,.123-.041*f*f]],.019,0x533536)
   }
   for(const d of [-1,1]){
     for(let i=0;i<6;i++)lock([[d*.116,.244,.068-i*.029],[d*.132,.165,.03-i*.024],[d*.122,.069-i*.018,-.028-i*.031]],.023,tone(hair,.813+.029*i))
     g.rod([d*.014,.037,.134],[d*.076,.007,.084],.011,.008,0x492c2a,6)
     g.rod([d*.144,.096,.008],[d*.142,.017,.016],.006,.005,p.gold)
     g.ball(d*.142,.023,.016,.018,.026,.016,p.jewel,6,4)
   }
   g.rod([.068,.17,.094],[.04,.057,.118],.003,.002,0xec946b,4)
 }else if(look===4){
   g.ball(0,.177,-.086,.144,.139,.11,hair,14,7)
   for(let j=-7;j<=7;j++){
     const x=.017*j,f=.019*cos(j*2.7)
     lock([[x*.52,.31,-.021],[x,.262,-.143],[x*1.14,.073,-.193],[x*1.18+f,-.076,-.217],[x*1.16+.023,-.212,-.281],[x*.86,-.37+.074*sin(j),-.326]],.033,blend(hair,0x3784a3,.36+.246*sin(j*4)))
     lock([[x*.29-.045,.289,.039],[x*.86,.249,.134-.047*abs(j/7)],[x*1.12+.043,.199+.016*sin(j),.13-.039*abs(j/7)]],.029,tone(hair,.96+.18*sin(j)))
   }
   for(const d of [-1,1]){
     g.mode=15
     lock([[d*.035,.304,0],[d*.124,.198,.066],[d*.149,.066,.059],[d*.134,-.026,.129],[d*.181,-.112,.181],[d*.16,-.173,.204]],.027,hair)
     for(let j=0;j<12;j++){
       const x=d*(.151+.009*cos(j*2.37)),z=-.009+.013*sin(j*2.37)
       g.ball(x,.215-j*.016,z,.019,.019,.017,j%3?hair:p.gold,7,3)
     }
     inlay(g,[d*.151,.011,.029],.019,.044,p.jewel)
     g.mode=12;g.tri([d*.055,.074,.109],[d*.084,.061,.084],[d*.096,.077,.075],p.gold,p.trim,p.gold)
   }
 }else if(look===3){
   // Lacquer hairpins and a high tied ponytail.
   g.ball(0,.172,-.091,.139,.161,.1,hair,14,6)
   for(let j=-5;j<=5;j++){
     const x=.017*j
     lock([[x,.267,-.122],[x,.396,-.157],[x*1.14,.381,-.269],[x*1.21,.161,-.324],[x*.94,.027,-.314],[x*.65,-.247-.027*cos(j*2.35),-.411]],.036,tone(hair,.99+.33*sin(j*4)))
     lock([[x*.31,.305,.012],[x*1.25,.25,.135-.062*abs(j/5)],[x*1.51,.169+.012*sin(j),.13-.051*abs(j/5)]],.026,tone(hair,1.14+.26*cos(j*2)))
   }
   for(const d of [-1,1]){
     g.mode=15
     for(let i=0;i<5;i++){
       const z=.086-.029*i
       lock([[d*.045,.302,.027],[d*.124,.215,z],[d*.149,.09,z-.012],[d*.166,-.05,z+.031],[d*.193,-.16+.041*i,z+.038]],.024,tone(hair,1.25-.09*i))
     }
     g.mode=12;g.rod([0,.288,-.132],[d*.211,.385,-.107],.013,.008,p.gold)
     g.ball(d*.213,.385,-.107,.018,.018,.018,0xef2618,7,5)
     for(let j=0;j<2;j++)g.rod([.054*d,.095-j*.012,.121],[.094*d,.114-j*.016,.083],.002,.005,0xb51b23,4)
   }
   g.tube(0,.297,-.149,.099,.098,.047,0xab0a17,10)
   g.band(0,.331,-.149,.101,.1,.011,p.gold,10)
 }else if(look===1){
   // A fan of swept-back locks, temples and a split, tapered beard.
   g.ball(0,.137,-.076,.125,.129,.072,root,14,6)
   for(let j=-6;j<=6;j++){
     const v=j/6,u=abs(v)
     lock([[v*.076,.231,.096-.063*u],[v*.124,.315-.09*u,.044],[v*.136,.338-.141*u,-.091],[v*.153,.302-.247*u,-.246]],.038,tone(hair,.84+.22*sin(j*4)))
     lock([[v*.091,.066,.094-.052*u],[v*.082,.033,.125-.062*u],[v*.059,-.014,.134-.044*u],[v*.043,-.092+.061*u,.16-.06*u]],.021,tone(hair,.97+.36*cos(j*2.7)))
   }
   for(const d of [-1,1]){
     g.rod([0,.086,.129],[.075*d,.052,.086],.012,.025,hair,7)
     g.rod([.086*d,.053,.064],[.116*d,.184,.007],.026,.018,hair,6)
     g.rod([.016*d,.159,.124],[.091*d,.18,.091],.008,.01,hair,5)
     g.mode=12;g.rod([0,.2,.129],[d*.121,.207,.04],.012,.018,p.gold)
     g.rod([d*.121,.207,.04],[d*.116,.245,-.105],.018,.009,p.trim)
   }
 }else if(look===2){
   // Double braids, hammered bands and a raised knot.
   g.ball(0,.162,-.081,.146,.148,.113,root,14,7)
   g.ball(0,.313,-.107,.097,.097,.119,hair,12,6)
   for(const d of [-1,1]){
     for(let j=0;j<7;j++){
       const z=.127-.028*j
       lock([[0,.299,.028],[.075*d,.271,z*.72],[.132*d,.201,z],[.155*d,.112,z-.073],[.141*d,.03,z-.095]],.033,tone(hair,1.08+.23*cos(j*2)))
     }
     for(let j=0;j<12;j++){
       const y=.141-j*.046,z=-.112-j*.012,x=.144*d+.019*sin(j*1.6)
       g.mode=15
       g.rod([x-.024,y,z],[x+.017,y-.065,z-.029],.029,.025,tone(hair,.84),7)
       g.rod([x+.029,y,z+.004],[x-.013,y-.061,z-.006],.029,.021,tone(hair,1.23),7)
       if(j%4===2){g.mode=12;g.band(x,y-.05,z-.008,.049,.051,.021,p.gold,9)}
     }
     g.mode=12
     for(let j=0;j<6;j++){
       const u=(j+.5)/6
       g.ball(d*.124*u,.188+.047*u*u,.133-.073*u*u,.013,.012,.012,j%2?p.trim:p.gold,7,4)
     }
   }
 }else{
 // Overlapping back layers and a braided centre taper below the collar.
 for(let i=-6;i<=6;i++){
   const k=i/6,edge=abs(k),wave=.015*sin(i*3.4)
   lock([[k*.048,.311,-.059],[k*.114,.231,-.158+.06*edge],
    [k*.118,.113,-.188+.04*edge],[k*.108+wave,.016,-.206+.024*edge],
    [k*.12+wave,-.135,-.288+edge*.014],[k*.13,-.31+.114*edge+wave,-.331]],.039,tone(hair,.66+.24*cos(i*2.9)))
 }
 for(let i=0;i<8;i++){
   const side=i%2?1:-1,start=.109-i*.042
   g.rod([side*.032,start,-.212-i*.017],[-side*.024,start-.077,-.243-i*.017],.022,.017,tone(hair,.83),6)
 }
 g.mode=12;g.tube(0,-.238,-.353,.024,.033,.039,p.gold,8)
 g.mode=15
 for(let d of [-1,1]){
   for(let i=0;i<8;i++){
     const z=.087-i*.028,u=sin(i*.46)
     lock([[.009*d,.313,z*.51-.03],[d*(.077+i*.003),.292-.023*abs(u),z],[d*(.119+.016*u),.187,z-.02],[d*(.109+.021*u),.024,z-.083],[d*(.167+.013*u),-.101-i*.026,z-.157]],.029,tone(hair,.63+i*.063))
   }
   for(let j=0;j<4;j++){
     const t=j/3
     lock([[d*.013,.306,.04],[d*(.062+.038*t),.259,.111-t*.032],[d*(.109+.025*t),.162,.097-t*.019],[d*(.123+.018*t),.042,.118-t*.1],[d*(.149+.036*t),-.157+t*.095,.186-t*.19]],.027,tone(hair,.81+.08*j))
   }
   // The front curls follow the temples instead of ending at the cheek.
   for(let i=0;i<5;i++){
     const q=i*.004
     lock([[.017*d,.294,.035],[d*(.082+q),.232,.101],[d*(.109+q),.137,.103],[d*(.091+q),.054,.129],[d*(.119+q),-.073-q*4,.197]],.008,tone(hair,.66+.12*i))
   }
   for(let i=0;i<18;i+=g.compact?3:1){
     const a=i/17,r=.011*sin(2.42*i)
     lock([[-.016,.303,.043],[d*(.023+a*.056),.307-.036*a,.085-.034*a],
       [d*(.044+.069*a),.236+r,.131-.063*a],[d*(.086+.043*a),.193+r,.107-.071*a],
       [d*(.107+.025*a),.118-.169*a+r,.068-.1*a]],.009,tone(hair,.66+.41*abs(sin(i*3.78))))
   }
   g.mode=12
   g.rod([0,.194,.134],[.103*d,.225,.112],.005,.006,p.gold)
   g.rod([.103*d,.225,.112],[.144*d,.221,.01],.006,.005,p.gold)
   g.mode=15
 }
 }
 inlay(g,[0,.201,.142],.013,.019,p.jewel)
 g.mode=0
}
export function cuirass(g:Geo,p:Colors){
 const {gold,trim,base,cloth,tier}=p
 g.mode=14;g.tube(0,.493,0,.081,.064,.175,0xae6751,12,.94,0,0xf4bc8e)
 g.mode=13;g.tube(0,-.074,0,.18,.142,.175,cloth,12,.77)
 g.mode=12
 const torso=[[.055,.165,.118],[.177,.136,.103],[.312,.163,.136],[.39,.205,.157],[.467,.218,.14],[.522,.194,.113],[.57,.087,.089]]
 let prev:P[]=[]
 for(const [y,x,z] of torso){
   const ring=g.ring(0,y,.009,x,z,16)
   if(prev.length)g.join(prev,ring,tone(base,.63),base)
   prev=ring
 }
 if(tier<3||tier>=13)return plate(g,p)
 for(let d of [-1,1]){
   const a=(x:number,y:number,z:number)=>vec(d*x,y,z)
   for(let j=0;j<4;j++){
     const y=.141+j*.058,w=.146+j*.015,z=.137+j*.014
     const u=a(0,y,z),v=a(w,y+.077,.045),h=a(w*.94,y+.133,.041),c=a(0,y+.078,z+.012)
     g.quad(u,v,h,c,tone(base,.59),tone(base,1.32));g.rod(u,v,.009,.005,j===3?trim:gold,5)
   }
   // Overlapping breastplate with ridged seams and a winged collar.
   for(let i=0;i<4;i++){
     const u=a(0,.295+i*.038,.17+.011*sin(i)),v=a(.228-i*.011,.422+i*.035,.085)
     const peak=a(.122,.37+i*.032,.169-i*.006)
     g.tri(u,peak,a(0,.371+i*.036,.178),base,tone(base,1.46),base)
     g.tri(peak,v,a(.125,.443+i*.028,.147),base,gold,base)
     g.rod(u,peak,.008,.009,gold,5);g.rod(peak,v,.009,.002,trim,4)
   }
   // Braided shoulder chains, inlaid with enamel drops.
   for(let i=0;i<9;i++){
     const t=i/8
     g.mode=12
     g.ball(...a(.052+.147*t,.427+.109*t*t,.198-.054*t),.009,.011,.009,i%2?p.gold:p.trim,5,3)
   }
   inlay(g,a(.13,.444,.181),.012,.025,p.jewel)
   // Split tassets leave the greaves visible during the stride.
   for(let i=0;i<3;i++){
     const o=.083*i,y=.055-i*.085,w=.177+.026*i
     const top=a(.027,y,.128),outer=a(w,y,.064),tip=a(w-.051,y-.185-.03*tier,.176+o*.26)
     g.quad(top,outer,a(w+.033,y-.122,.052),tip,base,tone(base,.68))
     g.rod(tip,a(w+.033,y-.122,.052),.007,.009,gold,4)
     g.rod(top,tip,.004,.009,trim,4)
   }
 }
 g.mode=13;g.tube(0,.021,0,.202,.171,.09,leather,12,.76)
 g.mode=12
 for(const y of [.023,.105])g.band(0,y,0,.207-(y-.02)*.32,.204-(y-.02)*.32,.013,gold,12,.8)
 inlay(g,[0,.068,.168],.048,.057,p.jewel)
 g.tube(0,.5,0,.143,.133,.079,night,12,.87)
 g.band(0,.568,0,.134,.138,.016,gold,12,.86)
 if(tier===11)crest(g,0,.381,.206,.098)
 inlay(g,[0,.467,.19],.04,.071,p.jewel)
 g.mode=0
}
export function pauldron(g:Geo,d:number,p:Colors){
 const a=(u:number,y:number,z:number)=>vec(d*u,y,z)
 const {base,gold,trim,tier}=p
 g.mode=13;g.tube(0,-.321,0,.063,.083,.32,p.cloth,10)
 g.mode=12
 for(let j=0;j<3;j++){
   const y=-.213+j*.057,w=.091+j*.013
   g.tube(0,y,0,w,w+.013,.067,tone(base,.7+j*.13),10,1.08,0,tone(base,.7+j*.13),j===0)
   g.band(0,y,0,w+.006,w+.011,.014,gold,10,1.08)
 }
 if(tier===34)return navigatorPlate(g,d,p.jewel)
 if(tier===33)return plumePlate(g,d,p.jewel)
 if(tier===32)return grovePlate(g,d,p.jewel)
 if(tier===31)return abbeyPlate(g,d,p.jewel)
 if(tier===30)return lamellar(g,d,p.jewel)
 if(tier===29)return ravenShoulder(g,d,p.jewel)
 if(tier===28)return falconArmor(g,d,p.jewel)
 if(tier===27)return reefArmor(g,d,p.jewel)
 if(tier===26)return sunArmor(g,d,p.jewel)
 if(tier===25)return mistMantle(g,d,p.jewel)
 if(tier===24)return wingPlate(g,d,p.jewel)
 if(tier===23)return wolfShoulder(g,d,p.jewel)
 if(tier===22)return fanShoulder(g,d,p.jewel)
 if(tier===21)return forgeShoulder(g,d,p.jewel)
 if(tier===20)return scales(g,d,!!p.sun)
 if(tier===19)return leafMantle(g,d)
 if(tier===18)return skyMantle(g,d)
 if(tier===17)return thorn(g,d)
 if(tier===16)return epaulette(g,d)
 if(tier===15)return plume(g,d)
 if(tier===14)return phoenixArmor(g,d)
 if(tier<3||tier===13)return spaulder(g,d,p)
 g.ball(.023*d,.018,0,.15,.112,.159,base,12,5,0,tone(base,1.28))
 if(tier===12){
   for(let j=0;j<7;j++){
     const t=j/6,tip=a(.213+.193*t,.125+.186*sin(t*2.56),.134-.477*t)
     const b=a(.062,.065,.132-.253*t),edge=a(.181,-.078,.124-.251*t),ridge=a(.199,.069,.154-.306*t)
     g.tri(b,tip,ridge,base,trim,p.jewel)
     g.tri(edge,tip,ridge,night,trim,base)
     g.rod(b,tip,.017,.002,gold,5)
     g.rod(edge,tip,.011,.003,trim,5)
   }
   inlay(g,a(.077,.035,.157),.043,.065,p.jewel)
   return
 }
 if(tier===11){
   for(let i=0;i<8;i++){
     const t=i/7,base=a(.141,.058,.129-.267*t),tip=a(.286+.061*sin(3.14*t),.202-.109*t,.121-.422*t)
     g.tri(base,tip,a(.231,-.083,.076-.22*t),0x202838,p.trim,gold)
     g.rod(base,tip,.024,.002,i%2?trim:gold,6)
   }
   crest(g,.061*d,.023,.174,.159)
   return
 }
 if(tier===10){
   for(const f of [-1,1])for(let j=0;j<6;j++){
     const t=j/5,z=f*(.15-.106*t),edge=a(.214+.123*t,.049+.246*t,z-.213*t)
     const b=a(.09+.057*t,.026+.073*t,z+.014*f),tip=a(.342+.14*t,.06+.286*t,z-.267*t)
     g.tri(a(.026,-.111,z),b,edge,p.cloth,0x5987a3,gold)
     g.tri(b,edge,tip,base,gold,trim)
     g.rod(b,tip,.014,.001,gold,6)
   }
   for(let j=0;j<16;j++){
     const r=(i:number,w:number)=>a(.089+w*sin(i*.392699),.008+w*cos(i*.392699),.182)
     g.quad(r(j,.068),r(j+1,.068),r(j+1,.084),r(j,.084),gold,trim)
     g.rod(r(j,.081),r(j,.104),.009,.013,p.gold,4)
   }
   inlay(g,a(.089,.008,.184),.043,.061,p.jewel)
   return
 }
 if(tier===9){
   for(let j=0;j<9;j++){
     const t=j/8
     const root=a(.069,-.101,.132-.224*t),ridge=a(.196,.028,.181-.291*t)
     const fin=a(.247+.131*sin(2.84*t),.091+.23*t,.193-.576*t)
     g.tri(root,ridge,fin,p.cloth,0x48afb9,trim)
     g.tri(a(.063,.064,0),ridge,fin,p.cloth,0x795be1,trim)
     g.rod(ridge,fin,.016,.002,gold,6)
     if(j%2===0)g.ball(...ridge,.018,.024,.021,trim,6,4)
   }
   inlay(g,a(.117,.017,.167),.044,.068,p.jewel)
   return
 }
 if(tier===8){
   for(const f of [-1,1])for(let i=0;i<6;i++){
     const u=i/5,top=a(.211+.203*u,.04+.203*u,.183*f-.174*u*f-.169*u)
     const root=a(.021,-.11+.086*u,.154*f-.071*u*f),ridge=a(.16,.104*u,.18*f-.112*u*f)
     g.tri(root,ridge,top,base,trim,gold)
     g.tri(root,a(.19,.109*u-.045,(.15-.071*u)*f),top,p.cloth,gold,trim)
     g.rod(ridge,top,.013,.003,gold,6)
   }
   inlay(g,a(.089,.013,.182),.052,.067,p.jewel)
   return
 }
 if(tier===7){
   for(const f of [-1,1])for(let i=0;i<5;i++){
     const u=i/4,z=f*(.15-.124*u),start=a(.017,-.089+.053*u,z),edge=a(.179,.024+.091*u,z+f*.036)
     const mid=a(.138+.079*u,.056+.113*u,z),tip=a(.278+.112*u,.078+.219*u,z-.129*u)
     g.tri(start,edge,tip,base,trim,gold)
     g.tri(start,mid,tip,base,0x6abfb6,trim)
     g.rod(edge,tip,.01,.004,gold,5)
     g.rod(start,mid,.012,.008,gold,5)
   }
   inlay(g,a(.101,.004,.168),.047,.083,p.jewel)
   return
 }
 if(tier===6){
   for(let i=0;i<5;i++){
     const x=.036+.021*i,y=.119-.046*i,w=.128-.006*i
     g.box(x*d,y,0,w*2,.056,.326,tone(i%2?base:0x842537,.96+.044*i))
     g.box(x*d,y-.021,0,w*2+.006,.009,.334,gold)
     for(const f of [-1,1]){
       for(let j=0;j<3;j++)g.ball(d*(x+w),y,(j-1)*.111,.012,.013,.012,trim,6,3)
       g.rod(a(x+.051,y-.024,f*.17),a(x+.017,y+.036,f*.17),.009,.008,0xe81e20,4)
       g.rod(a(x+.017,y-.024,f*.17),a(x+.044,y+.036,f*.17),.009,.008,gold,4)
     }
   }
   return
 }
 for(const f of [-1,1]){
   for(let j=0;j<3+tier;j++){
     const u=j/(2+tier),x=.055+.08*u
     const left=a(-.076+.037*j,.039,.127*f),bottom=a(.091,-.084+.025*j,.144*f)
     const tip=a(.184+.025*tier+.076*u,.044+.146*u+.063*tier,f*(.136-.1*u)),ridge=a(x,.067+.056*u,.17*f)
     g.quad(left,bottom,tip,ridge,base,tone(base,1.1))
     g.tri(ridge,tip,a(x,.08+.08*u,0),tone(base,1.56),base,gold)
     g.rod(left,ridge,.009,.007,gold,4);g.rod(ridge,tip,.007,.002,trim,4)
     g.rod(tip,bottom,.004,.009,gold,4)
   }
 }
 g.ball(d*.043,.061,.142,.036,.042,.022,gold,7,4)
 inlay(g,a(.045,.064,.162),.023,.033,p.jewel)
 g.mode=0
}
export function gauntlet(g:Geo,d:number,p:Colors){
 g.mode=13;g.ball(0,0,0,.075,.075,.072,night)
 g.tube(0,-.269,0,.047,.069,.251,leather,8)
 g.mode=12
 g.tube(0,-.234,0,.058,.094,.185,p.base,9)
 for(let i=0;i<4;i++){
   const w=.063+i*.011
   g.band(0,-.233+i*.053,0,w,w+.003,.014,i===1?p.trim:p.gold,8)
 }
 g.rod([0,-.211,.045],[d*.081,.034,.107],.047,.001,p.gold,5)
 g.mode=13;g.ball(0,-.293,.015,.057,.071,.071,night,7,5)
 g.mode=12
 for(let i=0;i<4;i++)g.rod([d*.046,-.258-i*.022,.015],[d*.013,-.27-i*.022,.082],.016,.013,p.base,5)
 g.mode=0
}
export function greave(g:Geo,d:number,p:Colors){
 g.mode=13;g.tube(0,-.432,0,.055,.091,.414,leather,9,1.18)
 g.ball(0,-.441,.061,.081,.078,.169,night,10,5)
 g.tube(0,-.506,.05,.083,.086,.038,0x18131d,12,2.1)
 g.tube(0,-.47,.051,.086,.077,.032,leather,12,2.1)
 g.mode=12
 g.tube(0,-.395,0,.068,.101,.324,p.base,10,1.1)
 g.ball(0,-.014,.071,.087,.126,.079,p.base,9,5,0,p.gold)
 g.rod([0,-.383,.077],[0,-.112,.113],.012,.024,p.gold,5)
 for(let y of [-.357,-.302,-.146])g.band(0,y,0,.083+(y+.357)*.136,.081+(y+.357)*.136,.017,p.gold,9,1.08)
 for(let j=0;j<3;j++)g.ball(0,-.411-.015*j,.084+.046*j,.08-.008*j,.042,.063,j===2?p.gold:p.base,8,4)
 g.rod([d*.062,-.36,0],[d*.091,-.409,.158],.022,.008,p.gold)
 inlay(g,[0,-.021,.151],.036,.06,p.jewel)
 g.mode=0
}
// A split mantle with seams and a feathered sun motif. Shader mode 13 adds
// a vertical wind gradient, so the collar stays fixed while the hem ripples.
export function mantle(g:Geo,p:Colors){
 const cloth=(a:number,t:number,offset=0):P=>[a*(.177+.136*t),.523-1.177*t+.199*abs(a)**2*t-.07*abs(a)*t,-.21-.177*t-(.012+t*.011)*cos(3.14159*(4*a+.14*t))+a*a*.016-offset]
 g.mode=13
 for(let i=0;i<24;i++){
   const a=i/12-1,b=(i+1)/12-1
   for(const [u,v,c] of [[0,.087,p.cloth],[.087,.102,p.gold],[.102,.821,i===0||i===23?p.gold:p.cape],[.821,.841,p.trim],[.841,.962,p.cloth],[.962,.99,p.gold],[.99,1,night]]){
     g.quad(cloth(a,v),cloth(b,v),cloth(b,u),cloth(a,u),tone(c,.65),tone(c,.97))
   }
 }
 for(const d of [-1,1]){
   const pt=(x:number,y:number)=>cloth(x*d,y,.024)
   if(p.tier===34){
     const edge=(j:number,r:number)=>pt(.64*r*sin(j*Math.PI/16),.396+.164*r*cos(j*Math.PI/16))
     for(let i=0;i<16;i++){
       g.quad(edge(i,1),edge(i,.921),edge(i+1,.921),edge(i+1,1),p.gold,p.trim)
       if(i%2===0)g.tri(pt(.001,.396),edge(i-.61,.36),edge(i,i%4?.87:1.27),p.gold,p.trim,p.jewel)
     }
     g.rod(pt(.007,.542),pt(.004,.787),.006,.002,p.gold,5,false)
   }
   if(p.tier===33){
     for(let j=0;j<7;j++){
       const x=.044+j*.102,y=.13+.63*x*(1.4-x)
       g.tri(pt(x,y),pt(x+.126,y-.08),pt(x+.029,y+.253),p.base,p.gold,p.trim)
       g.rod(pt(x,y),pt(x+.029,y+.253),.007,.002,p.gold,4,false)
     }
   }
   if(p.tier===32){
     for(let j=0;j<11;j++){
       const x=.056+j*.079,y=.28+.38*sin(j*.36)
       g.tri(pt(x,y),pt(x+.058,y-.038),pt(x+.047,y+.119),p.gold,p.trim,p.jewel)
       if(j<10)g.rod(pt(x,y),pt(x+.079,.28+.38*sin((j+1)*.36)),.013,.009,p.gold,5,false)
     }
   }
   if(p.tier===31){
     for(let j=0;j<9;j++){
       const x=.072+j*.083,y=.69-.287*sin(j*.428)
       g.quad(pt(x,y),pt(x+.067,y-.048),pt(x+.062,.297-.02*j),pt(x,.33-.02*j),p.gold,j%2?p.trim:p.jewel)
       g.tri(pt(x,y),pt(x+.062,y-.03),pt(x+.033,y+.065),p.jewel,p.trim,p.gold)
     }
   }
   if(p.tier===30){
     for(let j=0;j<5;j++){
       const a=j*1.257
       const f=(t:number,u:number)=>pt(.33+.217*(t*cos(a)-u*sin(a)),.52+.198*(t*sin(a)+u*cos(a)))
       g.quad(f(0,0),f(.76,-.38),f(1,0),f(.76,.38),p.jewel,p.trim)
       g.tri(pt(.024,.411-.066*j),pt(.89,.71-.071*j),pt(.79,.652-.071*j),p.gold,p.jewel,p.gold)
     }
   }
   if(p.tier===29){
     // Split heraldic wings embroidered on the animated train.
     for(let j=0;j<9;j++){
       const t=j/8
       g.tri(pt(.028,.66-.078*t),pt(.22+.39*t,.85-.57*t),pt(.33+.223*t,.81-.506*t),p.gold,p.trim,p.gold)
       g.tri(pt(.031,.647-.078*t),pt(.26+.35*t,.842-.57*t),pt(.29+.27*t,.796-.501*t),p.base,p.jewel,p.gold)
     }
     g.tri(pt(0,.29),pt(.132,.49),pt(0,.68),p.jewel,p.gold,p.trim)
   }
   if(p.tier===28){
     for(let j=0;j<6;j++){
       const t=.293+j*.084
       g.tri(pt(0,t),pt(.561-.29*t,t-.184),pt(.15,t+.055),p.gold,p.trim,p.base)
       g.tri(pt(.024,t+.019),pt(.507-.31*t,t-.14),pt(.124,t+.031),p.base,p.jewel,p.gold)
     }
   }
   if(p.tier===27){
     for(let j=0;j<7;j++){
       const t=.192+j*.088
       g.tri(pt(0,t),pt(.414-t*.22,t+.165),pt(.124,t+.13),p.jewel,p.gold,p.trim)
       g.tri(pt(.024,t+.034),pt(.324-t*.18,t+.148),pt(.101,t+.13),p.base,p.base,p.jewel)
     }
   }
   if(p.tier===26){
     for(let j=0;j<9;j++){
       const t=j/9
       g.tri(pt(.024,.274+.382*t),pt(.573-.264*t,.153+.713*t),pt(.12,.422+.281*t),p.gold,p.trim,p.base)
       g.tri(pt(.047,.326+.365*t),pt(.514-.222*t,.198+.663*t),pt(.107,.395+.271*t),p.base,p.jewel,p.gold)
     }
   }
   if(p.tier===25){
     for(let j=0;j<7;j++){
       const t=j/7
       g.tri(pt(.024,.274+.383*t),pt(.561-.28*t,.15+.616*t),pt(.164,.435+.271*t),p.gold,p.trim,p.base)
       g.tri(pt(.057,.318+.378*t),pt(.501-.28*t,.185+.616*t),pt(.164,.422+.271*t),p.base,p.jewel,p.gold)
     }
   }
   if(p.tier===24){
     for(let j=0;j<6;j++){
       const t=j/6
       g.tri(pt(.024,.306+.305*t),pt(.692-.36*t,.18+.51*t),pt(.196,.433+.25*t),p.gold,p.trim,p.base)
       g.tri(pt(.031,.297+.308*t),pt(.637-.33*t,.21+.486*t),pt(.063,.356+.279*t),p.cloth,p.jewel,p.gold)
     }
     g.tri(pt(0,.176),pt(.086,.308),pt(0,.73),p.jewel,p.trim,p.gold)
     continue
   }
   if(p.tier===23){
     for(let j=0;j<4;j++){
       const y=.16+.126*j
       g.tri(pt(0,y),pt(.16+.075*j,y+.212),pt(.021,y+.108),p.jewel,p.gold,p.cloth)
       g.tri(pt(.024,y+.148),pt(.35,y+.057),pt(.15,y+.183),p.base,p.gold,p.trim)
     }
     continue
   }
   if(p.tier===22){
     for(let j=0;j<5;j++){
       const y=.148+.117*j,u=.19+.088*j
       g.tri(pt(0,y),pt(u,y+.041),pt(.05,y+.28),p.cloth,p.jewel,p.gold)
       g.tri(pt(.024,y+.148),pt(.23,y+.107),pt(.151,y+.183),p.base,p.gold,p.trim)
     }
     continue
   }
   if(p.tier===21){
     for(let j=0;j<7;j++){
       const y=.126+.079*j
       g.tri(pt(0,y),pt(.628-.034*j,y+.141),pt(.014,y+.213),p.base,p.gold,p.trim)
       g.tri(pt(.152,y+.08),pt(.254,y+.11),pt(.222,y+.15),p.gold,p.jewel,p.gold)
     }
     continue
   }
   if(p.tier===20){
     for(let j=0;j<4;j++)for(let i=0;i<4;i++){
       const a=i*.206,y=.156+j*.14+i*.021
       g.tri(pt(a,y),pt(a+.194,y+.057),pt(a+.046,y+.188),p.base,p.jewel,p.gold)
     }
     g.tri(pt(0,.61),pt(.557,.715),pt(.07,.88),p.gold,p.trim,p.gold)
     continue
   }
   if(p.tier===19){
     for(let j=0;j<8;j++){
       const y=.18+.067*j
       g.tri(pt(0,y),pt(.43+.2*sin(j*.421),y+.219),pt(.046,y+.093),p.gold,j%2?p.trim:p.jewel,p.gold)
     }
     g.tri(pt(0,.12),pt(.087,.25),pt(0,.96),p.gold,p.jewel,p.trim)
     continue
   }
   if(p.tier===18){
     for(let j=0;j<7;j++){
       const y=.32+.055*j
       g.tri(pt(.024,y),pt(.084,y+.111),pt(.814-.078*j,y-.162),p.gold,p.jewel,p.trim)
     }
     g.tri(pt(0,.183),pt(.141,.313),pt(0,.535),p.trim,p.gold,p.trim)
     continue
   }
   if(p.tier===17){
     for(let j=0;j<36;j++){
       const rosette=(i:number,u:number)=>{
         const a=i*Math.PI/36,r=.36+.23*cos(6*a)
         return pt((r+u)*sin(a),.412+.31*(r+u)*cos(a))
       }
       g.quad(rosette(j,0),rosette(j+1,0),rosette(j+1,.05),rosette(j,.05),p.gold,p.trim)
       g.tri(pt(0,.412),rosette(j,-.06),rosette(j+1,-.06),p.cloth,j%6<3?p.jewel:p.gold,p.cloth)
     }
     g.tri(pt(0,.592),pt(.084,.685),pt(0,.77),p.trim,p.gold,p.trim)
     continue
   }
   if(p.tier===16){
     // Compass stitched on the flowing panel, anchor below.
     for(let j=0;j<20;j++){
       const q=(i:number,r:number)=>pt(r*sin(i*Math.PI/20),.393+r*.393*cos(i*Math.PI/20))
       g.quad(q(j,.446),q(j+1,.446),q(j+1,.478),q(j,.478),p.trim,p.gold)
       if(j%5===0)for(const e of [-1,1])g.tri(q(j,.61),q(j+1.53*e,.139),pt(0,.393),p.trim,e<0?p.gold:p.jewel,p.cloth)
     }
     g.tri(pt(0,.523),pt(.065,.727),pt(0,.79),p.trim,p.gold,p.gold)
     g.tri(pt(.401,.623),pt(.199,.661),pt(.362,.737),p.gold,p.trim,p.trim)
     g.tri(pt(.382,.657),pt(0,.71),pt(0,.785),p.trim,p.gold,p.trim)
     continue
   }
   if(p.tier===15){
     for(let j=0;j<7;j++){
       const u=j/7,b=(t:number,s:number)=>pt(.01+t*(.24+.71*u)+s,.18+.52*t-.25*u+.027*sin(u*12))
       for(const k of [-1,1]){
         g.tri(b(.14,0),b(.82,.124*k),b(1.16,0),0x152041,0x37cdcc,p.trim)
         g.tri(b(.58,0),b(.91,.077*k),b(1.05,0),p.trim,p.gold,p.trim)
         g.tri(b(.711,0),b(.914,.034*k),b(.991,0),0x153b79,0x2843b5,p.jewel)
       }
     }
     continue
   }
   if(p.tier===14){
     // Stepped flight feathers with a silhouette that follows the folds.
     for(let j=0;j<10;j++){
       const u=j/10
       g.tri(pt(.024,.421+.277*u),pt(.14,.37+.31*u),pt(.839-.584*u,.172+u*.536),p.gold,p.trim,0xffda73)
     }
     g.tri(pt(0,.294),pt(.14,.455),pt(0,.814),p.trim,p.gold,p.trim)
     continue
   }
   if(p.tier<3||p.tier===13){
     for(let i=0;i<24;i++){
       const a=i*3.14159/24,b=a+3.14159/24
       const edge=(t:number,r:number)=>pt(r*sin(t),.377-.212*r*cos(t))
       g.quad(edge(a,.39),edge(b,.39),edge(b,.355),edge(a,.355),p.gold,p.trim)
       if(i%3===0)g.tri(edge(a,.24),edge(a+.25,.24),edge(a+.125,i%6?.49:.65),p.gold,p.trim,p.gold)
     }
     g.tri(pt(0,.282),pt(.139,.377),pt(0,.477),p.gold,p.trim,p.gold)
     g.tri(pt(0,.331),pt(.078,.377),pt(0,.418),p.trim,p.jewel,p.gold)
     continue
   }
   for(let i=0;i<7;i++){
     const u=i*.045
     g.tri(pt(.037+u,.317+u*.36),pt(.094+u,.35+u*.51),pt(.54+u,.219+u*.91),p.gold,p.trim,0xfff8d5)
     g.tri(pt(.07+u,.401+u*.61),pt(.11+u,.452+u*.62),pt(.48+u,.367+u*.98),p.gold,p.trim,p.gold)
   }
   for(let i=0;i<5;i++){
     const a=i*.2,b=a+.2
     for(const j of [0,1]){
       const f=(t:number)=>j?.376+.309*t:.376-.196*t
       g.quad(pt((1-a)*.38,f(a)),pt((1-b)*.38,f(b)),pt((1-b)*.38,f(b)+.02),pt((1-a)*.38,f(a)+.02),p.gold,p.trim)
     }
   }
   g.tri(pt(0,.24),pt(.146,.402),pt(0,.601),p.trim,p.jewel,p.gold)
   // Gold thread at the hem follows the same wind displacement as the cape.
   for(let j=0;j<6;j++){
     const u=j/6
     g.tri(pt(u,.886),pt(u+.083,.95),pt(u+.16,.886),p.gold,p.trim,p.gold)
     g.tri(pt(u+.02,.886),pt(u+.083,.848),pt(u+.144,.886),p.trim,p.jewel,p.gold)
   }
   if(p.tier===12)for(let i=0;i<32;i++){
     const mark=(j:number,r:number)=>pt(.885*sin(j*.0982)*r,.463+.318*cos(j*.0982)*r)
     g.quad(mark(i,.969),mark(i,1),mark(i+1,1),mark(i+1,.969),p.trim,p.gold)
     if(!(i%4))g.tri(mark(i-1,.965),mark(i,.698),mark(i+1,.965),p.jewel,p.trim,p.gold)
   }
   if(p.tier===11)for(let i=0;i<28;i++){
     const t=i/28,a=(v:number)=>pt(.89*sin(v*3.142),.448+.303*cos(v*3.142))
     g.rod(a(t),a(t+.036),.008,.008,p.trim,4)
     if(i%2===0)g.tri(a(t),a(t+.061),pt(.697*sin(t*3.142),.426+.22*cos(t*3.142)),p.gold,p.trim,0xec975a)
   }
   if(p.tier===10)for(let i=0;i<48;i++){
     const v=i*3.141593/48,at=(a:number,r:number)=>pt(.727*sin(a)*r,.47+.286*r*cos(a))
     g.quad(at(v,.957),at(v,1),at(v+.066,1),at(v+.066,.957),p.gold,p.trim)
     if(i%2===0)g.tri(at(v,.974),at(v+.054,.974),at(v,i%6?.854:.661),p.trim,p.gold,p.jewel)
   }
   if(p.tier===9)for(let i=0;i<17;i++){
     const v=i/17,r=.62+.116*sin(v*9),q=r+.061*cos(v*9)
     g.tri(pt(r,.175+v*.621),pt(q+.102,.189+v*.621),pt(q,.203+v*.621),p.gold,p.trim,p.jewel)
     if(i%2===0)g.tri(pt(q+.087,.171+v*.621),pt(.891,.215+v*.621),pt(r,.185+v*.621),0x51c4bf,p.trim,p.gold)
   }
   if(p.tier===8)for(let i=0;i<8;i++){
     const v=.168+.078*i
     g.tri(pt(.766,v),pt(.89,v+.026),pt(.632,v+.109),p.trim,p.gold,p.gold)
     g.tri(pt(.624,v+.094),pt(.724,v+.025),pt(.51,v+.068),p.gold,p.jewel,p.trim)
   }
   if(p.tier===7)for(let i=0;i<14;i++){
     const y=.234+i*.043,x=.64+.112*sin(14*y)
     g.tri(pt(x,y),pt(x+.036,y+.06),pt(x+.16,y-.038),p.gold,p.jewel,p.trim)
   }
   if(p.tier===6)for(let j=0;j<13;j++){
     const y=.142+j*.051,x=.52+.201*sin(y*13)
     g.tri(pt(x,y),pt(x+.105,y+.062),pt(x-.066,y+.052),p.gold,j%2?p.trim:p.jewel,p.gold)
   }
   if(p.tier===4)for(let j=0;j<12;j++){
     const u=j/11
     g.mode=12
     const from=pt(.014,.18+.026*j),tip=pt(.18+.41*u,.29+.053*j)
     g.tri(from,pt(.189+.18*u,.275+.041*j),tip,p.gold,j%2?p.trim:p.base,p.jewel)
     g.mode=4;g.tri(tip,pt(.174+.41*u,.3+.053*j),pt(.22+.41*u,.31+.053*j),p.jewel)
   }
   g.mode=13
   if(p.tier===3)for(let j=0;j<5;j++){
     const u=.064*j
     g.tri(pt(.65+u,.59-u),pt(.36+u,.673-u),pt(.06+u,.801-u*.22),p.gold,p.jewel,p.trim)
   }
 }
 g.mode=0
}

// Distinguishing silhouettes for the courier, gardener and astronomer.
export function insignia(g:Geo,p:Colors,role:number){
 if(p.tier===34)return navigatorCrown(g,p.jewel)
 if(p.tier===33)return plumeCrown(g,p.jewel)
 if(p.tier===32)return groveCrown(g,p.jewel)
 if(p.tier===31)return reliquary(g,p.jewel)
 if(p.tier===30)return kabuto(g,p.jewel)
 if(p.tier===29)return coronet(g,p.jewel)
 if(p.tier===28)return falconCrown(g,p.jewel)
 if(p.tier===27)return reefCrown(g,p.jewel)
 if(p.tier===26)return sunCrown(g,p.jewel)
 if(p.tier===25)return laurels(g,p.jewel)
 if(p.tier===24)return tiara(g,p.jewel)
 if(p.tier===23)return antlerHelm(g,p.jewel)
 if(p.tier===22)return fanHelm(g,p.jewel)
 if(p.tier===21)return forgeHelm(g,p.jewel===0x34e6ff)
 if(p.tier===20)return lotusHelm(g,!!p.sun)
 if(p.tier===19)return antlers(g)
 if(p.tier===18)return wingCrown(g)
 if(p.tier===17)return circlet(g)
 if(p.tier===16)return tricorn(g)
 if(p.tier===15)return diadem(g)
 if(p.tier===14)return emberCrown(g)
 if(role>=37)return
 if(p.tier===12){
   for(const d of [-1,1]){
     g.mode=12
     for(let i=0;i<12;i++){
       const arc=(j:number,r:number)=>vec(d*(.056+.138*sin(j*.117)*r),.17+.231*(1-cos(j*.117)),.156-.015*j)
       g.quad(arc(i,.68+i*.024),arc(i,1),arc(i+1,1),arc(i+1,.704+i*.024),p.gold,p.trim)
       g.rod(arc(i,1),arc(i+1,1),.011,.006,p.trim,5)
     }
     g.rod([0,.187,.158],[d*.148,.251,.061],.013,.018,p.gold,6)
     g.rod([d*.105,.218,.094],[d*.054,.308,.135],.018,.002,p.trim,6)
   }
   inlay(g,[0,.208,.16],.023,.042,p.jewel)
   g.mode=0;return
 }
 if(p.tier===11){
   if(role!==32){
     g.mode=12
     for(const d of [-1,1]){
       g.rod([0,.214,.147],[.137*d,.184,.023],.009,.013,p.gold,6)
       for(let j=0;j<5;j++)g.rod([d*(.046+j*.019),.204,.148-j*.018],[d*(.087+j*.028),.296+.092*sin(j*.56),.08-j*.032],.014,.001,p.trim,5)
     }
     inlay(g,[0,.21,.162],.018,.032,p.jewel)
   }
   g.mode=0;return
 }
 if(p.tier===10){
   g.mode=12
   for(const d of [-1,1]){
     const a=(u:number,y:number,z:number)=>vec(d*u,y,z)
     if(role===29){
       g.ball(...a(.056,.138,.119),.061,.059,.022,p.gold,10,5)
       g.ball(...a(.056,.138,.134),.046,.044,.014,p.base,10,5,0,p.jewel)
       continue
     }
     g.rod(a(0,.207,.158),a(.139,.19,.076),.014,.016,p.gold,7)
     for(let j=0;j<5;j++){
       const w=j/4,u=a(.096,.186,.121-.082*w),tip=a(.177+.102*w,.438-.234*w,-.19*w)
       g.tri(u,tip,a(.155,.135,.04),p.base,role===30?0xe43727:p.trim,0x346789)
       g.rod(u,tip,.013,.001,p.gold,6)
     }
     g.ball(...a(.137,.165,.078),.034,.046,.039,p.gold,8,4)
   }
   if(role!==29)inlay(g,[0,.203,.161],.023,.047,p.jewel)
   return
 }
 if(p.tier===9){
   g.mode=12
   for(const d of [-1,1]){
     const at=(x:number,y:number,z:number)=>vec(d*x,y,z)
     const accent=role===27?0xff75ab:role===26?0xffbf57:p.jewel
     g.rod(at(0,.201,.154),at(.143,.228,.088),.014,.016,p.gold,7)
     for(let j=0;j<6;j++){
       const u=j/5,b=at(.128,.207,.092-.123*u),tip=at(.193+.103*u,.397-.241*u+(role===27?.154:0),-.192*u)
       g.tri(b,at(.172,.147,-.111),tip,p.base,0x7842aa,p.trim)
       g.rod(b,tip,.01,.002,p.gold,5)
       g.ball(...b,.015,.017,.014,accent,7,4)
     }
     if(role===26)g.rod(at(.02,.104,.144),at(.138,.181,.099),.047,.042,p.base,7)
   }
   inlay(g,[0,.212,.154],.031,.049,p.jewel)
   return
 }
 if(p.tier===8){
   g.mode=12
   if(role===22){
     // The postman's peaked cap carries a brass courier's badge.
     g.ball(0,.29,-.019,.193,.109,.183,0xb52135,13,6,0,0xf4473d)
     g.tube(0,.207,0,.159,.177,.045,p.cloth,12)
     g.band(0,.232,0,.174,.179,.014,p.gold,12)
     g.ball(0,.21,.122,.153,.017,.127,p.cloth,11,4)
     inlay(g,[0,.265,.162],.042,.05,p.gold)
     return
   }
   if(role===23){
     for(const d of [-1,1]){
       g.ball(d*.127,.133,.008,.033,.074,.061,p.gold,9,5)
       g.ball(d*.062,.211,.119,.074,.068,.029,p.gold,9,6)
       g.ball(d*.062,.211,.13,.057,.051,.029,0x126b99,9,6,0,p.jewel)
     }
     return
   }
   for(const d of [-1,1]){
     const a=(x:number,y:number,z:number)=>vec(d*x,y,z)
     g.rod(a(0,.202,.149),a(.139,.21,.091),.016,.021,p.gold,7)
     for(let j=0;j<5;j++){
       const t=a(.179+.026*j,.418-.044*j,-.028*j)
       g.tri(a(.072,.203,.127),a(.158,.175,.064),t,p.gold,p.base,p.trim)
       g.rod(a(.128,.201,.103),t,.015,.001,p.trim,6)
     }
     g.rod(a(.021,.196,.146),a(.094,.303,.132),.012,.003,p.gold,6)
   }
   inlay(g,[0,.213,.157],.034,.066,p.jewel)
   return
 }
 if(p.tier===7){
   g.mode=12
   for(const d of [-1,1]){
     const a=(x:number,y:number,z:number)=>vec(d*x,y,z)
     g.rod(a(0,.189,.15),a(.138,.241,.077),.024,.019,p.gold,8)
     g.rod(a(.123,.217,.07),a(.187,.32,.018),.027,.023,p.gold,8)
     for(let i=0;i<4;i++){
       const x=.187+i*.039,y=.32+i*.021,z=.018-i*.032
       g.rod(a(x,y,z),a(x+.039,y+.021,z-.032),.023-i*.004,.019-i*.004,p.gold,7)
       g.rod(a(x+.03,y+.016,z-.029),a(x+.034,y+.101+.039*sin(i),z-.086),.016,0,p.trim,6)
       g.tri(a(x,y,z),a(x+.041,y+.023,z-.036),a(x+.143,y-.026,z-.112),p.base,p.gold,p.trim)
     }
   }
   inlay(g,[0,.212,.154],.032,.062,p.jewel)
   return
 }
 if(p.tier===6){
   g.mode=12
   for(const d of [-1,1]){
     for(let j=0;j<9;j++){
       const point=(i:number,h:number)=>{
         const u=i/9
         return vec(d*(.028+.259*sin(u*1.649)+h*(1-u)*.014),.219+.288*u*u-.058*h*(1-u),.157-.105*u+.012*h)
       }
       g.quad(point(j,0),point(j,1),point(j+1,1),point(j+1,0),p.gold,p.trim)
       g.rod(point(j,0),point(j+1,0),.012-.001*j,.011-.001*j,p.gold,5)
     }
     for(let i=0;i<4;i++){
       const y=.197-i*.039
       g.box(d*(.128+i*.009),y,-.052,.052,.044,.202,i%2?0xa32030:p.base)
       g.box(d*(.128+i*.009),y-.014,-.052,.058,.007,.209,p.gold)
     }
     g.rod([0,.208,.151],[d*.149,.218,.019],.024,.018,p.base)
   }
   inlay(g,[0,.24,.157],.034,.068,p.jewel)
   g.mode=0;return
 }
 if(p.tier===5){
   for(const d of [-1,1]){
     g.mode=12
     for(let j=0;j<5;j++){
       const a=vec(d*(.028+.027*j),.206,.119-.016*j)
       const b=vec(d*(.04+.024*j),.229,.136-.017*j)
       const c=vec(d*(.047+.047*j),.346+.036*sin(j*1.27),.074-.049*j)
       g.tri(a,b,c,p.gold,p.trim,p.jewel)
       g.rod(b,c,.008,.001,p.trim,5)
       g.rod(a,[a[0]*1.13,.205,a[2]+.006],.009,.008,p.gold)
     }
     for(let j=0;j<5;j++){
       const y=.152-j*.049
       g.ball(.172*d,y,-.027,.023,.031,.019,j%2?p.gold:p.jewel,6,3)
     }
   }
   inlay(g,[0,.263,.112],.031,.076,p.jewel)
   g.mode=0;return
 }
 if(p.tier===4){
   g.mode=12
   const color=role===10?0x84f6ff:role===11?0xfca85d:p.jewel
   const radius=role===10?.335:role===11?.206:.269
   const point=(u:number,r:number)=>vec(r*sin(u),.153+r*cos(u),-.193)
   for(let i=0;i<28;i++){
     const a=i*Math.PI/14,b=a+Math.PI/14
     g.quad(point(a,radius),point(a,radius+.017),point(b,radius+.017),point(b,radius),p.trim,p.gold)
     if(i%2===0)g.tri(point(a-.128,radius),point(a+.128,radius),point(a,radius+(i%4?.061:.119)),p.gold,p.trim,color)
   }
   for(const d of [-1,1])for(let j=0;j<4;j++){
     const pt=vec(.084*d,.158-j*.02,.062)
     g.rod(pt,[d*(.116+.054*j),.421-.047*j,-.131],.032,.002,j%2?p.trim:p.gold,5)
     g.mode=4;g.ball(...pt,.016,.026,.014,color,6,3);g.mode=12
   }
   g.mode=0;return
 }
 if(role<4&&p.tier!==3)return
 if(role>=7||p.tier===3){
   g.mode=12
   if(role===7){
     g.tube(0,.237,0,.324,.19,.076,p.cloth,10,.88)
     g.tube(0,.285,0,.168,.143,.112,p.base,10)
     g.band(0,.285,0,.178,.177,.024,p.gold,10)
   }else if(role===8){
     g.tube(0,.207,0,.165,.151,.117,p.base,8)
     for(const d of [-1,1])g.rod([.118*d,.236,0],[.266*d,.398,-.126],.074,.003,p.trim,6)
   }else for(const d of [-1,1])for(let i=0;i<4;i++){
     const pt:P=[d*(.046+.023*i),.207-.019*i,.109-i*.024]
     g.rod(pt,[d*(.125+.052*i),.342+.052*(3-i),-.087-.066*i],.042,.002,i%2?p.trim:p.gold,5)
     g.mode=4;g.ball(...pt,.023,.032,.024,p.jewel,6,3);g.mode=12
   }
   inlay(g,[0,.228,.151],.036,.078,p.jewel)
   g.mode=0;return
 }
 if(role===4){
   g.mode=13;g.tube(0,.248,-.015,.169,.085,.106,p.cape,14)
   g.mode=12;g.tube(0,.244,-.015,.172,.177,.024,p.trim,14)
   for(let j=0;j<4;j++)g.rod([.096,.244,.079],[.164+j*.028,.45-j*.025,-.091],.034,.001,j%2?p.cape:light,5)
 }else if(role===5){
   for(let i=0;i<13;i++){
     const a=(i-6)*.221,x=.144*sin(a),z=.145*cos(a),y=.23+.01*cos(8*a)
     for(let j=0;j<5;j++){
       const u=j*1.257
       g.mode=13;g.ball(x+.023*sin(u),y+.023*cos(u),z,.019,.019,.018,i%2?0xff94a4:0xffe6bc,5,3)
     }
     g.mode=4;g.ball(x,y,z+.016,.011,.014,.014,light,5,3)
   }
 }else{
   g.mode=13
   g.tube(0,.215,-.029,.365,.282,.041,p.cloth,16)
   g.tube(0,.256,-.029,.184,.076,.26,p.cape,12)
   g.rod([0,.492,-.027],[.159,.563,-.18],.081,.001,p.cape,8)
   g.mode=12;g.tube(0,.217,-.029,.368,.366,.009,p.gold,16)
   g.tube(0,.287,-.029,.178,.166,.024,p.trim,12)
   g.mode=4;g.ball(.167,.547,-.186,.027,.039,.029,p.jewel)
 }
 g.mode=0
}
export function robe(g:Geo,p:Colors,role:number){
 if(role<4)return
 g.mode=13
 if(role===22){
   g.rod([-.184,.482,.149],[.195,-.036,.176],.032,.041,0x824228,6)
   g.box(.2,-.032,.15,.233,.206,.103,0x783323)
   g.box(.2,.009,.21,.218,.088,.024,0xefbc7c)
   g.ball(.2,-.012,.228,.029,.035,.012,p.gold,7,5)
   return
 }
 const w=role===4?.29:.39,h=role===4?-.5:-.875
 g.tube(0,h,0,w,.163,-h+.065,p.cloth,16,.91,0,p.cape)
 for(let j=0;j<16;j++){
   const at=(k:number,r:number,y:number)=>vec(r*cos(k*.3927),y,.91*r*sin(k*.3927))
   g.tri(at(j,w+.01,h+.012),at(j+1,w+.01,h+.012),at(j+.5,w-.019,h+.212),p.gold,p.trim,p.cape)
 }
 g.mode=0
}
