import {Geo,cos,sin,tau,vec,tone,type P} from './geo'

// Each part is authored in model coordinates, then moved to its own pivot
// before packing into the shared vertex stream.
export function ritualist(g:Geo,lord:boolean){
 const robe=lord?0x641d2f:0x24243e,fire=lord?0xff662c:0x65dfff
 const trim=lord?0xd4a553:0x839fb2,dark=0x1a1529,edge=lord?0xffcf70:0xc2ffff
 g.joint=0
 g.tube(0,.19,0,.54,.245,1.21,robe,12,.66,0,0x464254)
 g.tube(0,1.04,0,.24,.374,.563,dark,10,.71)
 g.mode=12
 for(let i=0;i<3;i++)g.tube(0,1.06+.049*i,0,.272,.275,.032,i===1?trim:0x4c3b4e,12,.82)
 g.tube(0,1.437,0,.412,.322,.127,trim,12,.8,0,0x594155)
 for(let i=0;i<16;i++){
   const a=tau*i/16
   const low=(b:number,y:number)=>vec(.63*cos(b),y,.425*sin(b))
   const root=vec(.259*cos(a),1.14,.216*sin(a)),l=low(a,.21),r=low(a+.34,.23),tip=low(a+.16,.029+.112*(i%2))
   g.mode=0
   g.tri(root,l,r,robe,0x251a2c,tone(robe,1.5))
   g.tri(l,tip,r,0x251a2c,robe,tone(robe,1.54))
   g.mode=12
   if(!g.compact||i%2===0)g.rod(root,tip,.012,.005,trim,4,false)
 }
 g.mode=4
 g.tube(0,1.262,.315,0,.084,.12,fire,5);g.tube(0,1.382,.315,.084,0,.13,edge,5)
 g.joint=1
 g.mode=0
 g.ball(0,.19,0,.243,.318,.24,dark,12,7,0,0x494761)
 g.ball(0,.151,.093,.198,.202,.171,0x140e1b,10,6)
 for(const d of [-1,1]){
   const at=(x:number,y:number,z:number):P=>[d*x,y,z]
   g.mode=12
   g.rod(at(.209,.249,.115),at(.118,-.048,.232),.046,.009,trim)
   g.rod(at(.209,.249,.115),at(0,.391,.198),.045,.019,trim)
   g.mode=4
   g.rod(at(.037,.177,.271),at(.125,.211,.23),.019,.005,edge)
   if(lord){
     g.mode=12
     g.rod(at(.137,.319,0),at(.413,.548,-.127),.117,.067,trim,8)
     g.rod(at(.413,.548,-.127),at(.381,.847,-.14),.074,.003,0xe3bc74,8)
   }
   const i=d<0?0:1
   g.joint=2+i
   g.mode=12
   g.ball(0,0,0,.234,.169,.242,0x392d45,10,5,0,trim)
   for(let j=0;j<4;j++)g.rod(at(.016,.06,-j*.053),at(.25+j*.084,.287+j*.157,-j*.141),.077,.002,j%2?trim:0x4d4355,5)
   g.mode=0
   g.rod(at(0,0,0),at(.235,-.341,.14),.132,.144,robe,8)
   g.joint=4+i
   g.rod(at(0,0,0),at(.073,.128,.324),.147,.101,robe,8)
   g.mode=12
   g.rod(at(.047,.079,.191),at(.069,.129,.312),.153,.144,trim,9)
   for(let j=0;j<4;j++)g.rod(at(.032*j,.134,.32),at(.04*j,.222,.422-.03*j),.027,.012,0x8e8897,5)
   g.joint=6+i
   g.mode=4
   g.ball(0,0,0,.094,.108,.094,fire,9,5,0,edge)
   for(let j=0;j<9;j++){
     const a=tau*j/9
     const orbit=(t:number)=>vec(.157*cos(t),.063*sin(t),.129*sin(t))
     g.rod(orbit(a),orbit(a+.56),.009,.004,edge,4,false)
     if(!g.compact)g.tri(orbit(a),orbit(a+.25),vec(.208*cos(a),.128*sin(a),.183*sin(a)),fire,edge,fire)
   }
   g.joint=1
 }
 g.mode=0
}
