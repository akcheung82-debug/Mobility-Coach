/* ═══════════════════════════════════════════════════════════════════════
   MOBILITY COACH: TEST CARD PICTURES
   Anatomy-book style: pale body, the muscles that limit the movement in red with
   fibre lines, a few bones in ivory, a protractor showing the movement, a camera
   badge for the view, and the picture cropped to what has to be in shot.
   One shared body (side, front and back views) is posed per test in CARDS below.

   Angles: limbs are absolute, 0 = straight down, + = towards the way the body faces
   (side views) or towards the right of the picture (front/back views).
   ═══════════════════════════════════════════════════════════════════════ */
(()=>{
const R=d=>d*Math.PI/180,add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],len=a=>Math.hypot(a[0],a[1]);
const dirA=t=>[Math.sin(R(t)),Math.cos(R(t))]; // absolute angle → unit vector (y down)
const f1=n=>Math.round(n*10)/10;
// smooth closed/open path through points (Catmull-Rom → cubic Bézier)
function curve(P,closed=true){const n=P.length;if(n<2)return'';const g=i=>P[closed?(i+n)%n:Math.max(0,Math.min(n-1,i))];
  let d=`M${f1(P[0][0])},${f1(P[0][1])}`;const m=closed?n:n-1;
  for(let i=0;i<m;i++){const p0=g(i-1),p1=g(i),p2=g(i+1),p3=g(i+2),c1=add(p1,mul(sub(p2,p0),1/6)),c2=sub(p2,mul(sub(p3,p1),1/6));
    d+=`C${f1(c1[0])},${f1(c1[1])} ${f1(c2[0])},${f1(c2[1])} ${f1(p2[0])},${f1(p2[1])}`}
  return d+(closed?'Z':'')}
const lerpProf=(pr,t)=>{t=Math.max(0,Math.min(1,t));const x=t*(pr.length-1),i=Math.min(pr.length-2,Math.floor(x)),f=x-i;return pr[i]+(pr[i+1]-pr[i])*f};

// limb profiles: half-widths along the bone at t=0,.2,.4,.6,.8,1 — [front, back]
const PROF={
  upper:[[5.4,4.9,5,4.6,3.9,3.4],[5.8,5.7,5.2,4.6,3.9,3.4]],
  fore:[[3.5,4.1,3.7,3.1,2.6,2.3],[3.5,3.9,3.5,2.9,2.5,2.3]],
  thigh:[[8.6,8.4,8,7.2,6,5.1],[8.8,8.4,7.4,6.5,5.6,5.1]],
  shin:[[5,4.3,3.7,3.2,2.8,2.7],[5.1,6.6,6.1,4.7,3.2,2.7]],
  // front/back views: [right-of-picture side, left-of-picture side] (mirrored per limb)
  upperF:[[5.6,5.2,4.8,4.4,3.8,3.4],[5.6,5,4.7,4.3,3.8,3.4]],
  foreF:[[3.6,3.9,3.5,3,2.6,2.4],[3.6,3.7,3.3,2.9,2.5,2.4]],
  thighF:[[8,8.2,7.6,6.8,5.8,5],[7.2,7.6,6.6,5.6,5,4.8]],
  shinF:[[4.6,5.2,4.8,3.8,3,2.8],[4.6,5.6,5,3.9,3,2.8]]};

let UID=0;
function Fig(){this.id='mc'+(++UID);this.s='';this.pts={}}
Fig.prototype={
  defs(){const i=this.id;return`<defs>
<linearGradient id="${i}k" x1="0" x2="1"><stop offset="0" stop-color="#c5d4df"/><stop offset=".42" stop-color="#eef3f7"/><stop offset="1" stop-color="#b3c6d4"/></linearGradient>
<linearGradient id="${i}f" x1="0" x2="1"><stop offset="0" stop-color="#aebfcc"/><stop offset=".5" stop-color="#d3dee6"/><stop offset="1" stop-color="#a3b6c4"/></linearGradient>
<linearGradient id="${i}m" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#8c1d24"/><stop offset=".5" stop-color="#c8443d"/><stop offset="1" stop-color="#e88b73"/></linearGradient>
<linearGradient id="${i}p" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#dde6ed"/><stop offset="1" stop-color="#f4f7fa"/></linearGradient>
<linearGradient id="${i}b" x1="0" x2="1"><stop offset="0" stop-color="#d6c393"/><stop offset=".5" stop-color="#f7eed4"/><stop offset="1" stop-color="#c9b483"/></linearGradient>
<filter id="${i}s" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy=".8" stdDeviation=".9" flood-color="#4d5d6a" flood-opacity=".35"/></filter></defs>`},
  skin(d,far){this.s+=`<path d="${d}" fill="url(#${this.id}${far?'f':'k'})" stroke="#3f4e5a" stroke-width=".9" stroke-linejoin="round" filter="url(#${this.id}s)"/>`},
  line(P,col='#6f8291',w=.7,op=.8,closed=false){this.s+=`<path d="${curve(P,closed)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-opacity="${op}" stroke-linecap="round"/>`},
  // a muscle: outline + fibres. hot = one of the muscles that limit the test (red)
  muscle(outline,fibres,hot){const i=this.id;
    this.s+=`<path d="${curve(outline)}" fill="url(#${i}${hot?'m':'p'})" stroke="${hot?'#5b171b':'#7b8d9a'}" stroke-width="${hot?.8:.6}" stroke-linejoin="round"/>`;
    for(const f of fibres)this.s+=`<path d="${curve(f,false)}" fill="none" stroke="${hot?'#5e1015':'#8a9cab'}" stroke-opacity="${hot?.42:.4}" stroke-width="${hot?.5:.4}"/>`},
  bone(P,w=3.2){this.s+=`<path d="${curve(P,false)}" fill="none" stroke="url(#${this.id}b)" stroke-width="${w}" stroke-linecap="round"/><path d="${curve(P,false)}" fill="none" stroke="#a48f5f" stroke-width=".45" stroke-linecap="round"/>`},
  boneDot(c,rx,ry,rot=0){this.s+=`<ellipse cx="${f1(c[0])}" cy="${f1(c[1])}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${f1(c[0])} ${f1(c[1])})" fill="url(#${this.id}b)" stroke="#a48f5f" stroke-width=".5"/>`},
  raw(x){this.s+=x}};

// ── limb segment: outline, and muscles laid along it ──
function Seg(A,B,prof){this.A=A;this.B=B;this.L=len(sub(B,A))||1;this.d=mul(sub(B,A),1/this.L);this.n=[this.d[1],-this.d[0]];this.pf=prof[0];this.pb=prof[1]}
Seg.prototype={
  at(t,side,k=1){const w=side>0?lerpProf(this.pf,t):lerpProf(this.pb,t);return add(add(this.A,mul(this.d,t*this.L)),mul(this.n,side*w*k))},
  outline(capA=.6,capB=.6){const P=[];for(let t=0;t<=1.001;t+=.1)P.push(this.at(t,1));
    P.push(add(this.B,mul(this.d,lerpProf(this.pf,1)*capB)));for(let t=1;t>=-.001;t-=.1)P.push(this.at(t,-1));P.push(sub(this.A,mul(this.d,lerpProf(this.pb,0)*capA)));return curve(P)},
  // side +1/-1, from t0 to t1, inner edge at k of that side's width (negative = past the middle), spindle-shaped
  musc(side,t0,t1,k=.1,nf=6){const pin=t=>Math.sin(Math.PI*(t-t0)/(t1-t0)),O=[],I=[],F=[];
    for(let i=0;i<=10;i++){const t=t0+(t1-t0)*i/10;O.push(this.at(t,side,.97))}
    for(let i=10;i>=0;i--){const t=t0+(t1-t0)*i/10,kk=.97-(.97-k)*pin(t);I.push(this.at(t,side,kk))}
    for(let j=1;j<nf;j++){const fr=j/nf,L=[];for(let i=0;i<=10;i++){const t=t0+(t1-t0)*i/10,kk=.97-(.97-k)*pin(t)*fr;L.push(this.at(t,side,kk))}F.push(L)}
    return[O.concat(I),F]}};

// fan fibres from an apex to points along an edge
const fan=(apex,edge,n=8)=>{const F=[];for(let j=1;j<n;j++){const p=edge[Math.round(j/n*(edge.length-1))];F.push([apex,add(mul(apex,.5),mul(p,.5)),p])}return F};
// parallel fibres across a polygon given two opposite edges (same point count)
const across=(e1,e2,n=7)=>{const F=[];for(let j=1;j<n;j++){const k=j/n;F.push(e1.map((p,i)=>add(mul(p,1-k),mul(e2[i],k))))}return F};

/* ═════════════ SIDE VIEW BODY ═════════════ */
const TL=52;
function side(o){
  const g=new Fig(),hot=new Set(o.hot||[]),lean=o.lean||0,U=[Math.sin(R(lean)),-Math.cos(R(lean))],Fw=[Math.cos(R(lean)),Math.sin(R(lean))];
  const T=(a,off)=>add(add([0,0],mul(U,a*TL)),mul(Fw,off)); // trunk frame: a up the trunk (0 hip, 1 top), off forwards
  const hip=[0,0],sh=T(.92,-1.5);
  const ht=lean+(o.headTilt||0),HU=[Math.sin(R(ht)),-Math.cos(R(ht))],HF=[Math.cos(R(ht)),Math.sin(R(ht))];
  const neck=T(1,0),hc=add(add(neck,mul(HU,15)),mul(HF,2.5)),H=(x,y)=>add(add(hc,mul(HF,x)),mul(HU,y));
  // limbs
  const arm=(up,fo,dx=0)=>{const s0=add(sh,mul(Fw,dx)),el=o.short&&dx===0?add(s0,[0,2]):add(s0,mul(dirA(up),30)),wr=add(el,mul(dirA(fo),26));return{s0,el,wr,fo}};
  const leg=(th,sn,ft,dx=0)=>{const h=add(hip,mul(Fw,dx)),kn=add(h,mul(dirA(th),44)),an=add(kn,mul(dirA(sn),42));return{h,kn,an,ft}};
  const nA=arm(o.upper??0,o.fore??0),fA=arm(o.upper2??0,o.fore2??(o.upper2??0),1.5);
  const nL=leg(o.thigh??0,o.shin??0,o.foot??90),fL=leg(o.thigh2??0,o.shin2??0,o.foot2??90,1.5);
  g.pts={hip,sh,head:H(0,12),chin:H(6,-10),hc,nEl:nA.el,nWr:nA.wr,hand:add(nA.wr,mul(dirA(nA.fo),9)),nKn:nL.kn,nAn:nL.an,fKn:fL.kn,fAn:fL.an,toe:add(nL.an,mul(dirA(nL.ft),21)),heel:add(nL.an,mul(dirA(nL.ft),-6)),neck,
    T,glute:T(-.12,-12),fToe:add(fL.an,mul(dirA(fL.ft),21))};
  // feet: a heel, an arch and toes, in the foot's own frame (x along the foot, y down to the sole)
  const foot=(L,far)=>{const fx=dirA(L.ft),fy=[-fx[1],fx[0]].map(v=>v),down=fy[1]<0?mul(fy,-1):fy,Pt=(x,y)=>add(add(L.an,mul(fx,x)),mul(down,y));
    const d=curve([Pt(-6,-2),Pt(-7,3),Pt(-5,6.4),Pt(4,6.2),Pt(14,6),Pt(21,6),Pt(22.5,4.4),Pt(20,2.4),Pt(12,.6),Pt(5,-2.6),Pt(1,-3.4)]);g.skin(d,far);
    if(!far){g.boneDot(Pt(0,0),1.8,2.2);g.line([Pt(14,5.4),Pt(20,5.3)],'#7a8b98',.5,.7)}};
  const legDraw=(L,far)=>{const th=new Seg(L.h,L.kn,PROF.thigh),sn=new Seg(L.kn,L.an,PROF.shin);
    g.skin(sn.outline(.3,.2),far);foot(L,far);g.skin(th.outline(.3,.5),far);
    if(far)return;
    let[m,f]=th.musc(1,.08,.95,-.15,8);g.muscle(m,f,hot.has('quads'));[m,f]=th.musc(-1,.1,.92,-.05,7);g.muscle(m,f,hot.has('hamstrings'));
    [m,f]=sn.musc(-1,.04,.72,-.25,7);g.muscle(m,f,hot.has('calves'));[m,f]=sn.musc(1,.08,.7,.15,5);g.muscle(m,f,hot.has('shins'));
    g.boneDot(add(L.kn,mul(th.n,lerpProf(th.pf,1)*.75)),2.4,3.4,Math.atan2(th.d[1],th.d[0])*180/Math.PI);
    g.bone([sn.at(.12,1,.85),sn.at(.85,1,.75)],2.2);
    g.line([sn.at(.7,-1,.8),sn.at(.98,-1,.6),add(L.an,mul(sn.n,-3.6))],'#c2ad7b',1.6,.95)}; // Achilles tendon
  const armDraw=(A,far)=>{const up=new Seg(A.s0,A.el,PROF.upper),fo=new Seg(A.el,A.wr,PROF.fore),hd=new Seg(A.wr,add(A.wr,mul(dirA(A.fo),10)),[[2.6,3,3,2.6,2,1.4],[2.4,2.8,2.8,2.4,1.8,1.2]]);
    g.skin(hd.outline(.2,.8),far);g.skin(fo.outline(.4,.2),far);
    if(o.short&&!far){ // upper arm pointing at the camera: just the shoulder ball
      g.skin(curve([add(A.s0,[-5.5,-2]),add(A.s0,[0,-6]),add(A.s0,[5.5,-2]),add(A.el,[5,2.5]),add(A.el,[0,5]),add(A.el,[-5,2.5])]),far)}
    else g.skin(up.outline(.5,.3),far);
    if(far)return;
    let m,f;
    if(!o.short){[m,f]=up.musc(1,.18,.88,0,6);g.muscle(m,f,hot.has('biceps'));[m,f]=up.musc(-1,.12,.86,-.1,6);g.muscle(m,f,hot.has('triceps'))}
    [m,f]=fo.musc(1,.03,.72,.05,5);g.muscle(m,f,hot.has('forearm'));[m,f]=fo.musc(-1,.03,.7,.05,4);g.muscle(m,f,false);
    if(!o.short)g.boneDot(add(A.el,mul(up.n,-lerpProf(up.pb,1)*.6)),2,2.6)};
  const delt=(A)=>{ // deltoid cap round the shoulder, fibres running down the arm
    const d=o.short?dirA(0):sub(A.el,A.s0),u=mul(d,1/(len(d)||1)),n=[u[1],-u[0]],ks=o.short?.62:.85,P=(x,y)=>add(add(A.s0,mul(u,y*ks)),mul(n,x*ks));
    const out=[P(-7.2,-3),P(-3.5,-7),P(2.5,-7),P(7,-3),P(6.6,4),P(4.6,10),P(1.5,15),P(-2.2,12),P(-6,5)];
    const F=[];for(let k=-5;k<=5;k+=2)F.push([P(k*.8,-5.6),P(k*.75,3),P(k*.25+.4,13)]);
    g.muscle(out,F,hot.has('delts'))};

  // ── draw: far limbs, bench/wall props, trunk, head, near limbs ──
  if(o.props)g.raw(o.props(g.pts));
  armDraw(fA,true);legDraw(fL,true);
  // trunk outline (back side up, neck, front side down)
  const B=[[-.06,-9.6],[.1,-11],[.22,-9.2],[.36,-9.6],[.5,-11.2],[.66,-12.6],[.8,-12.8],[.92,-11.6],[1,-8.6]],Fr=[[1,7],[.92,10.8],[.8,13],[.7,12.4],[.56,10.6],[.4,10.6],[.26,10.4],[.12,9.2],[-.06,8.2]];
  const th0=new Seg(nL.h,nL.kn,PROF.thigh),unit=v=>mul(v,1/(len(v)||1)),gTop=T(.2,-9.6),gBot=th0.at(.2,-1);
  const gOut=unit(add(mul(Fw,-1),mul(th0.n,-1))),ao=0; // backwards: between the back of the trunk and the back of the thigh
  // the seat: a rounded arc around a point just behind the hip joint, from the back of the pelvis to the back of the thigh
  const gC=add(hip,mul(gOut,3.5)),ang=v=>Math.atan2(v[1],v[0]),a0=ang(sub(gTop,gC));let a1=ang(sub(gBot,gC));
  let d1=a1-a0;while(d1<=-Math.PI)d1+=2*Math.PI;while(d1>Math.PI)d1-=2*Math.PI;
  {const midDot=d=>{const m=a0+d/2;return Math.cos(m)*gOut[0]+Math.sin(m)*gOut[1]},alt=d1-Math.sign(d1)*2*Math.PI;if(midDot(alt)>midDot(d1))d1=alt} // sweep the way that passes behind the hip
  const r0=len(sub(gTop,gC)),r1=len(sub(gBot,gC)),arc=t=>{const a=a0+d1*t,r=Math.min(r0+(r1-r0)*t,9.5)+2.2*Math.sin(Math.PI*t);return add(gC,[Math.cos(a)*r,Math.sin(a)*r])};
  const trB=B.map(([a,x])=>T(a,x));trB[0]=arc(.55);trB[1]=arc(.25);
  const tr=[...trB,T(1.08,-5.5),add(neck,mul(HU,3)),T(1.08,3.5),...Fr.map(([a,x])=>T(a,x))];
  g.skin(curve(tr));
  // glute: the rounded seat between the back of the pelvis and the back of the thigh, so it follows the hip as it bends
  {const outer=[0,.12,.25,.38,.5,.62,.75,.88,1].map(arc),inner=outer.map((p,i)=>i===0||i===outer.length-1?p:add(gC,mul(sub(p,gC),.12+.5*Math.abs(i/(outer.length-1)-.5))));
   g.muscle([...outer,...inner.slice(1,-1).reverse()],across(outer,inner,6).map(f=>f.slice(1,-1)),hot.has('glutes'))}
  // lower back (erector), lat, serratus, oblique, pec, trap
  g.muscle([T(.44,-10.2),T(.3,-9.2),T(.16,-9.8),T(.16,-7.2),T(.3,-6.6),T(.44,-7.4)],across([T(.44,-9.8),T(.3,-9),T(.18,-9.6)],[T(.44,-7.6),T(.3,-6.8),T(.18,-7.4)],4),hot.has('back'));
  const latE=[T(.84,-12.5),T(.7,-12.4),T(.56,-11.4),T(.44,-10.4),T(.3,-9.1)],ap=T(.84,-3.5);
  g.muscle([T(.88,-6),...latE,T(.3,-6.4),T(.48,-4.2),T(.66,-3),T(.82,-2)],fan(ap,latE,10),hot.has('lats'));
  for(let i=0;i<3;i++){const a=.66-i*.07;g.muscle([T(a+.02,0),T(a+.03,5),T(a,9.6),T(a-.03,5),T(a-.025,0)],[],hot.has('serratus'))}
  const obO=[T(.52,10.4),T(.38,10.5),T(.24,10.2),T(.14,9)],obI=[T(.5,1),T(.36,1),T(.24,1.5),T(.16,3)];
  g.muscle([...obO,...obI.slice().reverse()],across(obO,obI,6),hot.has('abs'));
  const pE=[T(.92,9.6),T(.84,12.8),T(.76,12.6),T(.7,11.6)],pap=T(.86,-1.5);
  g.muscle([T(.92,1),...pE,T(.72,5),T(.8,0)],fan(pap,pE,8),hot.has('chest'));
  g.muscle([T(1,-8.4),T(1.08,-5.4),T(1.02,-2.4),T(.92,-4),T(.86,-9)],fan(T(1.06,-4.5),[T(.9,-10),T(.9,-6),T(.94,-4)],4),hot.has('traps'));
  g.bone([T(.97,-2),T(.99,3),T(.98,8)],2.6); // collarbone
  g.boneDot(T(.12,6),2,1.2,lean+20); // front of the pelvis
  // head: skull + face, ear, eye, hair
  const hd=[H(-9,2),H(-8.4,8),H(-3.5,12),H(3.5,11.6),H(8,7.6),H(8.8,3),H(10.8,-.6),H(8.8,-2.6),H(9.3,-5.2),H(8.4,-7.6),H(5.6,-10.4),H(1.4,-10.2),H(-3,-7),H(-6.4,-4.6)];
  g.skin(curve(hd));g.line([H(-8.6,4),H(-6.6,9.6),H(-1.4,12.2),H(4.6,11.4),H(7.2,8.6)],'#6a7b88',1.8,.9);
  g.raw(`<ellipse cx="${f1(H(-1.5,0)[0])}" cy="${f1(H(-1.5,0)[1])}" rx="2.1" ry="3.1" transform="rotate(${ht} ${f1(H(-1.5,0)[0])} ${f1(H(-1.5,0)[1])})" fill="none" stroke="#4a5a66" stroke-width=".7"/>`);
  g.line([H(5.2,3.4),H(7.4,3.2)],'#3f4e5a',.8,1);g.line([H(8.6,-4.6),H(7,-4.9)],'#3f4e5a',.6,.9);
  g.line([H(-2,-7.4),H(1.8,-12.6)],'#7a8b98',.6,.8); // neck muscle (SCM)
  legDraw(nL,false);if(!o.legFirst){}
  armDraw(nA,false);delt(nA);
  return g}

/* ═════════════ FRONT / BACK VIEW BODY ═════════════ */
function frontBack(o,back){
  const g=new Fig(),hot=new Set(o.hot||[]),tb=o.tilt||0,U=[Math.sin(R(tb)),-Math.cos(R(tb))],Rt=[Math.cos(R(tb)),Math.sin(R(tb))];
  const T=(a,x)=>add(mul(U,a*TL),mul(Rt,x));
  const ht=tb+(o.headTilt||0),HU=[Math.sin(R(ht)),-Math.cos(R(ht))],HR=[Math.cos(R(ht)),Math.sin(R(ht))];
  const neck=T(1,0),hc=add(neck,mul(HU,15.5)),H=(x,y)=>add(add(hc,mul(HR,x)),mul(HU,y));
  const shL=T(.9,-15.5),shR=T(.9,15.5),hpL=[-8,2],hpR=[8,2];
  const arm=(s,up,fo)=>{const el=add(s,mul(dirA(up),30)),wr=add(el,mul(dirA(fo),26));return{s,el,wr,fo}};
  const aL=arm(shL,o.upperL??-8,o.foreL??(o.upperL??-8)),aR=arm(shR,o.upperR??8,o.foreR??(o.upperR??8));
  const leg=(h,th,sn)=>{const kn=add(h,mul(dirA(th),44)),an=add(kn,mul(dirA(sn),42));return{h,kn,an}};
  const lL=leg(hpL,o.thighL??-2,o.shinL??(o.thighL??-2)),lR=leg(hpR,o.thighR??2,o.shinR??(o.thighR??2));
  g.pts={shL,shR,hpL,hpR,hipC:[0,2],neck,hc,head:H(0,12.5),elL:aL.el,elR:aR.el,wrL:aL.wr,wrR:aR.wr,handL:add(aL.wr,mul(dirA(aL.fo),10)),handR:add(aR.wr,mul(dirA(aR.fo),10)),knL:lL.kn,knR:lR.kn,anL:lL.an,anR:lR.an,T,H,
    earL:H(-9.6,0),earR:H(9.6,0)};
  if(o.props)g.raw(o.props(g.pts));
  const mir=(p)=>[p[1],p[0]]; // swap the two profile sides
  const legDraw=(L,right)=>{const pT=right?PROF.thighF:mir(PROF.thighF),pS=right?PROF.shinF:mir(PROF.shinF);const th=new Seg(L.h,L.kn,pT),sn=new Seg(L.kn,L.an,pS),out=right?1:-1;
    g.skin(sn.outline(.3,.3));
    const fd=sn.d,fn=[fd[1],-fd[0]],F=(x,y)=>add(add(L.an,mul(fn,x)),mul(fd,y));g.skin(curve([F(-3.6,-1),F(3.6,-1),F(4.8,5),F(3.2,8.4),F(-3.2,8.4),F(-4.8,5)]));
    g.skin(th.outline(.2,.4));
    let m,f;
    if(back){[m,f]=th.musc(out,.12,.9,-.75,8);g.muscle(m,f,hot.has('hamstrings'));[m,f]=sn.musc(out,.04,.62,-.05,5);g.muscle(m,f,hot.has('calves'));[m,f]=sn.musc(-out,.04,.6,-.05,5);g.muscle(m,f,hot.has('calves'))}
    else{[m,f]=th.musc(out,.1,.95,-.45,8);g.muscle(m,f,hot.has('quads'));[m,f]=th.musc(-out,.02,.6,.0,6);g.muscle(m,f,hot.has('adductors'));
      [m,f]=sn.musc(out,.08,.7,.2,5);g.muscle(m,f,hot.has('shins'));g.boneDot(L.kn,3,3.6)}};
  const armDraw=(A,right)=>{const pU=right?PROF.upperF:mir(PROF.upperF),pF=right?PROF.foreF:mir(PROF.foreF);const up=new Seg(A.s,A.el,pU),fo=new Seg(A.el,A.wr,pF),hd=new Seg(A.wr,add(A.wr,mul(dirA(A.fo),10)),[[3,3.4,3.3,2.8,2.1,1.4],[3,3.4,3.3,2.8,2.1,1.4]]);
    g.skin(hd.outline(.2,.8));g.skin(fo.outline(.4,.2));g.skin(up.outline(.5,.3));
    let m,f;[m,f]=up.musc(1,.2,.88,-.7,6);g.muscle(m,f,hot.has(back?'triceps':'biceps'));[m,f]=fo.musc(1,.03,.7,-.6,5);g.muscle(m,f,hot.has('forearm'));
    // deltoid
    const d=sub(A.el,A.s),u=mul(d,1/(len(d)||1)),n=[u[1],-u[0]],P=(x,y)=>add(add(A.s,mul(u,y)),mul(n,x));
    const F=[];for(let k=-5;k<=5;k+=2)F.push([P(k*.85,-5.4),P(k*.8,3),P(k*.25,13.5)]);
    g.muscle([P(-6.6,-2.6),P(-3.2,-6.4),P(2.4,-6.4),P(6.4,-2.6),P(6,3.4),P(4.2,8.6),P(1.2,13),P(-2,10.6),P(-5.6,4.2)],F,hot.has('delts'))};
  // trunk
  const W=[[-.06,13.4],[.06,14.4],[.2,12.4],[.34,12],[.5,13.4],[.66,14.6],[.8,16.4],[.9,17.6],[.97,12],[1.02,5.4]];
  const tr=[...W.map(([a,x])=>T(a,x)),T(1.1,4.6),T(1.1,-4.6),...W.slice().reverse().map(([a,x])=>T(a,-x)),T(-.12,-9),T(-.16,0),T(-.12,9)];
  // legs behind the trunk edge at the hips
  legDraw(lL,false);legDraw(lR,true);
  g.skin(curve(tr));
  const both=(fn)=>{fn(1);fn(-1)};
  if(!back){
    both(s=>{const E=[T(.9,s*14.5),T(.8,s*15),T(.7,s*13),T(.66,s*6)],ap=T(.86,s*16);g.muscle([T(.9,s*2),T(.92,s*8),T(.9,s*14.5),T(.8,s*15),T(.7,s*13),T(.68,s*6),T(.72,s*1.6)],fan(ap,[T(.92,s*3),T(.86,s*2),T(.76,s*2),T(.7,s*5)],7),hot.has('chest'))});
    for(let r=0;r<4;r++)both(s=>{const a0=.62-r*.13;g.muscle([T(a0,s*.8),T(a0,s*5.4),T(a0-.11,s*5.6),T(a0-.11,s*.8)],[],hot.has('abs'))});
    both(s=>{const O=[T(.62,s*12.6),T(.46,s*12.6),T(.3,s*12),T(.16,s*12.4)],I=[T(.62,s*7),T(.46,s*6.6),T(.3,s*6.4),T(.16,s*6.2)];g.muscle([...O,...I.slice().reverse()],across(O,I,5),hot.has('obliques'))});
    both(s=>g.muscle([T(1.04,s*4.6),T(.97,s*11),T(.92,s*14.5),T(.95,s*8),T(1,s*4.4)],[],hot.has('traps')));
    both(s=>g.bone([T(.97,s*2),T(.98,s*8),T(.95,s*14)],2.6));
    both(s=>g.boneDot(T(.1,s*10.6),1.6,2.4,tb));
  }else{
    // traps diamond, shoulder blades with the rotator cuff, lats, lower back, glutes
    const tz=[T(1.08,0),T(1.02,s1(4.6)),T(.92,15),T(.86,9),T(.6,0),T(.86,-9),T(.92,-15),T(1.02,-4.6)];function s1(x){return x}
    g.muscle(tz,fan(T(.84,0),[T(1.05,-3),T(.98,-9),T(.92,-14),T(.92,14),T(.98,9),T(1.05,3)],8),hot.has('traps'));
    both(s=>{const sc=[T(.88,s*6),T(.88,s*14.6),T(.66,s*8.4)];g.muscle([T(.87,s*6.4),T(.87,s*14),T(.8,s*14.4),T(.68,s*9),T(.72,s*6.6)],fan(T(.84,s*14.5),[T(.86,s*6.6),T(.8,s*6.4),T(.74,s*7.2),T(.7,s*8.6)],5),hot.has('cuff'));g.bone([T(.9,s*5.6),T(.9,s*15)],2.2)});
    both(s=>{const E=[T(.76,s*15.4),T(.62,s*14.4),T(.46,s*13),T(.3,s*11.4)],ap=T(.8,s*15.6);g.muscle([T(.8,s*15.6),...E,T(.24,s*3),T(.46,s*4),T(.64,s*9)],fan(ap,[T(.62,s*9),T(.46,s*4.4),T(.3,s*3.4),T(.25,s*5)],8),hot.has('lats'))});
    both(s=>g.muscle([T(.6,s*.8),T(.6,s*4),T(.2,s*4.4),T(.16,s*.8)],across([T(.58,s*1.2),T(.18,s*1.2)],[T(.58,s*3.8),T(.18,s*4)],3),hot.has('back')));
    both(s=>g.muscle([T(.14,s*.8),T(.18,s*9),T(.08,s*14),T(-.1,s*13.6),T(-.22,s*8),T(-.18,s*.8)],across([T(.14,s*1.2),T(.02,s*1),T(-.16,s*1.2)],[T(.16,s*11),T(.02,s*13.8),T(-.14,s*12)],6),hot.has('glutes')));
    g.line([T(.94,0),T(.2,0)],'#7d8f9c',.8,.8);
  }
  armDraw(aL,false);armDraw(aR,true);
  if(o.behindL){} // (arm behind the back is drawn via props/after)
  // head
  g.skin(curve([H(0,-11.8),H(6.4,-9.4),H(8.8,-3),H(9.4,4),H(7.4,9.8),H(0,12.6),H(-7.4,9.8),H(-9.4,4),H(-8.8,-3),H(-6.4,-9.4)]));
  for(const s of[1,-1])g.raw(`<ellipse cx="${f1(H(s*9.4,0)[0])}" cy="${f1(H(s*9.4,0)[1])}" rx="1.7" ry="3" transform="rotate(${ht} ${f1(H(s*9.4,0)[0])} ${f1(H(s*9.4,0)[1])})" fill="url(#${g.id}k)" stroke="#4a5a66" stroke-width=".7"/>`);
  if(back)g.line([H(-8.6,1),H(-8,8),H(0,12.4),H(8,8),H(8.6,1),H(6,-4),H(0,-5.4),H(-6,-4),H(-8.6,1)],'#6a7b88',1.6,.8,true);
  else{g.line([H(-8.4,4),H(-6,10.4),H(0,12.4),H(6,10.4),H(8.4,4)],'#6a7b88',1.8,.9);for(const s of[1,-1])g.line([H(s*2.4,2.2),H(s*5.2,2.2)],'#3f4e5a',.8,1);g.line([H(0,1),H(-.8,-3.2),H(.6,-3.6)],'#5a6a76',.6,.9);g.line([H(-2.4,-6.6),H(2.4,-6.6)],'#3f4e5a',.7,.9)}
  if(o.extra)g.raw(o.extra(g.pts,g));
  return g}

/* ═════════════ OVERLAYS ═════════════ */
function protractor(c,ref,sweep,to,r,lbls,S){const z=S/150; // ref: angle of the 0° line (screen degrees, 0 = right, 90 = down); sweep: +1 clockwise on screen
  const P=(a,rr=r)=>[c[0]+Math.cos(R(a))*rr,c[1]+Math.sin(R(a))*rr],a1=ref+sweep*to,s=P(ref),e=P(a1),lg=to>180?1:0;
  let o=`<path d="M${f1(c[0])},${f1(c[1])} L${f1(P(ref,r*1.08)[0])},${f1(P(ref,r*1.08)[1])}" stroke="#d61f3a" stroke-width="${f1(z*.9)}" stroke-dasharray="${f1(z*2.2)} ${f1(z*2)}"/>`;
  o+=`<path d="M${f1(s[0])},${f1(s[1])} A${f1(r)},${f1(r)} 0 ${lg} ${sweep>0?1:0} ${f1(e[0])},${f1(e[1])}" fill="none" stroke="#d61f3a" stroke-width="${f1(z*1.3)}" stroke-dasharray="${f1(z*3.2)} ${f1(z*2.4)}"/>`;
  const da=z*5/r*180/Math.PI,n1=P(a1-sweep*da,r+z*2.6),n2=P(a1-sweep*da,r-z*2.6);o+=`<path d="M${f1(e[0])},${f1(e[1])} L${f1(n1[0])},${f1(n1[1])} L${f1(n2[0])},${f1(n2[1])}Z" fill="#d61f3a"/>`;
  const fs=f1(z*7.6);
  for(const[d,t]of lbls){const p=P(ref+sweep*d),q=P(ref+sweep*d,r+z*8);o+=`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(z*1.5)}" fill="#d61f3a"/><text x="${f1(q[0])}" y="${f1(q[1]+z*2.6)}" font-size="${fs}" font-weight="700" text-anchor="middle" fill="#d61f3a" stroke="#fff" stroke-width="${f1(z*2)}" paint-order="stroke" font-family="Inter,sans-serif">${t}</text>`}
  o+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(z*2.6)}" fill="#fff" stroke="#d61f3a" stroke-width="${f1(z*1.3)}"/>`;
  return o}

