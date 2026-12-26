import type {Scene} from '@babylonjs/core/scene'
import type {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {Geo,sin,cos,tau,vec,tone,type P} from './geo'
const gold=0xf2a544,ivory=0xffedb3,ink=0x172137,bronze=0x8a421e,teal=0x117278
export function desertWeapon(g:Geo,sabre:boolean,color:number){
 g.mode=12
 if(sabre){
   g.tube(0,-.228,0,.022,.028,.387,ink,9)
   for(let i=0;i<8;i++)g.tube(0,-.219+i*.045,0,.027,.028,.012,gold,9)
   for(const d of [-1,1]){
     g.rod([0,.131,0],[d*.156,.155,0],.035,.021,gold)
     g.rod([d*.156,.155,0],[d*.182,.213,0],.021,.001,ivory)
   }
   for(let i=0;i<18;i++){
     function point(j:number,r:number){
       const u=j/18,w=(.058+.036*sin(u*3.14))*(1-u**6)
       return vec(.304*u**3+w*r,.15+u*.978,.019*(1-Math.abs(r)))
     }
     for(const d of [-1,1]){
       g.mode=12;g.quad(point(i,0),point(i,.8*d),point(i+1,.8*d),point(i+1,0),d===1?gold:0x416582,ivory)
       g.mode=4;g.quad(point(i,.81*d),point(i,d),point(i+1,d),point(i+1,.81*d),color)
     }
   }
   g.ball(0,.152,0,.048,.075,.035,color,8,4)
 }else{
   g.box(0,0,.125,.099,.107,.82,ink)
   g.rod([0,.057,-.28],[0,.057,.62],.026,.021,ivory)
   g.rod([0,.057,.54],[0,.057,.74],.055,0,color,5)
   for(const d of [-1,1]){
     for(let j=0;j<7;j++){
       const pt=(i:number)=>vec(d*(i*.071),0,.434-.218*(i/7)**2)
       g.rod(pt(j),pt(j+1),.061-.006*j,.055-.006*j,j%2?teal:gold,6)
       g.mode=4;g.rod(pt(j),[d*(.058+.071*j),.019,.545],.021,0,color,4);g.mode=12
     }
     g.rod([.497*d,0,.216],[0,.043,-.143],.007,.005,ivory,4)
     g.box(.057*d,0,.164,.035,.068,.59,gold)
   }
   g.mode=4;g.ball(0,.097,-.129,.052,.041,.07,color,7,4)
 }
 g.mode=0
}
export function nomad(g:Geo,k:number,s:Scene,mat:ShaderMaterial,root:TransformNode,limbs:TransformNode[]){
 const boss=k===26||k===29,fire=k===25||k===29
 const color=fire?0xfd582a:boss?0xffaf35:k===27?0xa05dd0:teal
 const light=fire?0xffbb39:boss?0xff653b:0x46ffe7
 const add=(name:string,x:number,y:number,z:number)=>{
   const m=g.make(name,s,mat);m.position.set(x,y,z);m.parent=root;limbs.push(m)
 }
 if(k===24||k===26){
   for(const d of [-1,1]){
     g.mode=12
     g.rod([0,0,0],[d*.433,.06,.372],.101,.145,ink)
     g.ball(.44*d,.06,.473,.229,.14,.263,color,10,5,0,gold)
     for(const a of [-1,1]){
       g.rod([d*.44,.054,.52],[d*(.43+.139*a),.046,.784],.118,.074,gold)
       g.rod([d*(.43+.139*a),.046,.784],[d*(.402+.032*a),.012,.975],.074,0,ivory)
     }
     add('Клешня',.314*d,.354,.334)
   }
   let p:P=[0,0,0]
   for(let j=0;j<8;j++){
     const q=vec(0,.986*sin((j+1)*.243),-.509*sin((j+1)*.624))
     g.rod(p,q,.14-j*.008,.109-j*.006,j%2?color:bronze,8)
     g.ball(...q,.124,.121,.121,gold,7,4)
     p=q
   }
   g.mode=4;g.rod(p,[0,.637,.782],.128,0,light,7)
   add('Жало',0,.407,-.412)
   g.mode=12
   for(let j=0;j<6;j++)g.ball(0,.372,j*.19-.46,.36+.11*sin(j*.66),.239,.225,ink,10,5,0,j%2?gold:color)
   for(const d of [-1,1]){
     for(let i=0;i<4;i++){
       const tip=vec(d*(.78+.12*sin(i)),.344,i*.284-.618)
       g.rod([0,.283,i*.164-.34],tip,.104,.063,color,6)
       g.rod(tip,[tip[0]*1.12,.011,tip[2]-.044],.078,.009,bronze,5)
     }
     g.mode=4;for(let j=0;j<3;j++)g.ball(d*(.108+.068*j),.449,.682-j*.039,.043,.039,.037,light,6,3);g.mode=12
   }
 }else if(k===25||k===27){
   for(const d of [-1,1]){
     g.mode=12
     for(let j=0;j<10;j++){
       const u=j/10,w=.51+.39*sin(u*3.52)
       const a=vec(.04*d,-u*.35,0),b=vec(d*w,.21-u*.78,-.19)
       g.rod(a,b,.077,.034,j%2?color:ink,6)
       g.mode=4;g.rod(b,[d*(w+.182),.206-u*.84,-.33],.042,0,j%2?light:gold,4);g.mode=12
     }
     add('Капюшон',.093*d,1.724,0)
   }
   for(let i=0;i<36;i++){
     const pt=(j:number)=>vec((.61-j*.014)*cos(j*.396),.136+j*.012+Math.max(0,j-24)*.11,.48*sin(j*.396))
     g.rod(pt(i),pt(i+1),.157,.171,i%4===0?gold:i%2?ink:color,9)
   }
   g.ball(0,1.83,.508,.308,.245,.37,ink,10,6,0,color)
   for(const d of [-1,1]){
     g.rod([d*.146,1.78,.728],[d*.127,1.48,.81],.053,0,ivory)
     g.mode=4;g.ball(.178*d,1.888,.759,.057,.026,.067,light,7,4);g.mode=12
   }
 }else{
   for(const d of [-1,1]){
     g.mode=12
     for(let i=0;i<(boss?2:1);i++){
       const y=-i*.484
       const elbow=vec(d*(.444-i*.171),y+.128,.075),hand=vec(d*(.679-i*.37),y+(i?-.123:.479),.433)
       g.rod([0,y,0],elbow,.19,.139,color,9);g.rod(elbow,hand,.174,.13,gold,8)
       g.ball(...hand,.153,.177,.153,ink,8,5)
       g.mode=4
       if(boss){
         g.ball(hand[0],hand[1]+.234,hand[2],.171,.218,.173,light,8,5,.1,ivory)
         for(let j=-2;j<=2;j++)g.rod([hand[0]+j*.057,hand[1]+.264,.43],[hand[0]+j*.062,hand[1]+.711-j*j*.078,.314],.083,0,color,5)
       }else g.rod([hand[0],-.426,.434],[hand[0],1.496,.434],.056,.023,light)
       g.mode=12
     }
     add('Хранитель',.422*d,1.709,0)
   }
   for(let i=0;i<16;i++){
     const u=i/16
     g.tube(.24*cos(i*.35)*(1-u),.045+i*.075,0,.049+u*.28,.104+u*.26,.094,i%4===3?gold:ink,10,1,0,color)
   }
   g.tube(0,1.184,0,.319,.617,.672,color,12,.69,0,ink)
   g.ball(0,2.067,0,.338,.343,.285,ink,12,7,0,bronze)
   for(const d of [-1,1]){
     for(let j=0;j<5;j++)g.rod([0,1.21+j*.125,.265+j*.03],[d*.555,1.48+j*.09,.085],.054,.068,j%2?gold:color)
     g.rod([d*.222,2.208,0],[d*.53,2.472,-.083],.134,.099,gold)
     g.rod([d*.53,2.472,-.083],[d*.38,2.891,-.003],.099,0,ivory)
     g.mode=4;g.rod([d*.026,2.07,.293],[d*.244,2.117,.206],.042,.016,light);g.mode=12
   }
   for(let j=0;j<16;j++){
     const a=j*tau/16,pt=(r:number)=>vec(r*cos(a),1.982+r*sin(a),-.391)
     g.rod(pt(.594),pt(j%2?.887:1.168),.113,0,j%2?color:gold,5)
     g.mode=4;g.rod(pt(.684),pt(.921),.029,0,light,4);g.mode=12
   }
 }
 g.mode=0
}
