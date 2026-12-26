import {Geo,tau,PI,sin,cos,vec} from './geo'
const sides=[-1,1],rose=0xff284f,gold=0xf5b25c,brass=0xb06e48,cream=0xffebc6,coal=0x221b31,grey=0x544d68
export function circlet(g:Geo){
 g.mode=12
 for(let j=0;j<24;j++){
   const pt=(i:number,u:number,r=.166)=>vec(r*sin(i*tau/24),.221+u-.047*cos(i*tau/24),r*cos(i*tau/24)+.011)
   g.quad(pt(j,.016),pt(j+1,.016),pt(j+1,.051),pt(j,.051),brass,cream)
   if(!(j%2))g.tri(pt(j-1,.044),pt(j+1,.044),pt(j,j%4?.112:.21,.187),gold,brass,cream)
 }
 for(const d of sides){
   for(let j=0;j<6;j++){
     const v=j/6,b=d*(.133+v*.083),z=.04-.172*v
     g.tri([b,.177,z],[d*.167,.255,z+.044],[d*(.232+.066*v),.461-.138*v,z-.152],grey,gold,rose)
   }
   g.rod([d*.159,.151,.06],[d*.173,-.017,.12],.013,.003,gold,5)
   g.mode=4;g.ball(.175*d,-.009,.12,.021,.043,.021,rose,7,4);g.mode=12
 }
 g.mode=4;g.ball(0,.222,.193,.036,.055,.026,rose,9,5,0,cream);g.mode=0
}
export function thorn(g:Geo,d:number){
 g.mode=12
 for(let j=0;j<3;j++){
   const y=.035-j*.058,r=.157+j*.004
   g.tube(.026*d,y,0,r,.122,.058,coal,12,1,0,grey)
   g.tube(.026*d,y,0,r+.003,r,.012,gold,12)
 }
 for(let i=0;i<7;i++){
   const u=i/6,a=PI*u
   const pt=(t:number,s:number)=>vec(d*(sin(a)*.13+.054+.108*t+s),.033+.139*t+.056*sin(a)*t,.131*cos(a)-.094*t)
   g.tri(pt(0,-.08),pt(.14,.02),pt(1,0),coal,grey,gold)
   g.tri(pt(0,.01),pt(.51,.056),pt(1,0),grey,brass,cream)
 }
 g.mode=4;g.ball(.156*d,.071,.048,.045,.067,.041,rose,8,5);g.mode=0
}