/* ═════════════ THE CARDS ═════════════ */
// each: view, pose, hot muscles, crop (points to keep in the picture), protractor, what must be in shot
const ang=v=>Math.atan2(v[1],v[0])*180/Math.PI;
const bench=(y,x0,x1)=>`<rect x="${x0}" y="${y}" width="${x1-x0}" height="7" rx="1.6" fill="#8a96a1"/><rect x="${x0+6}" y="${y+7}" width="3" height="18" fill="#9aa5af"/><rect x="${x1-9}" y="${y+7}" width="3" height="18" fill="#9aa5af"/>`;
const floor=(y,x0,x1)=>`<path d="M${x0} ${y}H${x1}" stroke="#9aa3ad" stroke-width="1.1"/>`;
const CARDS={
  sh_flex:{view:'side',p:{upper:172,fore:176,upper2:2,hot:['lats','chest','serratus']},shot:'head to hips',
    crop:p=>[add(p.head,[0,-6]),p.hip,add(p.sh,[-24,0]),add(p.sh,[46,0])],prot:p=>[p.sh,90,-1,180,0.3,[[0,'0°'],[90,'90°'],[180,'180°']]]},
  sh_ext:{view:'side',p:{upper:-58,fore:-50,upper2:3,hot:['chest','delts','biceps']},shot:'head to hips',
    crop:p=>[p.head,p.hip,p.hand,add(p.sh,[22,0])],prot:p=>[p.sh,90,1,60,0.24,[[0,'0°'],[60,'60°']]]},
  sh_er:{view:'side',badge:'LYING',p:{lean:-90,short:true,upper:90,fore:-120,upper2:90,fore2:90,thigh:142,shin:36,foot:94,thigh2:142,shin2:36,foot2:94,hot:['chest'],
      props:p=>bench(p.hip[1]+12,-80,120)},shot:'head to hips',
    crop:p=>[p.head,add(p.hip,[16,0]),p.hand,add(p.nEl,[0,-34])],prot:p=>[p.nEl,-90,-1,90,0.2,[[0,'0°'],[90,'90°']]]},
  sh_ir:{view:'side',badge:'LYING',p:{lean:-90,short:true,upper:90,fore:120,upper2:90,fore2:90,thigh:142,shin:36,foot:94,thigh2:142,shin2:36,foot2:94,hot:['delts','triceps'],
      props:p=>bench(p.hip[1]+12,-80,120)},shot:'head to hips',
    crop:p=>[p.head,add(p.hip,[16,0]),p.hand,add(p.nEl,[0,-34])],prot:p=>[p.nEl,-90,1,70,0.2,[[0,'0°'],[70,'70°']]]},
  sh_fir:{view:'back',p:{upperL:12,foreL:-160,upperR:6,hot:['cuff']},shot:'head to hips',ruler:true,
    crop:p=>[p.head,p.hpL,p.hpR,p.shL,p.shR,add(p.hipC,[0,14])]},
  hip_flex:{view:'side',p:{thigh:120,shin:8,foot:100,thigh2:0,shin2:0,upper:28,fore:118,upper2:20,fore2:110,hot:['glutes','hamstrings']},shot:'whole body',
    crop:p=>[p.head,p.fAn,p.fToe,p.nKn,add(p.hip,[-18,0])],prot:p=>[p.hip,90,-1,120,0.2,[[0,'0°'],[120,'120°']]],floor:p=>p.fAn[1]+6.5},
  hip_ext:{view:'side',p:{lean:4,thigh:-22,shin:-30,foot:62,thigh2:0,shin2:0,upper:58,fore:66,upper2:52,fore2:62,hot:['quads'],
      props:p=>`<rect x="${f1(p.hand[0]+1)}" y="${f1(p.hand[1]-2)}" width="5" height="${f1(p.fAn[1]+6.5-p.hand[1]+2)}" fill="#8a96a1" rx="1.5"/>`},shot:'whole body',
    crop:p=>[p.head,p.fAn,p.toe,p.hand,add(p.hip,[-30,0])],prot:p=>[p.hip,90,1,20,0.2,[[0,'0°'],[20,'20°']]],floor:p=>p.fAn[1]+6.5},
  hip_slr:{view:'side',badge:'LYING',p:{lean:-90,thigh:160,shin:160,foot:250,thigh2:90,shin2:90,foot2:182,upper:90,fore:92,upper2:90,fore2:92,hot:['hamstrings','calves'],
      props:p=>bench(p.hip[1]+12,-75,110)},shot:'whole body',
    crop:p=>[p.head,p.fAn,p.nAn,p.toe],prot:p=>[p.hip,0,-1,80,0.24,[[0,'0°'],[80,'80°']]]},
  hip_abd:{view:'front',p:{upperL:-10,upperR:10,thighR:38,shinR:38,hot:['adductors']},shot:'whole body',
    crop:p=>[p.head,p.anL,p.anR,p.handL,add(p.anR,[6,6])],prot:p=>[p.hpR,90,-1,45,0.18,[[0,'0°'],[45,'45°']]],floor:p=>p.anL[1]+8.4},
  knee_flex:{view:'side',p:{thigh:2,shin:-126,foot:-40,thigh2:0,shin2:0,upper:-30,fore:-62,upper2:6,hot:['quads']},shot:'whole body',
    crop:p=>[p.head,p.fAn,p.fToe,p.nAn,add(p.hip,[24,0])],prot:p=>[p.nKn,90,1,135,0.16,[[0,'0°'],[135,'135°']]],floor:p=>p.fAn[1]+6.5},
  ankle_df:{view:'side',p:{lean:6,thigh:56,shin:38,foot:90,thigh2:-24,shin2:-46,foot2:64,upper:62,fore:86,upper2:58,fore2:84,hot:['calves'],
      props:p=>{const x=p.nKn[0]+5;return`<rect x="${f1(x)}" y="${f1(p.nKn[1]-60)}" width="40" height="${f1(p.nAn[1]+6.5-p.nKn[1]+60)}" fill="#e2e6ea"/><path d="M${f1(x)} ${f1(p.nKn[1]-60)}V${f1(p.nAn[1]+6.5)}" stroke="#9aa3ad" stroke-width="1"/>`}},shot:'knee to toes',
    crop:p=>[add(p.nKn,[10,-26]),p.toe,p.heel,add(p.nAn,[-30,10])],prot:p=>[p.nAn,-90,1,40,0.26,[[0,'0°'],[40,'40°']]],floor:p=>p.nAn[1]+6.5},
  fwd_bend:{view:'side',p:{lean:112,headTilt:26,thigh:-4,shin:0,thigh2:-4,shin2:0,upper:-8,fore:-6,upper2:-6,fore2:-4,hot:['hamstrings','back','calves']},shot:'whole body',
    crop:p=>[p.head,p.fAn,p.toe,add(p.hip,[-14,-28]),add(p.hip,[24,-24]),p.hand],prot:p=>[p.hip,-90,1,110,0.2,[[0,'0°'],[110,'110°']]],floor:p=>p.nAn[1]+6.5},
  side_bend:{view:'front',p:{tilt:30,headTilt:4,upperL:-2,foreL:-2,upperR:-4,foreR:-4,thighL:-2,thighR:2,hot:['obliques','lats']},shot:'whole body',
    crop:p=>[p.head,p.anL,p.anR,p.handR,add(p.hipC,[-24,0])],prot:p=>[p.hipC,-90,1,35,0.22,[[0,'0°'],[35,'35°']]],floor:p=>p.anL[1]+8.4},
  neck_side:{view:'front',p:{headTilt:40,upperL:-8,upperR:8,hot:['traps']},shot:'head and shoulders',
    crop:p=>[add(p.head,[0,-4]),add(p.shL,[-22,0]),add(p.shR,[22,0]),p.T(.38,0)],prot:p=>[p.neck,-90,1,45,0.2,[[0,'0°'],[45,'45°']]]},
};
// small "camera's view" box for the feet-end tests (top-right of the card)
function inset(x0,y0,S,kind){const w=S*.44,h=S*.36,x=x0+S-w-S*.025,y=y0+S*.025,u=w/100,X=v=>f1(x+v*u),Y=v=>f1(y+v*u*.8*100/80*(h/w)/.8*.8);
  const yy=v=>f1(y+v*h/80),xx=X,fs=f1(7.4*u),tx=(a,b,t,c='#4b5560',anc='start',wt=600)=>`<text x="${xx(a)}" y="${yy(b)}" font-size="${fs}" font-weight="${wt}" fill="${c}" text-anchor="${anc}" stroke="#fff" stroke-width="${f1(1.6*u)}" paint-order="stroke" font-family="Inter,sans-serif">${t}</text>`;
  let o=`<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(4*u)}" fill="#fff" stroke="#9aa3ad" stroke-width="${f1(.6*u)}"/>`+tx(5,10,"Camera’s view");
  const ln=(a,b,c,d,col,wd,dash='')=>`<path d="M${xx(a)},${yy(b)} L${xx(c)},${yy(d)}" stroke="${col}" stroke-width="${f1(wd*u)}" stroke-linecap="round"${dash?` stroke-dasharray="${dash.split(' ').map(n=>f1(n*u)).join(' ')}"`:''}/>`;
  const dot=(a,b,r,f,st='#3f4e5a')=>`<circle cx="${xx(a)}" cy="${yy(b)}" r="${f1(r*u)}" fill="${f}" stroke="${st}" stroke-width="${f1(.6*u)}"/>`;
  const arc=(cx,cy,r,a0,a1)=>{const P=a=>[x+(cx+Math.cos(R(a))*r)*u,y+(cy+Math.sin(R(a))*r)*h/80];const s=P(a0),e=P(a1);return`<path d="M${f1(s[0])},${f1(s[1])} A${f1(r*u)},${f1(r*h/80)} 0 0 ${a1>a0?1:0} ${f1(e[0])},${f1(e[1])}" fill="none" stroke="#d61f3a" stroke-width="${f1(1.2*u)}" stroke-dasharray="${f1(3*u)} ${f1(2*u)}"/>`};
  if(kind==='er0'){ // seen from above: forearm turns out from pointing at the phone
    o=o.replace("Camera’s view","Seen from above");
    o+=`<ellipse cx="${xx(40)}" cy="${yy(28)}" rx="${f1(24*u)}" ry="${f1(9*h/80)}" fill="#eef3f7" stroke="#3f4e5a" stroke-width="${f1(.6*u)}"/>`+dot(40,26,6.5,'#dfe8ef');
    o+=ln(64,30,64,58,'#d61f3a',1,'2.4 2')+arc(64,30,18,90,12)+tx(64,66,'0°','#d61f3a','middle',700)+tx(93,30,'70°','#d61f3a','middle',700);
    o+=ln(64,30,88,35,'#3f4e5a',6)+ln(64,30,88,35,'#eef3f7',4.6)+dot(64,30,3.2,'#fff','#d61f3a');
    o+=tx(50,77,'↓ phone','#5b636d','middle',500);
    return o}
  o+=ln(4,70,96,70,'#8a96a1',2.4);
  if(kind==='faber'){
    o+=`<ellipse cx="${xx(48)}" cy="${yy(62)}" rx="${f1(20*u)}" ry="${f1(7*h/80)}" fill="#dfe8ef" stroke="#3f4e5a" stroke-width="${f1(.6*u)}"/>`;
    o+=dot(34,64,4.4,'#eef3f7');o+=ln(60,62,86,52,'#3f4e5a',6.4)+ln(60,62,86,52,'#eef3f7',4.8);o+=ln(86,52,46,56,'#9aa3ad',3.4);o+=dot(86,52,3,'#fff','#d61f3a');
    o+=ln(60,62,60,22,'#d61f3a',1,'2.4 2')+arc(60,62,24,-90,-22)+tx(60,19,'0°','#d61f3a','middle',700)+tx(91,44,'70°','#d61f3a','middle',700);
    o+=dot(60,62,2.2,'#fff','#d61f3a')+tx(5,78,'knee falls out →','#5b636d','start',500);
  }else if(kind==='trot'){ // on all fours, seen from the head end: shoulder line tips up on the turning side
    o+=ln(40,62,30,70,'#3f4e5a',5.2)+ln(40,62,30,70,'#eef3f7',3.8);
    o+=ln(40,62,60,42,'#3f4e5a',7)+ln(40,62,60,42,'#eef3f7',5.6);
    o+=ln(60,42,70,24,'#3f4e5a',4.6)+ln(60,42,70,24,'#eef3f7',3.2)+ln(70,24,54,40,'#3f4e5a',3.6)+ln(70,24,54,40,'#eef3f7',2.4);
    o+=`<ellipse cx="${xx(50)}" cy="${yy(50)}" rx="${f1(6.2*u)}" ry="${f1(7*h/80)}" fill="#eef3f7" stroke="#3f4e5a" stroke-width="${f1(.6*u)}"/>`;
    o+=dot(40,62,2.2,'#fff','#d61f3a')+dot(60,42,2.2,'#fff','#d61f3a');
    o+=ln(40,62,76,62,'#d61f3a',1,'2.4 2')+arc(40,62,26,0,-48)+tx(84,64,'0°','#d61f3a','middle',700)+tx(66,30,'50°','#d61f3a','middle',700);
    o+=tx(5,78,'shoulder line tips up','#5b636d','start',500);
  }else{const ir=kind==='hip_ir',ex=ir?18:58,ey=34;
    o+=dot(66,66,4.4,'#eef3f7');o+=ln(38,66,ex,ey,'#3f4e5a',6.4)+ln(38,66,ex,ey,'#eef3f7',4.8)+dot(ex,ey,3.2,'#eef3f7');o+=dot(38,66,3,'#fff','#d61f3a');
    o+=ln(38,66,38,24,'#d61f3a',1,'2.4 2')+arc(38,66,26,-90,ir?-125:-55)+tx(38,20,'0°','#d61f3a','middle',700)+tx(ir?12:66,30,ir?'40°':'45°','#d61f3a','middle',700);
    o+=tx(5,78,ir?'← foot falls out':'foot falls in →','#5b636d','start',500)}
  return o}
