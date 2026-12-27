window.projectDemos = function (canvas) {
 const c = canvas.getContext('2d')
 if (!c) return
const TAU=Math.PI*2,{cos,sin,pow,sqrt,abs}=Math,cream='#faf8ed',dark='#242321',sea='#00766b',amber='#bd571c',blue='#29598d'
const mix=(a,b,t)=>a+(b-a)*t,unit=x=>x-Math.floor(x),smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const fade=x=>smooth(x*6)*smooth((1-x)*6)
function disk(x,y,r,color,a=1){
 c.globalAlpha=a;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
function glow(x,y,r,color,a=1){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');disk(x,y,r,g,a)
}
function label(s,x,y,z,color=dark,bold=600){
 c.globalAlpha=1;c.fillStyle=color;c.font=bold+' '+z+'px Arial';c.textAlign='center';c.fillText(s,x,y)
}
function line(fn,color,w,a){
 c.globalAlpha=a;c.beginPath()
 for(let i=0;i<=72;i++){let [x,y]=fn(i/72);c.lineTo(x,y)}
 c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
function spark(fn,t,color,scale=1){
 let [x,y]=fn(t),a=fade(t)
 for(let k=1;k<21;k++){let [u,v]=fn(Math.max(0,t-k*.004));disk(u,v,(4-k*.17)*scale,color,a*(1-k/21)*.5)}
 glow(x,y,24*scale,color,.45*a);disk(x,y,6*scale,color,a);disk(x,y,3*scale,'#ffffff',a)
}
function glyph(x,y,i,col,a,s){
 c.save();c.translate(x,y);c.scale(s,s);glow(0,0,49,col,.22*a);disk(0,0,27,cream,a);c.strokeStyle=col;c.globalAlpha=a;c.lineWidth=1.5;c.stroke()
 c.lineWidth=3;c.lineJoin='round'
 c.stroke(new Path2D(['M-3 -4l7 -7a6 6 0 0 1 9 9l-6 6M3 4l-7 7a6 6 0 0 1-9-9l6-6M-6 6L6 -6','M-11 -13H4L11 -6V13H-11ZM3 -13V-5H10M-5 1H5M-5 7H2','M-14 -11H14V11H-14ZM-14 7L-5 -2L0 3L5 -1L14 8'][i]));if(i===2)disk(5,-5,2,col,a);c.restore()
}
function inbox(t){
 let ph=TAU*t,cy=357+4*sin(ph)
 glow(362,290,201,'#65cfbc',.14)
 c.save();c.translate(360,383);c.scale(1,.14);glow(0,0,267,'#233943',.24);c.restore()
 // A curved sheet in perspective. The spine stays fixed as the leaf turns.
 function page(u,v,angle,h){
  let x=cos(angle)*u*(218+40*v),z=sin(angle)*u*133
  return [360+x+z*.13,cy-124*(1-v)-66*sin(u*2.34)-14*u+11*u*sin(ph+u*2+v)-z*.9+h*u]
 }
 for(let sign of [-1,1]){
  let ang=sign<0?Math.PI:0
  for(let k=8;k>=0;k--){
   let h=k*3.5
   line(u=>page(u,1,ang,h),sign===1?sea:blue,k===8?2:1,.32)
   line(v=>page(1,v,ang,h),sign===1?sea:blue,1,.24)
  }
 }
 function sheet(angle,turn){
  let side=cos(angle),lift=sin(angle)
  for(let j=0;j<=24;j++){
   let v=j/24
   for(let i=0;i<=45;i++){
    let u=i/45,[x,y]=page(u,v,angle,0)
    let light=.5+.5*cos(6*u-2*v+ph),edge=i===45||j===24||j===0
    let tone=turn?amber:side<0?(i<12?sea:blue):(i>37?blue:sea)
    if((i*19+j*13)%47===1)tone=amber
    disk(x,y,(edge?1.82:1.05+light*.7)+turn*.15,tone,(edge?.9:.38+light*.45)*(turn?(.2+.8*abs(side))*fade(turn):1))
   }
  }
 }
 sheet(Math.PI,0);sheet(0,0)
 let leaf=unit(t*2+.13);sheet(Math.PI*smooth(leaf),leaf)
 let colors=[blue,amber,sea]
 for(let i=0;i<3;i++){
  let col=colors[i],d=i-1,p=unit(t-i/3+.24)
  let track=u=>[360+d*(284-280*pow(u,1.85))+sin(u*Math.PI)*(i===1?-65:-d*26),106-51*(1-abs(d))+u*(cy-107+51*(1-abs(d)))-sin(u*Math.PI)*(136*abs(d)-25)]
  line(track,col,1.45,.43)
  for(let k=0;k<3;k++){let s=unit(p+k/3);spark(track,s,col,.75)}
  let r=smooth((p-.35)/.55),[x,y]=track(r)
  glyph(x,y+5*sin(ph+i),i,col,smooth((1-r)*4)*smooth(p*34),1.1-.35*r)
  let wave=unit(3*(t+.24)-.28)
  if(i===0){disk(360,cy,8,sea);disk(360,cy,4,cream);disk(360,cy,10+wave*35,sea,.15*(1-wave))}
 }
}
function bank(t){
 const ph=t*TAU
 // Ten strands carry equal shares into one junction.
 const origin=[106,220],fork=[301,220],reserve=[520,100],loan=[520,319]
 function knot([x,y],r,col,k){
  glow(x,y,r*1.55,col,.18)
  for(let j=0;j<19;j++){
   let f=(j+1)/19
   for(let i=0;i<64;i++){
    let a=i*TAU/64+ph*(j%2?1:-1)/4+k+.28*f
    let h=f*(.86+.12*sin(a*6+f*5+ph*2)),z=sqrt(1-h*h)
    disk(x+r*h*cos(a),y+r*h*sin(a)*.87,0.9+.8*z,col,.26+.66*z)
   }
  }
  disk(x,y,r*.34,cream,.95);disk(x,y,r*.25,col,.95);disk(x,y,r*.105,cream)
 }
 for(let j=0;j<10;j++){
  let d=(j-4.5)/4.5,col=j===0?amber:sea
  let path=u=>[106+195*u,220+sin(Math.PI*u)*(d*52+18*sin(ph+u*4))]
  line(path,col,1.3,.35)
  let tail=u=>[301+219*u,220+(j?99:-120)*smooth(u)+sin(u*Math.PI)*(j?d*42+11*sin(ph-u*4):0)]
  line(tail,col,j?1.45:2.35,j?.37:.66)
  let p=unit(t*2-j*.022)
  if(p<.41)spark(path,p/.41,col,.86)
  else spark(tail,(p-.41)/.59,col,.92)
 }
 for(let i=-3;i<=3;i++){
  let fn=u=>[520+215*u,319-(145+10*i)*smooth(u)+i*24*sin(u*Math.PI)]
  line(fn,sea,1.3,.26);if(i%2===0)spark(fn,unit(t*2-.12+i*.035),sea,.82)
 }
 knot(origin,71,blue,1);knot(reserve,43,amber,2);knot(loan,67,sea,3)
 let p=unit(t*2-.41)
 glow(...fork,47,sea,.25);disk(...fork,27,cream);disk(...fork,15+4*sin(p*TAU),dark);disk(...fork,6,cream)
 label('Deposit',107,107,28,dark,400);label('$1,000',107,148,43)
 label('$100',520,52,41,'#954019');label('Reserves',520,172,28,dark,400)
 label('Loan',520,239,29,dark,400);label('$900',520,428,44,'#00675d')
 label('10%',304,167,28,'#954019');label('90%',304,296,28,'#00675d')
}
 return Object.fromEntries(Object.entries({inbox,bank}).map(([key,draw])=>[key,t=>{
 c.setTransform(canvas.width/720,0,0,canvas.height/460,0,0);c.lineCap='round';c.globalAlpha=1;c.fillStyle=cream;c.fillRect(0,0,720,460)
 draw(t)
 }]))
}
