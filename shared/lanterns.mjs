// Fixed save bits run south to north, west before east. The contact is on
// the deck inside each parapet, never inside the collision volume of a post.
export const lanterns=[
 {name:'Рассвет',x:-2.35,z:-6.5,color:0xff7c39,edge:0xffec94},
 {name:'Роса',x:2.35,z:-6.5,color:0x28d9e8,edge:0xc2ffff},
 {name:'Вереск',x:-2.35,z:3,color:0xc07bff,edge:0xffdfff},
 {name:'Лист',x:2.35,z:3,color:0x47ee92,edge:0xe1ff97},
 {name:'Закат',x:-2.35,z:12.5,color:0xff5478,edge:0xffcd93},
 {name:'Полночь',x:2.35,z:12.5,color:0x648aff,edge:0xbaedff}
].map((lamp,index)=>({...lamp,index,pad:Math.sign(lamp.x)*1.38}))
export const allLights=(1<<lanterns.length)-1
export const bridgePrize={coins:30,ore:2}
export function lanternMask(p){
 const mask=p?.lanterns
 return Number.isInteger(mask)&&mask>=0&&mask<=allLights?mask:0
}
export function lightCount(mask){
 let n=0
 for(let bits=mask&allLights;bits;bits&=bits-1)n++
 return n
}
export function bridgeLight(x,z,mask){
 if(mask===allLights||x< -2.35||x>2.35||z< -7.6||z>13.6)return -1
 const i=(z< -1.75?0:z<7.75?2:4)+(x>0?1:0)
 const q=lanterns[i]
 return !(mask&(1<<i))&&(x-q.pad)**2+(z-q.z)**2<=1.05**2?i:-1
}