const proneP=(ir)=>({lean:90,thigh:-90,shin:180,foot:90,thigh2:-90,shin2:-90,foot2:0,upper:-90,fore:-90,upper2:-90,fore2:-90,headTilt:0,hot:['glutes'],props:p=>bench(p.hip[1]+12,-112,72)});
CARDS.sh_er_prone={view:'side',badge:'LYING',p:{lean:90,short:true,upper:0,fore:36,upper2:-90,fore2:-90,thigh:-90,shin:-90,foot:0,thigh2:-90,shin2:-90,foot2:0,hot:['chest','lats'],
    props:p=>bench(p.hip[1]+12,-100,60)},shot:'head to hips',
  crop:p=>[add(p.head,[14,0]),add(p.hip,[-14,0]),p.hand,add(p.nEl,[0,40]),add(p.nEl,[0,-34])],prot:p=>[p.nEl,90,-1,90,.22,[[0,'0°'],[90,'90°']]]};
CARDS.t_rot={view:'side',badge:'HEAD END',p:{lean:66,thigh:80,shin:-90,foot:-96,thigh2:80,shin2:-90,foot2:-96,upper:150,fore:62,upper2:8,fore2:90,headTilt:6,hot:['back','abs','chest']},shot:'both shoulders',
  crop:p=>[p.head,p.fAn,p.nKn,add(p.hip,[-14,0]),p.hand,add(p.nEl,[0,-6]),add(p.head,[30,-40])],floor:p=>p.nKn[1]+6,inset:(x0,y0,S)=>inset(x0,y0,S,'trot')};
