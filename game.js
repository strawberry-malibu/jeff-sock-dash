import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id),canvas=$('world')
const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.08,155)
const PI=Math.PI,rand=Math.random,clamp=T.MathUtils.clamp
scene.fog=new T.FogExp2(0xadeafa,.018)
const sky=document.createElement('canvas');sky.width=4;sky.height=512
const ctx=sky.getContext('2d'),grad=ctx.createLinearGradient(0,0,0,512)
grad.addColorStop(0,'#38baff');grad.addColorStop(.31,'#b5f3ff');grad.addColorStop(1,'#effaff')
ctx.fillStyle=grad;ctx.fillRect(0,0,4,512)
scene.background=new T.CanvasTexture(sky);scene.background.colorSpace=T.SRGBColorSpace
scene.add(new T.HemisphereLight(0xfffaff,0xfff3ef,1.78))
const sun=new T.DirectionalLight(0xfff7de,2.05);sun.position.set(-6,10,5);scene.add(sun)
const rim=new T.DirectionalLight(0xaaddff,1.35);rim.position.set(2,3,-8);scene.add(rim)
const white=0xfffdfa,ink=0x132747,blue=0x579ed1,red=0xf54445,yellow=0xffce26
const mats=new Map(),geos=new Map()
function geo(key,f){if(!geos.has(key))geos.set(key,f());return geos.get(key)}
function mat(col){if(col.isMaterial)return col
 if(!mats.has(col))mats.set(col,new T.MeshStandardMaterial({color:col,roughness:.77}));return mats.get(col)}
