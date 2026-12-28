import {Mesh} from '@babylonjs/core/Meshes/mesh'
import {VertexBuffer} from '@babylonjs/core/Buffers/buffer'
import {Geometry} from '@babylonjs/core/Meshes/geometry'
import {BoundingInfo} from '@babylonjs/core/Culling/boundingInfo'
import {Vector3} from '@babylonjs/core/Maths/math.vector'
import {VertexData} from '@babylonjs/core/Meshes/mesh.vertexData'
import {ShaderMaterial} from '@babylonjs/core/Materials/shaderMaterial'
import type {Scene} from '@babylonjs/core/scene'
import {RawTexture} from '@babylonjs/core/Materials/Textures/rawTexture'
import {Texture} from '@babylonjs/core/Materials/Textures/texture'
import {Constants} from '@babylonjs/core/Engines/constants'
import '@babylonjs/core/Engines/Extensions/engine.rawTexture'

// The newest live clone is the next template. The scene may stay open
// while hundreds of weapon, dye and glow combinations are previewed.
export function rememberMesh<K>(templates:Map<K,Mesh>,key:K,mesh:Mesh){
 templates.set(key,mesh)
 mesh.onDisposeObservable.addOnce(disposed=>{
   if(templates.get(key)===disposed)templates.delete(key)
 })
}