CARDS.t_ext={view:'side',p:{lean:-18,thigh:90,shin:2,foot:92,thigh2:90,shin2:2,foot2:92,upper:24,fore:118,upper2:20,fore2:112,hot:['abs','chest'],
    props:p=>{const fy=p.nAn[1]+6.5;return`<rect x="-16" y="7" width="34" height="${f1(fy-7)}" rx="2" fill="#9aa5af"/><rect x="-16" y="7" width="34" height="4" rx="1.5" fill="#7d8994"/>`}},shot:'hips to head',
  crop:p=>[p.head,p.nAn,p.toe,add(p.hip,[-30,0]),add(p.head,[-14,-6])],prot:p=>[p.hip,-90,-1,25,.48,[[0,'0°'],[25,'25°']]],floor:p=>p.nAn[1]+6.5};
CARDS.hip_er={view:'side',badge:'FEET END',p:proneP(false),shot:'both hips and knees',crop:p=>[p.head,p.fAn,p.nAn,add(p.fAn,[0,24]),add(p.head,[0,-30])],inset:(x0,y0,S)=>inset(x0,y0,S,'hip_er')};
CARDS.hip_ir={view:'side',badge:'FEET END',p:proneP(true),shot:'both hips and knees',crop:p=>[p.head,p.fAn,p.nAn,add(p.fAn,[0,24]),add(p.head,[0,-30])],inset:(x0,y0,S)=>inset(x0,y0,S,'hip_ir')};
CARDS.faber={view:'front',badge:'FEET END',p:{upperL:-6,upperR:6,thighL:-1,shinL:-1,thighR:54,shinR:-76,hot:['adductors'],
    props:p=>`<rect x="-27" y="-96" width="54" height="196" rx="4" fill="#dfe3e7" stroke="#b4bcc4" stroke-width=".8"/>`},shot:'both hips and knees',
  crop:p=>[p.head,p.anL,p.knR,add(p.knR,[30,0]),add(p.anL,[-20,0])],inset:(x0,y0,S)=>inset(x0,y0,S,'faber')};