function at(parent,m,x=0,y=0,z=0){parent.add(m);m.position.set(x,y,z);return m}
const group=(p,...args)=>at(p,new T.Group(),...args)
function mesh(p,g,c,...pos){return at(p,new T.Mesh(g,mat(c)),...pos)}
function box(p,c,x,y,z,w,h,d,r=0){
 const m=mesh(p,r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,3,r)):geo('cube',()=>new T.BoxGeometry()),c,x,y,z)
 if(!r)m.scale.set(w,h,d);return m
}
function oval(p,c,x,y,z,w,h,d,quality=24){
 const m=mesh(p,geo('s'+quality,()=>new T.SphereGeometry(1,quality,quality/2)),c,x,y,z)
 m.scale.set(w,h,d);return m
}
function tube(p,c,pts,r){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),16,r,8,false),c)
}
function cone(p,c,x,y,z,r,h){return mesh(p,geo('cone'+[r,h],()=>new T.ConeGeometry(r,h,16)),c,x,y,z)}
function shape(p,c,points,depth,bevel){
 const path=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const g=new T.ExtrudeGeometry(path,{depth,bevelSegments:4,bevelSize:bevel,bevelThickness:bevel})
 g.translate(0,0,-depth/2);return mesh(p,g,c)
}
const shadowMat=new T.MeshBasicMaterial({color:0x562c4f,transparent:true,opacity:.25,depthWrite:false})
function shade(p,w,d,x=0,z=0){const m=mesh(p,geo('disc',()=>new T.CircleGeometry(1,32)),shadowMat,x,.018,z);m.rotation.x=-PI/2;m.scale.set(w,d,1);return m}
// A continuous, slightly pear-shaped body. UVs measure azimuth and height.
const actor=group(scene),body=group(actor),feet=[],arms=[],eyes=[]
const skin=0x80bbe5,finBlue=0x5f9cd5,belly=0xfff8dc
const face=document.createElement('canvas')
face.width=2048;face.height=1024
const paint=face.getContext('2d')
paint.scale(2,2);paint.translate(512,256)
function patch(d,color){const p=new Path2D(d);paint.fillStyle=color;paint.fill(p);return p}
function ellipse(x,y,w,h,col,rot=0){
 paint.fillStyle=col;paint.beginPath();paint.ellipse(x,y,w,h,rot,0,2*PI);paint.fill()
}
const ocean=paint.createLinearGradient(0,-256,0,215)
ocean.addColorStop(0,'#9ed6ef');ocean.addColorStop(.65,'#77b6e6');ocean.addColorStop(1,'#5496cf')
paint.fillStyle=ocean;paint.fillRect(-512,-256,1024,512)
patch('M -512 148 Q -340 146 -237 48 C -176 -22 -112 -10 -60 -25 Q 0 -49 60 -25 C 112 -10 176 -22 237 48 Q 340 146 512 148 L 512 256 H -512 Z','#fffdf1')
for(const s of [-1,1]){
 paint.save();paint.scale(s,1)
 for(let j=0;j<3;j++){
  const a=185+21*j
  patch('M '+a+' -45 q -12 36 14 64 q -14 -31 -14 -64','#386796')
 }
 ellipse(22,-50,3.3,6,'#335375',.35)
 ellipse(111,-18,24,12,'#ff98a6',-.09)
 for(let j=0;j<3;j++)ellipse(100+j*10,-18,1.8,5,'#ffdee0',.37)
 for(let j=0;j<3;j++)ellipse(323+j*42,-133+j*19,13,34-j*3,'#aedcf2',.3)
 paint.restore()
}
const grin=patch('M -74 -7 Q -76 -20 -56 -11 Q 0 2 56 -11 Q 76 -20 74 -7 C 64 45 40 88 0 88 C -40 88 -64 45 -74 -7','#302137')
paint.save();paint.clip(grin)
ellipse(0,82,52,44,'#ff7799')
ellipse(-12,50,15,5,'#ffb0bc',-.25)
for(const s of [-1,1]){
 paint.save();paint.scale(s,1)
 patch('M 25 -16 L 40 17 Q 43 22 47 17 L 61 -16 Z','#ffffff')
 patch('M 54 62 L 50 42 Q 49 37 44 42 L 32 70 Z','#fffdf1')
 paint.restore()
}
paint.restore()
paint.lineWidth=3;paint.strokeStyle='#28213a';paint.stroke(grin)
const tex=new T.CanvasTexture(face);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
const radius=v=>Math.pow(Math.max(0,1-v*v),.45)
function surface(a,v){
 const r=radius(v),front=Math.max(0,Math.cos(a))
 const nose=.21*Math.exp(-(((v-.12)/.32)**2))*front**5
 return [1.15*r*Math.sin(a)*(1-.046*v),1.18+.99*v,1.08*r*Math.cos(a)+nose-.05]
}
function sculpt(rows,cols,point){
 const g=new T.BufferGeometry(),verts=[],uv=[],idx=[]
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const a=(i/cols-.5)*PI*2,u=j/rows
  verts.push(...point(a,u));uv.push(i/cols,u)
  const n=j*(cols+1)+i
  if(i<cols&&j<rows)idx.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
 }
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 return g
}
const head=group(body,0,1.18,0)
const hull=sculpt(72,128,(a,u)=>surface(a,2*u-1))
mesh(head,hull,new T.MeshStandardMaterial({map:tex,roughness:.68}),0,-1.18,0)
const gleam=new T.MeshBasicMaterial({color:0xffffff})
const iris=new T.MeshStandardMaterial({color:0x101932,roughness:.24})
for(const sign of [-1,1]){
 const [x,y,z]=surface(sign*.567,.31)
 const eye=group(head,x,y-1.18,z)
 eye.rotation.y=sign*.74;eye.rotation.x=-.24
 oval(eye,iris,0,0,0,.153,.185,.086,32)
 oval(eye,gleam,-.038,.067,.078,.046,.049,.018)
 oval(eye,gleam,.052,-.036,.079,.019,.019,.009)
 eyes.push(eye)
 const arm=group(body,sign*.95,.94,-.02)
 oval(arm,skin,sign*.237,-.194,.03,.218,.456,.313,32).rotation.z=sign*.91
 arms.push(arm)
 for(const z of [-.51,.51]){
  const f=group(body,sign*.615,.43,z)
  oval(f,skin,0,-.118,.02,.301,.316,.377,32)
  for(let j=-1;j<=1;j++)oval(f,belly,j*.127,-.235,.323-Math.abs(j)*.034,.071,.076,.092)
  oval(f,0xffacb4,0,-.382,-.111,.138,.049,.135)
  feet.push(f)
 }
}
// Rounded fins taper to a curved tip, rather than a flat triangular plate.
function fin(parent,x,y,z,length,sweep,width,depth,c){
 const g=sculpt(26,32,(a,u)=>{
  const r=Math.sqrt(1-u*u)*(1-.67*u)
  return [Math.sin(a)*r*depth,length*u,Math.cos(a)*r*width-sweep*(u*.55+u*u*.45)]
 })
 const f=mesh(parent,g,c,x,y,z);return f
}
fin(head,0,.77,-.28,.83,.54,.62,.218,finBlue)
const tail=group(body,0,.88,-.87)
oval(tail,skin,0,-.02,-.393,.424,.378,.775,32)
const fluke=group(tail,0,-.04,-1.02)
fin(fluke,0,-.075,0,.92,.63,.345,.16,finBlue)
fin(fluke,0,.03,0,.56,-.65,.32,.158,finBlue).rotation.x=PI
// A tied sports scarf on the back, visible from the chase camera.
const scarf=group(body,0,1.03,-1.08)
for(const s of [-1,1]){
 tube(scarf,0xf44549,[[s*1.08,.015,.79],[s*.82,.015,.284],[s*.36,0,.028],[0,0,-.024]],.105)
 const ribbon=oval(scarf,0xf24549,s*.235,.025,-.164,.286,.155,.109)
 ribbon.rotation.z=s*.29
 oval(scarf,0xffb735,s*.384,.07,-.25,.045,.08,.025).rotation.z=s*.29
}
oval(scarf,0xffbb29,0,0,-.257,.133,.129,.081)
const playerShadow=shade(scene,1.18,.9)
function pose(t,run){
 const beat=Math.sin(t*(run?13:3.3)),bounce=beat*beat
 body.position.y=.018+bounce*(run?.12:.028)
 body.rotation.z=beat*(run?.065:.026)
 head.rotation.x=run?.055:-.23+.034*Math.sin(t*2.8)
 head.rotation.z=run?0:Math.sin(t*2.25)*.056
 const blink=Math.abs(t%3.73-2.8)
 for(const eye of eyes)eye.scale.y=.08+.92*clamp(blink/.105,0,1)
 tail.rotation.y=run?Math.sin(t*7)*.76:1.02+Math.sin(t*3)*.115
 tail.rotation.x=run?.08+bounce*.15:.05
 arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.16+beat*.21+(height>0?.78:0)))
 feet.forEach((f,i)=>{
  const q=beat*(i===0||i===3?1:-1)
  f.rotation.x=run?q*.95:-.13
  f.position.y=.43+(run?Math.max(0,q)*.14:0)
 })
}
// Scenery uses instanced geometry for the repeating stands, flags and trees.
function batch(src){
 const batches=new Map(),root=group(scene)
 src.updateMatrixWorld(true)
 src.traverse(m=>{
  if(!m.isMesh)return
  const k=m.geometry.uuid+m.material.uuid
  if(!batches.has(k))batches.set(k,[])
  batches.get(k).push(m)
 })
 for(const a of batches.values()){
  const m=new T.InstancedMesh(a[0].geometry,a[0].material,a.length)
  a.forEach((obj,i)=>m.setMatrixAt(i,obj.matrixWorld))
  root.add(m)
 }
 return root
}
const field=new T.Group()
box(field,0x62cb77,0,-.19,-30,180,.3,144)
box(field,0xe4654f,0,-.117,-30,10,.23,130)
for(let i=-1;i<=1;i++)box(field,i?0xe9614b:0xed7056,i*3.2,-.05,-30,3.2,.1,130)
for(let i=-1.5;i<=1.5;i++)box(field,white,i*3.2,.004,-30,.105,.012,130)
for(const s of [-1,1]){
 box(field,0x208ace,s*5.15,-.06,-30,.55,.12,130)
 box(field,white,s*5.45,.005,-30,.08,.02,130)
 for(let i=0;i<14;i++){
 const x=s*(14+rand()*41),z=-32-rand()*36
 box(field,0x7aadc9,x,1,z,4+rand()*4,6+rand()*11,6)
 oval(field,0x47b99f,x,0,z+10,7,4+rand()*3,7,12)
 }
}
// School building and clock tower at the end of the perspective.
const school=group(field,0,0,-54)
for(const s of [-1,1]){
 box(school,0xffd093,s*10,3,0,15,6,4)
 box(school,0x2262aa,s*10,6.2,0,15.5,.52,4.4)
 for(let i=0;i<8;i++)for(let j=0;j<3;j++)
  box(school,0x348bba,s*(3.8+1.8*i),1.1+j*1.92,2.04,1.19,1.25,.1)
}
box(school,0xff975e,0,4.6,1,5.6,9.2,4.5)
box(school,0x255889,0,9.24,1,6,.45,4.8)
box(school,0x255889,0,1.6,3.3,3,3.2,.2)
oval(school,ink,0,6.77,3.29,1.75,1.75,.12)
oval(school,white,0,6.77,3.39,1.57,1.57,.12)
box(school,ink,0,7.26,3.54,.15,1.03,.04)
box(school,ink,.38,6.77,3.54,.84,.15,.04)
const cloudMat=new T.MeshBasicMaterial({color:0xffffff})
for(let i=0;i<17;i++){
 const x=(rand()-.5)*125,y=7+rand()*13,z=-41-rand()*25
 for(let j=-1;j<=1;j++)oval(field,cloudMat,x+j*3,y+(!j?1:0),z,3.7,!j?2.4:1.3,2,16)
}
for(let i=-3;i<=3;i++)oval(field,0x53b398,i*8,-1,-69,12,6+rand()*5,10,12)
batch(field)
const course=new T.Group()
for(let j=0;j<10;j++){
 const z=-j*4
 for(const s of [-1,1]){
 box(course,j%2?0x49c86b:0x59d278,s*10,-.04,z,9,.06,4)
 box(course,white,s*4.51,.013,z,.55,.012,.095)
 box(course,white,s*1.6,.014,z,.36,.012,.093)
 box(course,0x237fbf,s*7.3,.46,z,.2,.96,4)
 box(course,white,s*7.3,.96,z,.24,.1,4)
 box(course,white,s*7.14,.47,z,.08,.84,.13)
 for(const dz of [-.35,.35]){
  const stripe=box(course,j%2?yellow:white,s*7.18,.46,z+dz,.08,.56,.22)
  stripe.rotation.x=.59
 }
 if(j%2===0){
  const x=s*6.28
  box(course,white,x,.065,z,.59,.14,.59)
  cone(course,0xff6223,x,.52,z,.275,.88)
  cone(course,white,x,.67,z,.179,.54)
  cone(course,0xff6223,x,.76,z,.117,.37)
 }
 if(j<5){
 for(let row=0;row<5;row++){
  box(course,0xd1e6e8,s*(9.4+row),.31*row,z,1.2,.64*row+.6,4)
  for(let k=0;k<4;k++){
   const x=s*(9.4+row),y=.63*row+.5
   box(course,[0x247ec8,0x33b9ed,0xffd135,0xf95556,0xfff4cc][(row+j*2)%5],x,y,z-1.5+k,.78,.5,.88)
  }
 }
 }else{
 const x=s*(9.7+j%2*2),h=3+rand()*2
 box(course,0x9a5e3c,x,h/2,z,.55,h,.55)
 oval(course,j%2?0x24ab68:0x65cc44,x,h,z,1.95,2.5,1.95,12)
 oval(course,0x86de52,x-.72,h+.72,z+.43,1.42,1.85,1.55,12)
 }
 if(j%3===1){
 const x=s*7.65
 box(course,white,x,2.3,z,.085,4.6,.085)
 const flag=shape(course,[yellow,red,0x098bed][(j-1)/3],[[0,0],[s*1.82,-.46],[0,-.96]],.025,0)
 flag.position.set(x,4.55,z)
 }
 if(j===2||j===7){
 const x=s*14.5
 box(course,0x507aa0,x,4.6,z,.28,9.2,.28)
 const lights=group(course,x,9.2,z);lights.rotation.y=-s*.5
 box(lights,0x365b7c,0,0,0,3.42,1.77,.3)
 for(let a=-2;a<=2;a++)for(const b of [-1,1])box(lights,0xfffacc,a*.64,b*.4,.19,.51,.58,.12)
 }
 }
}
// Repeat fine flecks along with the track markings.
const flecks=new T.BufferGeometry(),coords=[]
for(let i=0;i<4200;i++)coords.push((rand()-.5)*9.5,.012,2-rand()*40)
flecks.setAttribute('position',new T.Float32BufferAttribute(coords,3))
const rubber=new T.Points(flecks,new T.PointsMaterial({color:0xffdfb5,opacity:.2,transparent:true,size:.023,depthWrite:false}))
const sections=[batch(course)]
sections[0].add(rubber)
for(let j=1;j<3;j++){const m=sections[0].clone();m.position.z=-40*j;scene.add(m);sections.push(m)}
const sock=new T.Group()
const cloth=shape(sock,white,[[-.14,.61],[.33,.61],[.33,-.27],[.27,-.43],[.11,-.54],[-.51,-.54],[-.63,-.435],[-.63,-.25],[-.51,-.14],[-.14,-.14]],.22,.065)
box(sock,white,.095,.59,0,.65,.28,.405,.06)
for(const h of [.52,.65])box(sock,0x247be3,.095,h,0,.662,.065,.41,.026)
sock.rotation.z=-.23
const ball=new T.Group()
oval(ball,0xf87019,0,0,0,.65,.65,.65,32)
for(const rot of [[0,0,0],[0,PI/2,0],[PI/2,0,0]]){
 const seam=mesh(ball,geo('ring',()=>new T.TorusGeometry(.647,.021,6,48)),0x402337);seam.rotation.set(...rot)
}
for(const s of [-1,1]){
 const arc=[]
 for(let i=0;i<=36;i++){
  const t=i*PI/18,x=s*(.2+.25*Math.cos(t)**2),r=Math.sqrt(.65**2-x*x)
  arc.push([x,Math.sin(t)*r,Math.cos(t)*r])
 }
 tube(ball,0x402337,arc,.02)
}
ball.rotation.z=.34
const items=[],sparks=[]
const starMat=new T.MeshBasicMaterial({color:0xfff78b})
const ringMat=new T.MeshBasicMaterial({color:0xffdd33,transparent:true,opacity:.84})
function spawn(lane,z,danger=false){
 const root=group(scene,lane*3.2,0,z),model=(danger?ball:sock).clone()
 root.add(model);model.position.y=danger?.66:1.06
 shade(root,.59,.43)
 if(!danger){
  const halo=mesh(root,geo('halo',()=>new T.TorusGeometry(.58,.04,6,32)),ringMat,0,.052,0)
  halo.rotation.x=PI/2
  for(const s of [-1,1]){
   const star=group(model,s*.69,.32*s,.08)
   for(const i of [-1,1])box(star,starMat,0,0,0,i<0?.054:.24,i<0?.32:.05,.04)
  }
 }
 items.push({root,model,danger,lane})
}
let distance,far,route,lane,height,velocity,elapsed,collected,chain,stun,t=0,mode='home',best=0
try{best=Number(localStorage.getItem('jeff-best'))||0}catch{}
$('count').textContent=best+' 只'
function reset(){
 for(const item of items)scene.remove(item.root)
 for(const p of sparks)scene.remove(p.m)
 items.length=sparks.length=0
 distance=height=velocity=lane=elapsed=collected=chain=stun=0
 actor.position.set(0,0,0)
 spawn(-1,-3);spawn(1,-3,true);spawn(0,-7);spawn(1,-10);spawn(-1,-12,true)
 spawn(1,-14);spawn(0,-18,true);spawn(-1,-18);spawn(-1,-22);spawn(0,-26)
 route=0;far=-26;extend()
}
function extend(){
 while(far>-72){
  far-=8.5+elapsed*.035
  route=clamp(route+(rand()<.5?-1:1),-1,1)
  const other=[-1,0,1].filter(l=>l!==route)
  if(rand()<.5)other.reverse()
  spawn(route,far)
  if(rand()<.8)spawn(other[0],far,true)
  if(elapsed>22&&rand()<.42)spawn(other[1],far,true)
  if(rand()<.48)spawn(route,far-3.5)
 }
}
function resize(){
 cam.aspect=innerWidth/innerHeight
 cam.fov=cam.aspect<1?58:50
 const back=Math.max(8,4.05/(cam.aspect*Math.tan(cam.fov*PI/360)))
 cam.position.set(0,back*.48,back)
 cam.rotation.x=-(cam.fov===58?.275:.249)
 cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight,false)
}
addEventListener('resize',resize);resize()
let audio,enabled=false
function note(freq){
 if(!enabled||!audio)return
 const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime
 o.frequency.value=freq;g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(.016,now+.04);g.gain.exponentialRampToValueAtTime(.00001,now+.31)
 o.connect(g).connect(audio.destination);o.start();o.stop(now+.33)
}
$('sound').onclick=()=>{
 if(!audio&&window.AudioContext)audio=new AudioContext()
 enabled=!enabled;audio?.resume();$('sound').classList.toggle('off',!enabled)
 $('sound').setAttribute('aria-pressed',String(enabled));note(330)
}
const controls=document.querySelector('.controls'),touch=matchMedia('(pointer:coarse)')
function hud(){
 $('label').textContent='已收集'
 $('count').textContent=collected+' 只'
 $('seconds').textContent=Math.ceil(Math.max(0,60-elapsed))+' s'
 $('fill').style.width=Math.max(0,(60-elapsed)/60*100)+'%'
 $('fill').style.background=elapsed>50?'#f65f42':'#0ec89c'
 $('combo').hidden=chain<2
 $('combo').textContent=chain+' 连击！'
}
function play(fresh){
 previous=performance.now()
 if(fresh)reset()
 mode='play';$('overlay').hidden=$('intro').hidden=$('title').hidden=true
 $('clock').hidden=$('pause').hidden=false
 controls.hidden=!(touch.matches||innerWidth<760)
 hud()
}
function stop(end){
 if(mode!=='play')return
 mode=end?'end':'paused'
 $('overlay').hidden=false
 document.querySelector('h2').textContent=end?(collected>best?'刷新纪录！':'时间到！'):'中场休息'
 best=Math.max(best,end?collected:0)
 if(end)try{localStorage.setItem('jeff-best',best)}catch{}
 document.querySelector('article p').textContent=end?'杰夫收集了 '+collected+' 只白袜，凑成 '+Math.floor(collected/2)+' 双！\n最佳纪录　'+best+' 只':'已收集 '+collected+' 只白袜 · 剩余 '+Math.ceil(60-elapsed)+' 秒'
 $('resume').textContent=end?'再跑一局':'继续奔跑'
 $('again').textContent=end?'返回首页':'重新开始'
}
$('start').onclick=()=>play(true)
$('pause').onclick=()=>stop(false)
$('resume').onclick=()=>play(mode==='end')
$('again').onclick=()=>{
 if(mode==='paused')return play(true)
 mode='home';reset();$('overlay').hidden=$('clock').hidden=$('pause').hidden=controls.hidden=$('combo').hidden=true
 $('intro').hidden=$('title').hidden=false;$('count').textContent=best+' 只';$('label').textContent='最佳收集'
}
function input(dir){
 if(mode!=='play')return
 if(dir)lane=clamp(lane+dir,-1,1)
 else if(height===0){velocity=8.8;note(286)}
}
for(const [id,d] of [['left',-1],['right',1],['jump',0]])$(id).onclick=()=>input(d)
addEventListener('keydown',e=>{
 if(e.repeat)return
 const key=e.code
 if(['Space','ArrowLeft','ArrowRight','ArrowUp'].includes(key))e.preventDefault()
 if(key==='Escape'||key==='KeyP'){if(mode==='paused')play(false);else stop(false);return}
 if(mode!=='play'&&key==='Space'){play(mode!=='paused');return}
 if(['KeyA','ArrowLeft'].includes(key))input(-1)
 if(['KeyD','ArrowRight'].includes(key))input(1)
 if(['KeyW','Space','ArrowUp'].includes(key))input(0)
})
let startPos
canvas.onpointerdown=e=>{startPos=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)}
canvas.onpointerup=e=>{
 if(!startPos)return
 const dx=e.clientX-startPos[0],dy=e.clientY-startPos[1];startPos=null
 if(dy< -22&&Math.abs(dy)>Math.abs(dx))input(0)
 else if(Math.abs(dx)>20)input(Math.sign(dx))
 else input(Math.abs(e.clientX/innerWidth-.5)<.18?0:e.clientX<innerWidth/2?-1:1)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop(false)})
