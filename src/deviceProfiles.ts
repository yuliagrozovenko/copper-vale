import {devices} from '../shared/tide.mjs'

// One source of truth for the material, rhythm and shape of each response.
// Slot order is the order in which the contract asks the hero to use them.
// A name is not an identifier. For example, «Луна» can be a lily or a shell.
const colors={
 fire:[0xff7936,0xffb841,0xff5135],
 water:[0x30cffa,0x52ead2,0x779fff],
 wind:[0x91f1ff,0xd1e8ff,0x7ab5ff],
 gear:[0xf5bd69,0xb7dcfb,0xff904d],
 chime:[0xc492ff,0x909aff,0xffa4ed],
 bloom:[0x83de7b,0xff9ec2,0xb3f79c],
 light:[0xffdd85,0x80eaff,0xffb0ef],
 stone:[0xb6b8eb,0xb69bd4,0xe4c498]
}
export type DeviceFamily=keyof typeof colors
const familyByQuest:Record<number,DeviceFamily|DeviceFamily[]>={
 1:'fire',3:'water',7:'light',9:'light',13:'water',15:'light',
 19:'fire',21:['chime','chime','bloom'],25:'bloom',27:'chime',31:'fire',33:'gear',
 37:'light',39:'chime',43:'gear',45:'gear',49:'stone',51:'stone',
 55:'light',57:'chime',61:'wind',63:['stone','bloom','light'],67:'bloom',
 69:['gear','wind','fire'],73:'light',75:'wind',79:'stone',81:'chime',
 85:'wind',87:['wind','water','water'],91:'fire',93:'bloom',97:'fire',99:'water',
 103:['wind','fire'],105:['gear','water','water'],109:'chime',111:'bloom',
 115:'fire',117:'chime',121:['water','bloom'],123:'light',127:'fire',
 129:['wind','water','chime'],133:'gear',135:'light',139:'light',141:'chime',
 145:'gear',147:'fire',151:'fire',153:['gear','fire','stone'],157:'bloom',
 159:'chime',163:'stone',165:'chime',169:'wind',171:'light',175:'light',
 177:'water',181:'wind',183:'gear'
}
// Respect explicit colours in the quest text even on two devices of the same type.
const tints:Record<number,number[]>={
 49:[0xff6047,0x649bff],55:[0x52edd9,0xff96cd],73:[0xff634a,0x68ec97],
 79:[0xffc75c,0xd0e9fb],163:[0xffb34e,0x67c6ff],175:[0xff5d8b,0xffd66f]
}
const byQuest=new Map<number,number[]>()
export const deviceProfiles=devices.map(({quest},index)=>{
 let row=byQuest.get(quest)
 if(!row){row=[];byQuest.set(quest,row)}
 const slot=row.length,group=familyByQuest[quest]
 row.push(index)
 const family=Array.isArray(group)?group[slot]:group
 if(!family)throw Error('Missing device profile '+quest+' / '+slot)
 // Stable across insertions in other quests. A full cycle is over 65k slots.
 const seed=1+((quest*8+slot)*7919)%65535
 const color=tints[quest]?.[slot]??colors[family][(quest+slot)%3]
 return {family,color,seed,slot,accent:(95+seed%141)/1000,pulse:(3400+seed%1601)/1000}
})
export type DeviceProfile=typeof deviceProfiles[number]
export function deviceIndex(quest:number,x:number,z:number){
 const group=byQuest.get(quest)
 if(group)for(const i of group)if(devices[i].x===x&&devices[i].z===z)return i
 return -1
}