CARDS.sh_abd={view:'front',p:{upperL:-8,upperR:-168,foreR:-172,hot:['lats','chest','traps']},shot:'head to hips',
  crop:p=>[add(p.head,[0,-4]),p.hpL,p.hpR,add(p.shL,[-10,0]),add(p.elR,[16,0])],prot:p=>[p.shR,90,-1,180,0.24,[[0,'0°'],[90,'90°'],[180,'180°']]]};

CARDS.sh_er0={view:'front',p:{upperL:-4,foreL:-94,upperR:4,foreR:94,hot:['chest','cuff']},shot:'head to hips',
  crop:p=>[add(p.head,[0,-34]),p.hpL,p.hpR,add(p.handL,[-6,0]),add(p.handR,[6,0])],inset:(x0,y0,S)=>inset(x0,y0,S,'er0')};

// spine ruler for the hand-behind-back card
function ruler(p,Lv){const T=p.T;let o='';const x=T(0,0)[0];
  o+=`<path d="M${f1(T(0,0)[0])},${f1(T(0,0)[1])} L${f1(T(.84,0)[0])},${f1(T(.84,0)[1])}" stroke="#d61f3a" stroke-width="1" stroke-dasharray="2.4 2"/>`;
  for(const[n,f]of Lv){if(n==='T12'||n==='Buttock')continue;const y=T(f/100*.96,0)[1];o+=`<path d="M${f1(x-3)} ${f1(y)}H${f1(x+3)}" stroke="#d61f3a" stroke-width="1"/>`;
    if(['Sacrum','L3','L1','T7'].includes(n))o+=`<text x="${f1(x+4.5)}" y="${f1(y+2)}" font-size="5.6" font-weight="700" fill="#d61f3a" stroke="#fff" stroke-width="1.2" paint-order="stroke" font-family="Inter,sans-serif">${n}</text>`}
  return o}