function hit(item){
 if(item.danger){
  if(stun>0||height>1.02)return
  chain=0;stun=1.12;note(115)
  $('flash').animate([{opacity:.85},{opacity:0}],480)
 }else{
  collected++;chain++;note([330,392,440,494,523][(chain-1)%5])
 }
 $('pop').textContent=item.danger?'哎哟！减速了':'白袜 +1'
 $('pop').animate([{opacity:0,transform:'translateY(12px) scale(.7)'},{opacity:1,offset:.2},{opacity:1,offset:.6},{opacity:0,transform:'translateY(-42px)'}],600)
 for(let j=0;j<12;j++){
 const m=mesh(scene,geo('spark',()=>new T.OctahedronGeometry(.1)),item.danger?red:starMat,actor.position.x,1,0)
 sparks.push({m,v:new T.Vector3(rand()*7-3.5,rand()*6,rand()*4-2),life:.54})
 }
}
function step(dt){
 if(mode==='paused'||mode==='end')return
 t+=dt
 const run=mode==='play'
 const speed=run?(8+elapsed*.104)*Math.min(1,.18+elapsed*.8)*(stun>0?.49:1):0,ds=speed*dt
 if(run){
  elapsed+=dt;stun=Math.max(0,stun-dt)
  distance+=ds;far+=ds;extend()
  actor.position.x=T.MathUtils.damp(actor.position.x,lane*3.2,14,dt)
  velocity-=23*dt;height=Math.max(0,height+velocity*dt)
  actor.position.y=height
  playerShadow.position.x=actor.position.x
  playerShadow.scale.set(1.13-height*.2,.87-height*.16,1)
  actor.visible=stun<=0||Math.floor(stun*12)%2===0
  actor.rotation.y=T.MathUtils.damp(actor.rotation.y,PI+(lane*3.2-actor.position.x)*.2,10,dt)
 }else{
  actor.rotation.y=.32+.067*Math.sin(t*1.6)
  actor.visible=true;playerShadow.position.x=0;playerShadow.scale.set(1.13,.87,1)
 }
 actor.scale.setScalar(run?.87:1.04)
 pose(t,run)
 sections.forEach((m,i)=>{m.position.z=(distance+80-i*40)%120-80})
 for(let i=items.length-1;i>=0;i--){
  const a=items[i],p=a.root.position
  p.z+=ds
  if(a.danger){a.model.rotation.x+=dt*(run?speed/.65:.38)}
  else{a.model.position.y=1.06+.13*Math.sin(t*3+p.x);a.model.rotation.y=.46*Math.sin(t*2+p.x)}
  if(run&&p.z>=-.86&&p.z<.8&&Math.abs(actor.position.x-p.x)<1.14){
   hit(a);scene.remove(a.root);items.splice(i,1)
  }else if(p.z>cam.position.z+2){scene.remove(a.root);items.splice(i,1)}
 }
 for(let i=sparks.length-1;i>=0;i--){
  const p=sparks[i];p.life-=dt;p.v.y-=12*dt;p.m.position.addScaledVector(p.v,dt)
  p.m.scale.setScalar(Math.max(0,p.life*2.2))
  if(p.life<=0){scene.remove(p.m);sparks.splice(i,1)}
 }
 if(run){hud();if(elapsed>=60)stop(true)}
}
reset()
let previous=performance.now()
function frame(now){
 let dt=Math.min((now-previous)/1000,1);previous=now
 while(dt>0){const slice=Math.min(dt,.025);step(slice);dt-=slice}
 renderer.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
