import {Geo,PI,abs,add,blend,cos,cross,mul,sin,sub,tone,unit,vec,type P} from './geo'
import type {palette} from './regalia'

type Colors=ReturnType<typeof palette>

// Use the same spine at both detail levels. Full detail rounds the
// corners of the guide with the midpoints of a Catmull-Rom spline.
export function tress(g:Geo,guide:P[],width:number,color:number){
 const path:P[]=[],last=guide.length-1
 for(let i=0;i<last;i++){
   path.push(guide[i])
   if(!g.compact&&width>=.016){
     const inner=mul(add(guide[i],guide[i+1]),9)
     path.push(mul(sub(inner,add(guide[Math.max(0,i-1)],guide[Math.min(last,i+2)])),1/16))
   }
 }
 path.push(guide[last])
 const n=g.compact||width<.016?4:6,rows:P[][]=[],tones:number[]=[]
 let across:P=[1,0,0]
 for(let j=0;j<path.length;j++){
   const t=j/(path.length-1),q=path[j]
   const tangent=unit(sub(path[Math.min(j+1,path.length-1)],path[Math.max(0,j-1)]))
   let normal=unit(cross(across,tangent))
   if(normal[0]===0&&normal[1]===0&&normal[2]===0)normal=unit(cross([0,1,0],tangent))
   across=unit(cross(tangent,normal))
   const w=width*(.59+.49*sin(PI*Math.sqrt(t)))*(1-.97*t**3)
   const row:P[]=[]
   for(let i=0;i<n;i++){
     const a=2*PI*i/n+.48*t
     row.push(add(q,add(mul(across,w*cos(a)),mul(normal,.58*w*sin(a)))))
   }
   rows.push(row)
   tones.push(tone(color,.63+.35*Math.sqrt(t)+.1*sin(PI*t)))
 }
 g.shell(rows,tones)
}

// Curved steel over a dark padded collar. Cut down the front edge under
// the chin and raise the back to protect the neck as the head turns.
export function gorget(g:Geo,p:Colors){
 const n=g.compact?12:22
 g.mode=13
 g.tube(0,.526,0,.109,.081,.11,p.cloth,n,.93,0,tone(p.cloth,.68),false)
 const row=(height:number,rx:number,rz:number)=>{
   const ring=g.ring(0,height,0,rx,rz,n)
   for(const v of ring)v[1]-=.033*v[2]/rz+.018*(1-abs(v[0])/rx)
   return ring
 }
 g.mode=12
 const dark=tone(p.base,.37)
 g.shell([row(.51,.185,.16),row(.555,.145,.128),row(.591,.114,.112),row(.626,.112,.107)],[dark,p.base,tone(p.base,.56),p.base])
 g.join(row(.614,.114,.109),row(.626,.115,.11),p.gold,p.trim)
 g.join(row(.626,.115,.11),row(.626,.081,.081),p.gold,dark)
 if(g.compact)return
 for(const d of [-1,1])for(let i=0;i<3;i++){
   const a=.43+i*.42
   g.ball(d*.116*sin(a),.585-.034*cos(a),.115*cos(a),.004,.004,.004,p.gold,5,3)
 }
}

// Each lame follows its own thigh, including lunges and the death pose.
export function tasset(g:Geo,p:Colors,side:number){
 g.mode=12
 const dark=tone(p.base,.47),edge=blend(p.gold,p.trim,.29)
 for(let row=0;row<3;row++){
   const point=(t:number,u:number)=>{
     const a=t*1.94-.27,spread=.126+row*.007+u*.012
     return vec(side*spread*cos(a),-.042-.063*row-u*(.061+.04*sin(PI*t)),spread*sin(a)+.008)
   }
   const n=g.compact?4:7
   for(let j=0;j<n;j++){
     const a=j/n,b=(j+1)/n
     g.quad(point(a,0),point(b,0),point(b,.9),point(a,.9),dark,p.base)
     g.quad(point(a,.9),point(b,.9),point(b,1),point(a,1),edge,p.gold)
   }
   if(!g.compact)for(const t of [.18,.82])g.ball(...point(t,.71),.006,.006,.006,p.trim,6,3)
 }
}