// the arm behind the back for the functional IR card (drawn over the back)
function behindBack(g,p){const s=p.shL,el=add(s,[-1,27]),hand=p.T(.6,1);
  const up=new Seg(s,el,[PROF.upperF[1],PROF.upperF[0]]),fo=new Seg(el,hand,[[3.4,3.6,3.2,2.8,2.6,2.4],[3.4,3.6,3.2,2.8,2.6,2.4]]);
  g.skin(up.outline(.3,.4));let[m,f]=up.musc(-1,.2,.9,-.6,5);g.muscle(m,f,false);
  g.skin(fo.outline(.3,.6));[m,f]=fo.musc(1,.05,.75,-.5,5);g.muscle(m,f,false);
  const hd=new Seg(hand,add(hand,mul(fo.d,8)),[[2.8,3,2.8,2.4,1.8,1.2],[2.8,3,2.8,2.4,1.8,1.2]]);g.skin(hd.outline(.1,.8));
  const d=sub(el,s),u=mul(d,1/len(d)),n=[u[1],-u[0]],P=(x,y)=>add(add(s,mul(u,y)),mul(n,x));const F=[];for(let k=-5;k<=5;k+=2)F.push([P(k*.85,-5.4),P(k*.8,3),P(k*.25,13.5)]);
  g.muscle([P(-7.6,-3),P(-3.6,-7.4),P(2.8,-7.4),P(7.4,-3),P(7,4),P(5,10),P(1.4,15.5),P(-2.4,12.5),P(-6.6,5)],F,false);
  return add(hand,mul(fo.d,8))}