export type P=[number,number,number]
export const {sin,cos,hypot,sqrt,PI,abs,max,min,pow,atan2,exp}=Math, tau=2*PI
export const clamp=(v:number,a=0,b=1)=>max(a,min(v,b))
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const smooth=(a:number,b:number,x:number)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
let seed=819
export function r(a=0,b=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return a+(b-a)*seed/4294967296}
export function pick<T>(list:T[]){return list[Math.floor(r(0,list.length))]}
export function add(a:P,b:P):P{return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
export function sub(a:P,b:P):P{return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
export function mul(a:P,k:number):P{return [a[0]*k,a[1]*k,a[2]*k]}
export function cross(a:P,b:P):P{return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
export function unit(a:P){return mul(a,1/(hypot(...a)||1))}
export function tone(n:number,f:number){return (clamp((n>>16)*f,0,255)<<16)|(clamp(((n>>8)&255)*f,0,255)<<8)|clamp((n&255)*f,0,255)}
export function blend(a:number,b:number,t:number){t=clamp(t);return (mix(a>>16,b>>16,t)<<16)|(mix((a>>8)&255,(b>>8)&255,t)<<8)|mix(a&255,b&255,t)}
export function vec(x:number,y:number,z:number):P{return [x,y,z]}

// Reuse a unit circle for tubes, tapered limbs and stacked rings.
const circles=new Map<number,Float64Array>()
function circle(n:number){
  let a=circles.get(n)
  if(!a){
    a=new Float64Array(2*n)
    for(let i=0;i<n;i++){a[i*2]=cos(tau*i/n);a[i*2+1]=sin(tau*i/n)}
    circles.set(n,a)
  }
  return a
}
// Single-threaded mesh construction. The scratch table holds indices
// into the current mesh only. Hash collisions never merge unequal vertices.
const recent=new Uint32Array(32768)
export class Geo{
  // Stage triangles contiguously. Upload indices only for meshes that
  // benefit from sharing vertices with identical shading attributes.
  private points:Float32Array
  private normals:Int8Array
  private colors:Uint8Array
  private count=0
  mode=0
  joint=-1
  constructor(triangles=256,private creature=false,readonly compact=false){
    this.points=new Float32Array(triangles*9)
    this.normals=new Int8Array(triangles*12)
    this.colors=new Uint8Array(triangles*12)
  }
  get pos(){return this.points.subarray(0,this.count*9)}
  private grow<T extends Float32Array|Int8Array|Uint8Array>(buffer:T){
    const Factory=buffer.constructor as new(n:number)=>T
    const out=new Factory(buffer.length*2)
    out.set(buffer)
    return out
  }
  tri(a:P,b:P,d:P,col:number,c2=col,c3=col){
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2]
    const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    const length=sqrt(nx*nx+ny*ny+nz*nz)
    if(!length)return
    const scale=1/length
    let j=this.count*9,k=this.count*12
    if(j===this.points.length){
      this.points=this.grow(this.points)
      this.normals=this.grow(this.normals)
      this.colors=this.grow(this.colors)
    }
    const p=this.points,n=this.normals,c=this.colors
    // Encode once per face, directly in the GPU format. Tags 0..31 are
    // props, 32..63 creatures and 64..95 scenery (marked during tiling).
    // For rigged figures, each of 14 joints uses a block of ten tags.
    let tag=this.mode+(this.creature?32:0)
    if(this.joint>=0){
      const mode=this.mode===0?0:this.mode===4?1:this.mode-10
      if(mode<0||mode>9||this.joint>=14)throw Error('Invalid character material')
      // Wild skeletons use the last material in each ten-tag block for
      // fur. The spare bytes 236..255 encode fire and steel on joints 0..9.
      if(this.creature){
        if(this.joint>11||mode!==0&&(this.joint>9||mode>2))throw Error('Invalid wild joint')
        tag=mode===0?105+10*this.joint:236+this.joint*2+mode-1
      }else tag=96+10*this.joint+mode
    }
    // Skin sections are shaded with analytic normals in the vertex shader.
    // A common placeholder lets adjacent rings reuse the same indices.
    const skin=this.mode===18
    const u8=skin?0:Math.round(nx*scale*127),v8=skin?0:Math.round(ny*scale*127),w8=skin?127:Math.round(nz*scale*127)
    for(let i=0;i<3;i++){
      const point=i===0?a:i===1?b:d,color=i===0?col:i===1?c2:c3
      p[j++]=point[0];p[j++]=point[1];p[j++]=point[2]
      n[k]=u8;n[k+1]=v8;n[k+2]=w8
      c[k++]=color>>16;c[k++]=color>>8;c[k++]=color;c[k++]=tag
    }
    this.count++
  }
  // Scenery tags 16..18 encode wind weights (root, midrib, tip).
  // Keeping the tag in the existing colour channel adds no vertex buffer.
  plant(a:P,b:P,c:P,base:number,mid:number,tip:number,u=2,v=2,w=2){
    const first=this.count*12
    this.tri(a,b,c,base,mid,tip)
    if(this.count*12===first)return
    this.colors[first+3]=16+u;this.colors[first+7]=16+v;this.colors[first+11]=16+w
  }
  // On continuous surfaces assign identical lighting to
  // neighbours before splitting tiles so the indexer can share their corners.
  smoothGrid(corners:Uint16Array,points:number){
    const n=this.normals,sums=new Int32Array(points*3)
    const start=this.count*3-corners.length
    if(start<0)throw Error('Missing terrain triangle')
    for(let i=0;i<corners.length;i++){
      const j=(i+start)*4,k=corners[i]*3
      sums[k]+=n[j];sums[k+1]+=n[j+1];sums[k+2]+=n[j+2]
    }
    for(let k=0;k<sums.length;k+=3){
      const x=sums[k],y=sums[k+1],z=sums[k+2],m=127/(sqrt(x*x+y*y+z*z)||1)
      sums[k]=Math.round(x*m);sums[k+1]=Math.round(y*m);sums[k+2]=Math.round(z*m)
    }
    for(let i=0;i<corners.length;i++){
      const j=(i+start)*4,k=corners[i]*3
      n[j]=sums[k];n[j+1]=sums[k+1];n[j+2]=sums[k+2]
    }
  }
  quad(a:P,b:P,d:P,e:P,c:number,top=c){
    this.tri(a,b,d,c,c,top);this.tri(d,e,a,top,top,c)
  }
  // Polygon profiles around the vertical axis, with optional taper, offsets and rough edges.
  ring(x:number,y:number,z:number,rx:number,rz:number,sides=8,rot=0,jitter=0){
    const arr:P[]=[],a=circle(sides),u=cos(rot),v=sin(rot)
    for(let i=0;i<sides;i++){
      const c=a[2*i],s=a[2*i+1],m=jitter?1+r(-jitter,jitter):1
      arr.push([x+(c*u-s*v)*rx*m,y,z+(c*v+s*u)*rz*m])
    }
    return arr
  }
  join(low:P[],high:P[],c:number,d=c,rand=0){
    for(let i=0;i<low.length;i++){
      let j=(i+1)%low.length,f=rand?1+r(-rand,rand):1
      this.quad(low[j],low[i],high[i],high[j],rand?tone(c,f):c,rand?tone(d,f):d)
    }
  }
  // Average only rings belonging to this shell. A rim or an engraving
  // next to the shell retains its own sharp normal, even at shared points.
  shell(rows:P[][],colors:number[]){
    const n=rows[0].length,start=this.count
    const corners=new Uint16Array((rows.length-1)*n*6)
    let k=0
    for(let i=1;i<rows.length;i++){
      this.join(rows[i-1],rows[i],colors[i-1],colors[i])
      for(let j=0;j<n;j++){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
        corners[k++]=b;corners[k++]=a;corners[k++]=a+n
        corners[k++]=a+n;corners[k++]=b+n;corners[k++]=b
      }
    }
    // A pinched tip can have an omitted degenerate face.
    if((this.count-start)*3===k)this.smoothGrid(corners,n*rows.length)
  }
  // A decorative band wraps an existing solid. Skip the two hidden triangle fans.
  band(x:number,y:number,z:number,bottom:number,top:number,h:number,c:number,n=10,ratio=1){
    this.tube(x,y,z,bottom,top,h,c,n,ratio,0,c,false)
  }
  tube(x:number,y:number,z:number,bottom:number,top:number,h:number,c:number,n=10,ratio=1,rot=0,c2=c,caps=true){
    if(this.compact&&n>6)n=max(6,Math.round(n*.68))
    const l=this.ring(x,y,z,bottom,bottom*ratio,n,rot),u=this.ring(x,y+h,z,top,top*ratio,n,rot)
    const start=this.count
    this.join(l,u,c,c2)
    if(n>=5&&h&&bottom&&top&&ratio){
      const slope=(bottom-top)/h
      this.curve(start,x,y,z,1,-slope*slope,1/(ratio*ratio),slope*bottom)
    }
    if(caps)for(let i=1;i<n-1;i++){
      if(top)this.tri(u[0],u[i+1],u[i],c2)
      if(bottom)this.tri(l[0],l[i],l[i+1],c)
    }
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,c:number,rot=0){
    const u=cos(rot),v=sin(rot)
    const a=([-1,1,1,-1]).map((s,i)=>{let t=i<2?-1:1;return vec(x+(s*w*u+t*d*v)*.5,y-h*.5,z+(t*d*u-s*w*v)*.5)})
    const b=a.map(p=>add(p,[0,h,0]))
    this.join(a,b,c);this.quad(b[3],b[2],b[1],b[0],c);this.quad(a[0],a[1],a[2],a[3],c)
  }
  rod(a:P,b:P,ra:number,rb:number,c:number,n=6,caps=true){
    // Tiny trim does not need closed ends buried inside the parent plate.
    if(this.compact){
      const size=max(ra,rb)
      if(size<.012)caps=false
      if(n>4)n=size<.024?4:max(5,Math.round(n*.68))
    }
    const delta=sub(b,a)
    let dir=unit(delta),u=unit(cross(dir,abs(dir[2])<.9?[0,0,1]:[0,1,0])),v=cross(u,dir)
    if(this.compact&&max(ra,rb)<.005){
      // A single tapered ribbon on the visible surface of the garment.
      const across=u
      this.quad(add(a,mul(across,ra)),add(a,mul(across,-ra)),add(b,mul(across,-rb)),add(b,mul(across,rb)),c)
      return
    }
    const low:P[]=[],up:P[]=[],angles=circle(n)
    for(let i=0;i<n;i++){
      const co=angles[2*i],si=angles[2*i+1],x=u[0]*co+v[0]*si,y=u[1]*co+v[1]*si,z=u[2]*co+v[2]*si
      low.push([a[0]+x*ra,a[1]+y*ra,a[2]+z*ra]);up.push([b[0]+x*rb,b[1]+y*rb,b[2]+z*rb])
    }
    const start=this.count
    this.join(low,up,c)
    // Share normals along a round tapered shaft. The six corners per side
    // are emitted in the order next, current, current, current, next, next.
    // End caps keep their own normals. A pointed tip may skip triangles.
    if(n>=4&&this.count-start===2*n){
      const slope=(ra-rb)/sqrt(delta[0]**2+delta[1]**2+delta[2]**2)
      const scale=127/sqrt(1+slope*slope),out=this.normals
      for(let i=0;i<n;i++){
        const co=angles[2*i],si=angles[2*i+1]
        const base=(start*12+24*i),prev=i?base-24:base+(n-1)*24
        for(let j=0;j<3;j++){
          const value=Math.round(scale*(u[j]*co+v[j]*si+dir[j]*slope))
          out[base+4+j]=out[base+8+j]=out[base+12+j]=out[prev+j]=out[prev+16+j]=out[prev+20+j]=value
        }
      }
    }
    if(!caps)return
    for(let i=1;i<n-1;i++){if(rb)this.tri(up[0],up[i+1],up[i],c);if(ra)this.tri(low[0],low[i],low[i+1],c)}
  }
  // A diagonal gradient covers both ellipsoids and tapered shafts. Keep
  // the hot loop scalar instead of allocating a normal tuple per vertex.
  private curve(start:number,cx:number,cy:number,cz:number,sx:number,sy:number,sz:number,bias=0){
    const p=this.points,n=this.normals
    for(let i=start*3;i<this.count*3;i++){
      const j=3*i,k=4*i
      const x=(p[j]-cx)*sx,y=(p[j+1]-cy)*sy+bias,z=(p[j+2]-cz)*sz,m=127/(sqrt(x*x+y*y+z*z)||1)
      n[k]=Math.round(x*m);n[k+1]=Math.round(y*m);n[k+2]=Math.round(z*m)
    }
  }
  ball(x:number,y:number,z:number,sx:number,sy:number,sz:number,c:number,n=8,m=5,jitter=0,c2=c,upperOnly=false,soft=false){
    // Keep random draws and partial domes identical to the full mesh.
    if(this.compact&&!jitter&&!upperOnly){
      if(n>5)n=max(5,Math.round(n*.68))
      if(m>3)m=max(3,Math.round(m*.72))
    }
    const start=this.count
    let prev:P[]=[]
    for(let k=0;k<=m;k++){
      let a=k/m*PI-PI/2
      // Use the exact same point for all triangles at a pole. cos(π/2)
      // leaves a small residue that otherwise defeats vertex sharing.
      const radius=k===0||k===m?0:cos(a)
      const ring=this.ring(x,y+sin(a)*sy,z,sx*radius,sz*radius,n,k%2*PI/n,jitter)
      if(jitter)for(let p of ring)p[1]+=r(-1,1)*jitter*sy*cos(a)
      const t=blend(c,c2,(k-.5)/m),f=jitter*.44
      const gradient=(soft||!jitter&&n>=4)&&c!==c2&&k>0
      const low=gradient?blend(c,c2,(k-1)/m):t,high=gradient?blend(c,c2,k/m):t
      if(k)for(let i=0;i<n;i++){
        const j=(i+1)%n, next=k%2?i:j, last=k%2?j:i
        if(k>1){
          if(soft&&f)r()
          const shade=f&&!soft?tone(t,r(1-f,1+f)):low
          this.tri(prev[j],prev[i],ring[next],shade,shade,gradient?high:shade)
        }
        if(k<m){
          if(soft&&f)r()
          const shade=f&&!soft?tone(t,r(1-f,1+f)):high
          if(!upperOnly||k>1)this.tri(prev[last],ring[i],ring[j],gradient?low:shade,shade,shade)
        }
      }
      prev=ring
    }
    // Analytic ellipsoid normals remove ridges on skin and polished metal.
    // For distant rocks and shrubs, share vertices along rough rings.
    // Still draw the per-face random samples to preserve seeded scenery.
    if((soft||!jitter&&n>=4)&&sx&&sy&&sz){
      this.curve(start,x,y,z,1/(sx*sx),1/(sy*sy),1/(sz*sz))
    }
  }
  tiles(name:string,s:Scene,mat:ShaderMaterial,size=13,section=Infinity,centerX=false){
    // Link triangles in submission order, then pack one tile at a time.
    // The full region never needs a second set of staging buffers.
    const tiles=new Map<number,{count:number,first:number,end:number}>(),p=this.pos
    const next=new Int32Array(this.count)
    const stride=size*3
    for(let i=0,t=0;i<p.length;i+=9,t++){
      const x=Math.floor((p[i]+p[i+3]+p[i+6])/stride+(centerX?.5:0))
      const z=Math.floor((p[i+2]+p[i+5]+p[i+8])/stride)
      const key=i>=section?10000+x*128+z:name==='Аурелия'?x*128+z:x< -7||x>4||Math.abs(z)>3?20000+Math.sign(x)*128+Math.sign(z):x*128+z
      const tile=tiles.get(key)
      if(tile){next[tile.end]=t;tile.end=t;tile.count++}
      else tiles.set(key,{count:1,first:t,end:t})
    }
    // Copy the four bytes of each normal and colour in a single operation.
    const sourceN=new Uint32Array(this.normals.buffer),sourceC=new Uint32Array(this.colors.buffer)
    const parts:Mesh[]=[]
    for(const [key,{first,count}] of tiles){
      const pos=new Float32Array(count*9),normals=new Int8Array(count*12),colors=new Uint8Array(count*12)
      const tileN=new Uint32Array(normals.buffer),tileC=new Uint32Array(colors.buffer)
      for(let t=first,out=0;out<count;out++,t=next[t]){
        for(let j=0;j<3;j++){
          const a=t*9+j*3,b=out*9+j*3,c=t*3+j,d=out*3+j
          pos[b]=p[a];pos[b+1]=p[a+1];pos[b+2]=p[a+2]
          tileN[d]=sourceN[c];tileC[d]=sourceC[c]
          colors[4*d+3]+=64
        }
      }
      const suffix=key>18000?'rim'+key:key>8000?'garden'+key:key
      const m=this.mesh(name+suffix,s,mat,pos,normals,colors)
      m.freezeWorldMatrix();parts.push(m)
    }
    this.count=0
    return parts
  }
  private mesh(name:string,s:Scene,mat:ShaderMaterial,positions:Float32Array,normals:Int8Array,colors:Uint8Array){
    const mesh=new Mesh(name,s),v=new VertexData()
    // Quads, fans and bevels often repeat the last few vertices. Keep a seam
    // wherever a normal, colour, material or joint differs, even at the same point.
    const count=positions.length/3
    // Tiled scenery uses a fixed grid of 1/256 m, rigged figures 1/16384 m.
    // Flags are per mesh. Distant outliers can retain full precision.
    let scale=colors[3]>=96?16384:colors[3]>=64?256:0
    if(scale===256&&(name.startsWith('Купола Солары')||name.startsWith('Глубины Нерея')||name.startsWith('Замок Астрагора')||name.startsWith('Шпиль Малрика')||name.startsWith('Роща Хосико')||name.startsWith('Аббатство Ауреля')||name.startsWith('Озеро Альвара')||name.startsWith('Сады Витры')||name.startsWith('Порт Керна'))){
      // Keep the outer districts on the same millimetre grid
      // as the capital even beyond ±128 metres.
      const origin=name.startsWith('Порт Керна')?346:name.startsWith('Сады Витры')?-298:name.startsWith('Озеро Альвара')?298:name.startsWith('Аббатство Ауреля')?-250:name.startsWith('Роща Хосико')?250:positions[0]<0?-128:128
      for(let j=0;j<positions.length;j+=3)positions[j]-=origin
      mesh.position.x=origin
    }
    if(scale===256){
      for(let i=0;i<positions.length;i++)if(abs(positions[i])>=127.99){
        for(let j=3;j<colors.length;j+=4)colors[j]-=64
        scale=0;break
      }
    }
    const stride=scale?12:18
    // The grass is made of independent, flat-shaded blades. Their corners
    // are unique, so omit the transient index buffer and hash pass.
    if(count>=96&&!name.startsWith('Луг')){
      const ids=new Uint16Array(count)
      const n=new Uint32Array(normals.buffer,normals.byteOffset,count)
      const c=new Uint32Array(colors.buffer,colors.byteOffset,count)
      const bits=new Uint32Array(positions.buffer,positions.byteOffset,count*3)
      const mask=count<768?2047:count<8192?16383:32767
      recent.fill(0,0,mask+1)
      let used=0
      for(let i=0;i<count;i++){
        const a=i*3
        const h=Math.imul(bits[a],73)^Math.imul(bits[a+1],127)^bits[a+2]^n[i]^c[i]
        const slot=Math.imul(h^(h>>>16),0x9e3779b1)>>>17&mask
        const j=recent[slot]-1,b=j*3
        if(j>=0&&n[i]===n[j]&&c[i]===c[j]&&positions[a]===positions[b]&&positions[a+1]===positions[b+1]&&positions[a+2]===positions[b+2]){
          ids[i]=ids[j]
        }else{
          if(used===65535){used++;break}
          ids[i]=used++
          recent[slot]=i+1
        }
      }
      // The 16-bit index buffer also costs memory. Keep scattered triangles
      // unindexed when the complete upload would not shrink by at least 5%.
      if(used<=65535&&used*stride+count*2<=count*stride*.95){
        let next=0
        for(let i=0;i<count;i++)if(ids[i]===next){
          const a=i*3,b=next*3
          positions[b]=positions[a];positions[b+1]=positions[a+1];positions[b+2]=positions[a+2]
          n[next]=n[i];c[next]=c[i];next++
        }
        positions=positions.subarray(0,used*3)
        normals=normals.subarray(0,used*4)
        colors=colors.subarray(0,used*4)
        v.indices=ids
      }
    }
    // A standalone tile already owns its arrays. Trim compacted buffers
    // and detach temporary ranges before the builder reuses its memory.
    if(positions.buffer===this.points.buffer||positions.byteLength!==positions.buffer.byteLength){
      if(!scale)positions=positions.slice()
      colors=colors.slice()
    }
    if(scale){
      const packed=new Int16Array(positions.length)
      let lx=Infinity,ly=Infinity,lz=Infinity,hx=-Infinity,hy=-Infinity,hz=-Infinity
      for(let i=0;i<positions.length;i+=3){
        const x=Math.round(positions[i]*scale),y=Math.round(positions[i+1]*scale),z=Math.round(positions[i+2]*scale)
        packed[i]=x;packed[i+1]=y;packed[i+2]=z
        lx=min(lx,x);ly=min(ly,y);lz=min(lz,z)
        hx=max(hx,x);hy=max(hy,y);hz=max(hz,z)
      }
      if(min(lx,ly,lz)<-32767||max(hx,hy,hz)>32767)throw Error('Vertex out of bounds '+name)
      // Bounds must stay in metres even though the attribute is normalized.
      const geo=new Geometry(Geometry.RandomId(),s)
      geo.useBoundingInfoFromGeometry=true
      geo._boundingInfo=new BoundingInfo(new Vector3(lx/scale,ly/scale,lz/scale),new Vector3(hx/scale,hy/scale,hz/scale))
      const options={size:3,stride:6,useBytes:true,normalized:true,type:VertexBuffer.SHORT}
      geo.setVerticesBuffer(new VertexBuffer(s.getEngine(),packed,'position',options),packed.length/3)
      geo.applyToMesh(mesh)
      if(v.indices)geo.setIndices(v.indices)
    }else{
      v.positions=positions
      v.applyToMesh(mesh)
    }
    const opts={normalized:true,stride:4,useBytes:true}
    // Fold the unit sphere onto a square after smoothing and indexing.
    // Two signed bytes preserve the back hemisphere and need no padding.
    const faces=new Uint32Array(normals.buffer,normals.byteOffset,normals.length>>2)
    const oct=new Int8Array(faces.length*2)
    // Flat faces, especially the meadow, reuse the previous direction.
    let octX=0,octY=0
    for(let i=0;i<faces.length;i++){
      if(!i||faces[i]!==faces[i-1]){
        const j=4*i,x=normals[j],y=normals[j+1],z=normals[j+2]
        const k=127/(abs(x)+abs(y)+abs(z)||1)
        octX=Math.round(z<0?(127-abs(y)*k)*(x<0?-1:1):x*k)
        octY=Math.round(z<0?(127-abs(x)*k)*(y<0?-1:1):y*k)
      }
      oct[i*2]=octX;oct[i*2+1]=octY
    }
    mesh.setVerticesBuffer(new VertexBuffer(s.getEngine(),oct,'normal',{normalized:true,stride:2,useBytes:true,size:2,type:VertexBuffer.BYTE}))
    mesh.setVerticesBuffer(new VertexBuffer(s.getEngine(),colors,'color',{...opts,size:4,type:VertexBuffer.UNSIGNED_BYTE}))
    mesh.isUnIndexed=!v.indices;mesh.material=mat;mesh.isPickable=false
    return mesh
  }
  make(name:string,s:Scene,mat:ShaderMaterial){
    const mesh=this.mesh(name,s,mat,this.points.subarray(0,this.count*9),this.normals.subarray(0,this.count*12),this.colors.subarray(0,this.count*12))
    this.count=0
    return mesh
  }
}
// Orthographic height map of the fixed scenery as seen from the sun.
// One shared depth texture for the valley and its adjoining gardens. Keep
// a reference to the uploaded bytes only until the second area arrives.
export type ShadowLayer={texture?:RawTexture,bytes?:Uint8Array}
export function bake(geo:Geo,s:Scene,n=1536,span=144,dx=12,dz=-6,layer?:ShadowLayer){
 // Quantize before the depth comparison. The encoding is monotone, so
 // the maximum in 16 bits is identical to quantizing the nearest face.
 const raw=new Uint16Array(n*n),p=geo.pos
 const u=(i:number)=>((p[i]+p[i+1]*.73+dx)/span+.5)*n-.5
 const v=(i:number)=>((p[i+2]+p[i+1]*.43+dz)/span+.5)*n-.5
 for(let i=0;i<p.length;i+=9){
  let x=u(i),y=v(i),a=u(i+3)-x,b=v(i+3)-y,d=u(i+6)-x,e=v(i+6)-y
  const area=a*e-b*d;if(abs(area)<.001)continue
  const left=Math.max(0,Math.ceil(x+Math.min(0,a,d))),right=Math.floor(Math.min(n-1,x+Math.max(0,a,d)))
  if(left>right)continue
  const top=Math.max(0,Math.ceil(y+Math.min(0,b,e))),bottom=Math.min(n-1,y+Math.max(0,b,e))
  if(top>bottom)continue
  const fStep=e/area,tStep=-b/area,x0=left-x
  const start=p[i+1],dh1=p[i+4]-start,dh2=p[i+7]-start
  for(let j=top;j<=bottom;j++){
   let f=(x0*e-(j-y)*d)/area,t=((j-y)*a-x0*b)/area
   const row=j*n
   for(let k=left;k<=right;k++,f+=fStep,t+=tStep){
    if(f<0||t<0||f+t>1)continue
    const code=((Math.fround(start+dh1*f+dh2*t)+10)*1023.984375+.5)|0
    if(code>raw[row+k])raw[row+k]=min(65535,code)
   }
  }
 }
 // The shader reads only RG. Keep a portable RGBA fallback for WebGL 1.
 const pair=s.getEngine().version>=2
 const bytes=pair?new Uint8Array(raw.buffer):new Uint8Array(n*n*4)
 const prev=layer?.bytes
 for(let i=0;i<raw.length;i++){
   const j=i*(pair?2:4)
   const val=prev?max(raw[i],(prev[j]<<8)|prev[j+1]):raw[i]
   bytes[j]=val>>8;bytes[j+1]=val&255
   if(!pair)bytes[j+3]=255
 }
 if(layer?.texture){
   layer.texture.update(bytes)
   layer.bytes=undefined
   return layer.texture
 }
 const texture=new RawTexture(bytes,n,n,pair?Constants.TEXTUREFORMAT_RG:Constants.TEXTUREFORMAT_RGBA,s,false,false,Texture.NEAREST_SAMPLINGMODE,Constants.TEXTURETYPE_UNSIGNED_BYTE)
 if(layer){layer.texture=texture;layer.bytes=bytes}
 return texture
}