function camBadge(x,y,s,label){return`<g transform="translate(${f1(x)},${f1(y)}) scale(${s.toFixed(4)})"><rect width="${label.length*7+30}" height="22" rx="11" fill="#121417"/><rect x="8" y="7" width="12" height="9" rx="2" fill="#fff"/><path d="M20 9.5l4-2.5v8l-4-2.5z" fill="#fff"/><text x="29" y="15.5" font-size="10" font-weight="700" fill="#fff" font-family="Inter,sans-serif">${label}</text></g>`}
const VIEWLAB={side:'SIDE',front:'FRONT',back:'BEHIND',lying:'LYING'};

function cardSVG(key,levels){const c=CARDS[key];if(!c)return null;
  let g;if(c.view==='side')g=side(c.p);else g=frontBack(c.p,c.view==='back');
  const p=g.pts;let handTip=null;if(key==='sh_fir')handTip=behindBack(g,p);
  // crop: bounding box of the chosen points, padded, made square
  const C=c.crop(p);if(handTip)C.push(handTip);
  let x0=Math.min(...C.map(q=>q[0])),x1=Math.max(...C.map(q=>q[0])),y0=Math.min(...C.map(q=>q[1])),y1=Math.max(...C.map(q=>q[1]));
  const pad=Math.max(x1-x0,y1-y0)*.12;x0-=pad;x1+=pad;y0-=pad*1.2;y1+=pad*1.7;
  const w=x1-x0,h=y1-y0,S=Math.max(w,h);x0-=(S-w)/2;y0-=(S-h)/2;
  let over='';
  if(c.floor){const fy=c.floor(p);over+=`<rect x="${f1(x0)}" y="${f1(fy)}" width="${f1(S)}" height="${f1(S)}" fill="#eceff2"/>`+floor(fy,x0,x0+S)}
  let top='';
  if(c.prot){const[cc,ref,sw,to,r,l]=c.prot(p);top+=protractor(cc,ref,sw,to,r*S,l,S)}
  if(c.ruler&&levels){top+=ruler(p,levels);const h2=handTip;top+=`<circle cx="${f1(h2[0])}" cy="${f1(h2[1])}" r="1.8" fill="#fff" stroke="#d61f3a" stroke-width="1"/>`}
  if(c.inset)top+=c.inset(x0,y0,S);
  const k=S/150;top+=camBadge(x0+4*k,y0+S-4*k-22*k*.62,k*.62,c.badge||VIEWLAB[c.view]);
  top+=`<text x="${f1(x0+S-4*k)}" y="${f1(y0+S-6.5*k)}" font-size="${f1(6.2*k)}" text-anchor="end" fill="#4b5560" stroke="#fff" stroke-width="${f1(2*k)}" paint-order="stroke" font-family="Inter,sans-serif">In shot: ${c.shot}</text>`;
  return`<svg viewBox="${f1(x0)} ${f1(y0)} ${f1(S)} ${f1(S)}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${key}">${g.defs()}<rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(S)}" height="${f1(S)}" fill="#fff"/>${over}${g.s}${top}</svg>`}

const api={cardSVG,CARDS};
if(typeof window!=='undefined')window.MCCards=api;
if(typeof module!=='undefined')module.exports=api;
})();
