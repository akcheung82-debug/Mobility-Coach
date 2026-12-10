/* ═══════════════════════════════════════════════════════════════════════
   MOBILITY COACH: THE TESTS
   Every range-of-motion test lives here. To add one, copy a block, rename the key,
   change the numbers and write a measure() function.

   Fields
     name, group ('shoulder' | 'hip' | 'knee' | 'spine'), order
     view      'side' | 'front' | 'lying'  (how the phone films the person)
     norm      typical full range in degrees (AAOS-style adult reference values)
     func      functional minimum: below this, everyday tasks get harder
     span      how far the protractor scale runs (degrees)
     setup     where to put the phone and how to stand
     move      the cue given while filming
     limits    the usual reasons the range is short
     anatomy   card picture (drawn by anatomy.js, same figures as Form Coach)
     views     camera views offered, first is the default: 'side' 'front' 'back' 'lying',
               'feet' (feet end, lying on the back), 'feetp' (feet end, lying face down),
               'prone' (lying face down, side view), 'head' (from the head end, on all fours)
     symptoms  optional 'where was it felt' choices for the notes
               setup / move can be a string, or an object keyed by view
     comp      compensations to watch for: 'lean' (trunk tips sideways, front/back views),
               'shrug' (shoulder hitches up), 'arch' / 'stoop' (trunk tips back / forwards, side views)
     kind      'level' for the hand-behind-back test (reads a spine level, not degrees)
     measure   (P, side, view) → {val, c, ref, pos, end, act, warn}  or  {lost:[indices]}
                 P    = the 33 tracked body points, in pixels {x,y,v}
                 side = 'L' or 'R' (the person's own left or right)
                 val  = the angle in degrees
                 c    = protractor centre (the joint), ref = the 0° direction,
                 pos  = the direction the angle grows in, end = the moving point
                 act  = tracked points to draw in red
     drills    ways to improve the range. easy:true marks the gentle version to start
               older or sore clients on.
   ═══════════════════════════════════════════════════════════════════════ */
(()=>{
// ── maths on 2D points ──
const sub=(a,b)=>[a.x-b.x,a.y-b.y],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],crs=(a,b)=>a[0]*b[1]-a[1]*b[0],len=a=>Math.hypot(a[0],a[1]);
const DEG=180/Math.PI,ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,dot(a,b)/((len(a)*len(b))||1))))*DEG;
const sang=(a,b,pos)=>{const s=Math.atan2(crs(a,b),dot(a,b))*DEG;return crs(a,pos)>=0?s:-s}; // signed: + towards pos
const perp=(d,toward)=>{const n=[-d[1],d[0]];return dot(n,toward)>=0?n:[-n[0],-n[1]]};
const neg=a=>[-a[0],-a[1]],mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,v:Math.min(a.v,b.v)});
const IDX={L:{sh:11,el:13,wr:15,hip:23,kn:25,an:27,heel:29,toe:31,ear:7,eye:2},R:{sh:12,el:14,wr:16,hip:24,kn:26,an:28,heel:30,toe:32,ear:8,eye:5}};
const other=s=>s==='L'?'R':'L';
function pts(P,side,keys,minV=.4){const J=IDX[side],O=IDX[other(side)],o={},lost=[];
  for(const k of keys){const far=k.startsWith('o'),kk=far?k.slice(1):k,i=far?O[kk]:k==='nose'?0:J[kk];o[k]=P[i];if(!P[i]||P[i].v<minV)lost.push(i)}
  return lost.length?{lost}:o}
const facing=(P,J)=>{const n=P[0],e=J.ear;return[n.x-e.x>=0?1:-1,0]}; // which way the person faces in a side view
const act=(side,keys)=>keys.map(k=>k.startsWith('o')?IDX[other(side)][k.slice(1)]:IDX[side][k]);
const kneeBend=J=>ang(sub(J.kn,J.hip),sub(J.an,J.kn));

// ── shared measures ──
function shoulderSagittal(P,side,ext){
  const J=pts(P,side,['sh','el','wr','hip','ear','nose']);if(J.lost)return J;
  const D=sub(J.hip,J.sh),Fw=perp(D,facing(P,J)),arm=sub(J.el,J.sh);let t=sang(D,arm,Fw);
  if(!ext&&t<-150)t+=360;
  return{val:Math.max(0,ext?-t:t),c:J.sh,ref:D,pos:ext?neg(Fw):Fw,end:J.wr,act:act(side,['sh','el','wr','hip'])}}
function shoulderRot(P,side,ir,view){
  if(view==='lying'){ // on the back, arm out at 90°, forearm vertical = 0° (as with a goniometer on a plinth)
    const J=pts(P,side,['sh','el','wr','hip']);if(J.lost)return J;
    const up=[0,-1],head=[J.sh.x-J.hip.x>=0?1:-1,0],fo=sub(J.wr,J.el),t=sang(up,fo,head);
    return{val:Math.max(0,ir?-t:t),c:J.el,ref:up,pos:ir?neg(head):head,end:J.wr,act:act(side,['sh','el','wr'])}}
  const J=pts(P,side,['sh','el','wr','hip','ear','nose']);if(J.lost)return J;
  const D=sub(J.hip,J.sh),Up=neg(D),Fw=perp(D,facing(P,J)),fo=sub(J.wr,J.el),t=sang(Fw,fo,Up);
  const up=len(sub(J.el,J.sh)),fl=len(fo);
  return{val:Math.max(0,ir?-t:t),c:J.el,ref:Fw,pos:ir?D:Up,end:J.wr,act:act(side,['sh','el','wr']),
    warn:up>.75*fl?'Elbow out to the side at shoulder height, bent to 90°':''}}
function hipSagittal(P,side,ext){
  const J=pts(P,side,['sh','hip','kn','an','ear','nose']);if(J.lost)return J;
  const D=sub(J.hip,J.sh),Fw=perp(D,facing(P,J)),t=sang(D,sub(J.kn,J.hip),Fw);
  return{val:Math.max(0,ext?-t:t),c:J.hip,ref:D,pos:ext?neg(Fw):Fw,end:J.kn,act:act(side,['hip','kn','an']),
    warn:ext&&kneeBend(J)>60?'Keep the knee softly bent, not folded up':''}}

// prone hip rotation, filmed from the feet end: shin straight up = 0°, foot in (towards the other leg) = external rotation
function hipRotProne(P,side,ir){const J=pts(P,side,['hip','ohip','kn','an']);if(J.lost)return J;
  const lat=sub(J.hip,J.ohip),up=perp(lat,[0,-1]),sn=sub(J.an,J.kn),t=sang(up,sn,neg(lat));
  return{val:Math.max(0,ir?-t:t),c:J.kn,ref:up,pos:ir?lat:neg(lat),end:J.an,act:act(side,['hip','kn','an'])}}
const T={
// ═════════════ SHOULDER ═════════════
sh_flex:{name:'Shoulder flexion',group:'shoulder',order:1,views:['side'],comp:['arch'],norm:180,func:120,span:190,
  setup:'Phone side-on at chest height, 2–3 m away. Stand tall with the tested side nearest the camera, arm by your side.',
  move:'Thumb up, keep the elbow straight and raise the arm forwards and up as high as it goes. Ribs down — don’t arch the back.',
  limits:'Tight lats and pecs, a stiff upper back (thoracic spine) that can’t extend, or weak lower traps that can’t rotate the shoulder blade up.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:172,fore:174},t:['back','chest'],m:'Lats · pecs · upper back'},
  measure:(P,s)=>shoulderSagittal(P,s,false),
  drills:[
    {n:'Bench lat stretch',dose:'3 × 30–45 s',how:'Kneel, elbows on a bench, hands together with a dowel. Sit the hips back and let the chest sink.'},
    {n:'Foam-roller thoracic extensions',dose:'2 × 8',how:'Roller across the upper back, hands behind the head. Extend over it, move up a segment, repeat.'},
    {n:'Wall slides with lift-off',dose:'2 × 10',how:'Forearms on the wall, slide up, then lift the hands off for 2 s at the top. Ribs stay down.'},
    {n:'Table slides (seated)',dose:'2 × 10, 3 s hold',how:'Sit at a table, hands on a towel, slide forwards as far as is comfortable, hold, return.',easy:true},
    {n:'Stick-assisted lying flexion',dose:'2 × 10',how:'Lie on your back holding a broom handle. Use both arms to lift it overhead towards the floor.',easy:true}]},
sh_ext:{name:'Shoulder extension',group:'shoulder',order:2,views:['side'],comp:['stoop'],norm:60,func:40,span:90,
  setup:'Phone side-on at chest height. Stand tall, tested side to the camera.',
  move:'Keep the elbow straight and take the arm back behind you as far as it goes, without leaning forwards or rolling the shoulder.',
  limits:'Tight front delts, pecs and biceps, or a shoulder that rolls forwards (protracted) at rest.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:-52,fore:-48},t:['chest','delts','biceps'],m:'Front delts · pecs · biceps'},
  measure:(P,s)=>shoulderSagittal(P,s,true),
  drills:[
    {n:'Hands-behind chest opener',dose:'3 × 20–30 s',how:'Clasp the hands (or a towel) behind the back, squeeze shoulder blades and lift the hands slightly.'},
    {n:'Bench-dip position stretch',dose:'3 × 20 s',how:'Hands on a bench behind you, slowly sink the hips until a stretch is felt in the front of the shoulders.'},
    {n:'Prone arm lifts',dose:'2 × 12',how:'Lie face down, arms by sides, palms up. Lift the arms towards the ceiling, hold 2 s.'},
    {n:'Towel slide behind back',dose:'2 × 10',how:'Standing, hold a towel behind you and gently slide the hands back and up.',easy:true}]},
sh_abd:{name:'Shoulder abduction',group:'shoulder',order:3,views:['front','back'],comp:['lean','shrug'],norm:180,func:120,span:190,
  setup:{back:'Phone behind the person at chest height, 2–3 m away, top off or a fitted top so the shoulder blades show. From behind you can see the shoulder blade hitch or wing as the arm goes up.',
    front:'Phone facing the person at chest height, 2–3 m away, whole upper body and hips in shot.'},
  move:'Palm up, raise the arm out to the side and up overhead. Don’t lean the body away.',
  limits:'Tight lats and pecs, shoulder impingement (pinch at 70–120°), or weak rotator cuff and serratus.',
  anatomy:{front:true,abd:168,noDb:true,t:['delts','traps'],m:'Lats · pecs · lower traps'},
  measure:(P,side)=>{const J=pts(P,side,['sh','el','wr','hip','osh','ohip']);if(J.lost)return J;
    const D=sub(mid(J.hip,J.ohip),mid(J.sh,J.osh)),lat=sub(J.sh,J.osh),arm=sub(J.el,J.sh);let a=ang(D,arm);if(dot(arm,lat)<0&&a<90)a=0;
    return{val:a,c:J.sh,ref:D,pos:perp(D,lat),end:J.wr,act:act(side,['sh','el','wr'])}},
  drills:[
    {n:'Wall angels',dose:'2 × 10',how:'Back flat to the wall, arms in a W, slide up to a Y keeping the forearms near the wall.'},
    {n:'Child’s pose side reach',dose:'3 × 30 s each side',how:'From child’s pose, walk both hands to one side to stretch the lat on the opposite side.'},
    {n:'Side-lying arm sweeps',dose:'2 × 8 each side',how:'Lie on your side, knees bent, and sweep the top arm in a big arc overhead and back.'},
    {n:'Pendulum swings',dose:'1 min',how:'Lean on a table with one hand and let the other arm hang and swing gently in circles.',easy:true},
    {n:'Seated table side slides',dose:'2 × 10',how:'Sit side-on to a table, slide the hand out along it, letting the arm rise.',easy:true}]},
sh_er:{name:'External rotation at 90°',group:'shoulder',order:4,views:['lying','side'],norm:90,func:45,span:120,
  setup:{lying:'Lie on the back on a bench or mat, a small towel under the elbow so the upper arm is level with the shoulder. Phone side-on at bench height, level with the shoulder, tested side nearest the camera. The bench steadies the shoulder blade, so this is the more accurate way.',
    side:'Phone side-on at shoulder height. Stand tall, tested side nearest the camera.'},
  move:{lying:'Arm out at 90°, elbow bent to 90°, forearm pointing at the ceiling. Let the hand fall back towards the head end of the bench. Keep the shoulder blade and elbow still.',
    side:'Lift the elbow out to the side to shoulder height, bent to 90°, forearm pointing forwards. Rotate the hand back and up towards the ceiling — keep the elbow where it is.'},
  limits:'Tight pecs and subscapularis, a stiff front shoulder capsule, or a stiff upper back.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:90,fore:178,hand:180},t:['chest','delts'],m:'Pecs · subscapularis · front capsule'},
  measure:(P,s,v)=>shoulderRot(P,s,false,v),
  drills:[
    {n:'Doorway pec stretch at 90°',dose:'3 × 30 s',how:'Forearm on the door frame, elbow at shoulder height. Step through gently.'},
    {n:'Lying stick-assisted rotation',dose:'2 × 10, 3 s hold',how:'Lie on your back, elbow at 90° out to the side. Use a stick in the other hand to push the forearm back.'},
    {n:'Side-lying dumbbell rotation',dose:'2 × 12–15',how:'Light dumbbell, towel under the elbow. Rotate the forearm up slowly — strength through the new range.'},
    {n:'Band rotation, elbow at side',dose:'2 × 15',how:'Elbow tucked in with a rolled towel, rotate the hand out against a light band.',easy:true}]},
sh_er0:{name:'External rotation, elbow at side',group:'shoulder',order:4.5,views:['front'],comp:['lean'],norm:70,func:40,span:100,
  setup:'Stand facing the phone at chest height, 2–3 m away, head to hips in shot. Roll a small towel and tuck it under the tested arm so the elbow stays against your side. The dial on screen shows the turn as if you were looking down from above.',
  move:'Elbow tucked in at your side and bent to 90°, palms up, forearm pointing straight at the phone. Keeping the elbow in, turn the hand out to the side as far as it goes. Don’t lean back or let the elbow drift away from the body.',
  limits:'Tight pecs and subscapularis, a stiff front shoulder capsule, or weak rear rotator cuff. Losing rotation with the elbow at the side is one of the first signs of a frozen shoulder.',
  anatomy:{front:true,abd:6,noDb:true,t:['chest','delts'],m:'Pecs · subscapularis · front capsule'},
  // From the front, a forearm turned out by θ reaches sideways by sin θ × its length. The forearm's length comes from the upper arm
  // (forearm ≈ 0.82 × upper arm) or from what's seen when it's turned right out, whichever is longer.
  measure:(P,side)=>{const J=pts(P,side,['sh','el','wr','osh','hip']);if(J.lost)return J;
    const lat=sub(J.sh,J.osh),Ll=len(lat)||1,u=[lat[0]/Ll,lat[1]/Ll],D=sub(J.hip,J.sh),Dl=len(D)||1,dn=[D[0]/Dl,D[1]/Dl];
    const up=len(sub(J.el,J.sh)),fo=sub(J.wr,J.el),L=Math.max(.82*up,len(fo),1),s=Math.max(-1,Math.min(1,dot(fo,u)/L)),t=Math.asin(s)*180/Math.PI;
    const drift=Math.abs(dot(sub(J.el,J.sh),u))>.35*up,droop=dot(fo,dn)>.55*L;
    return{val:Math.max(0,t),c:J.el,ref:dn,pos:u,end:J.wr,act:act(side,['sh','el','wr']),
      warn:drift?'Keep the elbow tucked in at your side — a rolled towel under the arm helps':droop?'Keep the elbow bent to 90°, forearm level with the floor':''}},
  drills:[
    {n:'Band rotation, elbow at side',dose:'2 × 15',how:'Elbow tucked in against a rolled towel, palm in, rotate the hand out against a light band and back slowly.'},
    {n:'Doorway stretch, elbow at side',dose:'3 × 30 s',how:'Elbow bent at your side, palm on the door frame. Turn the body away from the hand until you feel the front of the shoulder stretch.'},
    {n:'Stick-assisted rotation',dose:'2 × 10, 3 s hold',how:'Standing, elbows at your sides, hold a stick in both hands. Use the other hand to push the tested hand out to the side.'},
    {n:'Side-lying dumbbell rotation',dose:'2 × 12–15',how:'Lie on the other side, towel under the elbow, and rotate a light dumbbell up slowly.'},
    {n:'Table slide rotation',dose:'2 × 10',how:'Seated side-on to a table, forearm on it, elbow at your side. Slide the hand out across the table and back.',easy:true}]},
sh_ir:{name:'Internal rotation at 90°',group:'shoulder',order:5,views:['lying','side'],norm:70,func:45,span:100,
  setup:{lying:'Lie on the back on a bench or mat, a small towel under the elbow. Phone side-on at bench height, level with the shoulder, tested side nearest the camera. Hold the front of the shoulder down lightly so it can’t roll forwards.',
    side:'Phone side-on at shoulder height. Stand tall, tested side nearest the camera.'},
  move:{lying:'Arm out at 90°, elbow bent to 90°, forearm pointing at the ceiling. Let the hand fall forwards towards the feet end of the bench, stopping when the shoulder starts to lift.',
    side:'Elbow out to the side at shoulder height, bent to 90°, forearm pointing forwards. Rotate the hand forwards and down — don’t let the shoulder roll forward.'},
  limits:'A tight back of the shoulder (posterior capsule, infraspinatus, teres minor) — common in throwers, climbers and heavy pressers.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:90,fore:22,hand:22},t:['delts','back'],m:'Rear cuff · posterior capsule'},
  measure:(P,s,v)=>shoulderRot(P,s,true,v),
  drills:[
    {n:'Sleeper stretch',dose:'3 × 30 s, gentle',how:'Lie on the tested side, elbow in front at 90°. Use the other hand to ease the forearm towards the floor.'},
    {n:'Cross-body stretch',dose:'3 × 30 s',how:'Pull the arm across the chest at shoulder height, keeping the shoulder blade down.'},
    {n:'Towel internal-rotation stretch',dose:'3 × 20 s',how:'Towel over the shoulder, tested hand behind the back. Pull the towel up with the top hand.'},
    {n:'Supported cross-body stretch',dose:'3 × 20 s',how:'Seated, rest the arm on a pillow and let the other hand ease it across.',easy:true}]},

sh_fir:{name:'Hand behind back (functional IR)',group:'shoulder',order:6,views:['back'],comp:['lean'],kind:'level',norm:66,func:44,span:85,
  setup:'Phone behind the person at mid-back height, 2–3 m away. Fitted top or top off so the spine shows; whole back from hips to head in shot.',
  move:'Reach the hand up behind the back, thumb up the middle of the spine, as high as it goes. Stand tall — don’t lean or twist.',
  limits:'Tight back of the shoulder (posterior capsule and rotator cuff), stiff shoulder blade, or a painful shoulder. Losing this early is common in frozen shoulder.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:-32,fore:-168,hand:-170},t:['delts','back'],m:'Rear cuff · posterior capsule · pecs'},
  measure:(P,side)=>{const J=pts(P,side,['sh','osh','hip','ohip']);if(J.lost)return J;
    const i=IDX[side],cand=[side==='L'?21:22,side==='L'?19:20,i.wr].map(k=>P[k]).filter(p=>p&&p.v>.3);if(!cand.length)return{lost:[i.wr]};
    const hd=cand.reduce((a,b)=>b.y<a.y?b:a),hm=mid(J.hip,J.ohip),sm=mid(J.sh,J.osh),ax=sub(sm,hm),L=len(ax)||1,f=dot(sub(hd,hm),ax)/(L*L);
    return{val:Math.max(0,f*100),c:hm,ax,hand:hd,act:act(side,['sh','el','wr'])}},
  drills:[
    {n:'Towel stretch behind the back',dose:'3 × 20–30 s',how:'Towel over the opposite shoulder, tested hand behind the back holding the bottom. Pull the towel up with the top hand.'},
    {n:'Sleeper stretch',dose:'3 × 30 s, gentle',how:'Lie on the tested side, elbow in front at 90°. Ease the forearm down towards the floor with the other hand.'},
    {n:'Cross-body stretch',dose:'3 × 30 s',how:'Pull the arm across the chest at shoulder height, shoulder blade kept down.'},
    {n:'Hand slides up the back',dose:'2 × 10',how:'Hand behind the back, slide it up the spine as far as is comfortable and back down.'},
    {n:'Door-frame slide',dose:'2 × 10',how:'Stand with your back to a door frame, hand behind you on the edge, and slide it up a little at a time.',easy:true}]},

sh_er_prone:{name:'External rotation lying face down',group:'shoulder',order:7,views:['prone'],comp:['lift'],norm:90,func:60,span:130,
  setup:'Lie face down on a bench with the tested shoulder at the edge nearest the camera. Phone side-on at bench height, level with the shoulder, 2–3 m away, so head to hips is in shot.',
  move:'Arm out to the side at shoulder level, elbow bent to 90°, forearm hanging straight down off the bench. Rotate the hand forwards and up towards the head, keeping the elbow still and the chest flat. On the floor, start with the forearms flat by the head (90°) and lift the hands.',
  limits:'Tight pecs and subscapularis, a stiff front shoulder capsule, or weak rear rotator cuff. Lying face down takes away the help from arching the back, so it’s a stricter test than standing.',
  anatomy:{p:{lean:0,thigh:0,shin:0,foot:92,upper:90,fore:178,hand:180},t:['chest','delts'],m:'Pecs · subscapularis · front capsule'},
  measure:(P,side)=>{const J=pts(P,side,['sh','el','wr','hip']);if(J.lost)return J;
    const down=[0,1],head=[J.sh.x-J.hip.x>=0?1:-1,0],fo=sub(J.wr,J.el),t=sang(down,fo,head);
    return{val:Math.max(0,t),c:J.el,ref:down,pos:head,end:J.wr,act:act(side,['sh','el','wr']),
      warn:len(sub(J.el,J.sh))>.75*len(fo)?'Elbow out to the side, level with the shoulder':''}},
  drills:[
    {n:'Prone W lifts',dose:'2 × 10, 2 s hold',how:'Face down, arms in a W by the head. Squeeze the shoulder blades and lift the hands and elbows a little off the floor.'},
    {n:'Doorway pec stretch at 90°',dose:'3 × 30 s',how:'Forearm on the door frame, elbow at shoulder height, step through gently.'},
    {n:'Lying stick-assisted rotation',dose:'2 × 10, 3 s hold',how:'On your back, elbow out at 90°. Use a stick in the other hand to ease the forearm back.'},
    {n:'Side-lying dumbbell rotation',dose:'2 × 12–15',how:'Light dumbbell, towel under the elbow, rotate the forearm up slowly.'},
    {n:'Band rotation, elbow at side',dose:'2 × 15',how:'Elbow tucked in against a rolled towel, rotate the hand out against a light band.',easy:true}]},

// ═════════════ HIP ═════════════
hip_flex:{name:'Hip flexion',group:'hip',order:1,views:['side'],comp:[],norm:120,func:90,span:140,
  setup:'Phone side-on at hip height, whole body in shot. Hold a wall or chair for balance if needed.',
  move:'Stand tall, lift the knee towards the chest and pull it in with your hands. Don’t round the lower back.',
  limits:'Tight glutes and hip capsule, or a pinch at the front of the hip (worth checking if it hurts).',
  anatomy:{p:{lean:0,thigh:118,shin:8,foot:100,thigh2:0,shin2:0,foot2:92,upper:55,fore:105},t:['glutes','hamstrings'],m:'Glutes · hip capsule'},
  measure:(P,s)=>hipSagittal(P,s,false),
  drills:[
    {n:'Quadruped rock-backs',dose:'2 × 10',how:'On hands and knees, keep a neutral back and rock the hips back towards the heels.'},
    {n:'Knee hugs (lying)',dose:'3 × 30 s each side',how:'Lie on your back and pull one knee to the chest, other leg long.'},
    {n:'Figure-4 glute stretch',dose:'3 × 30 s each side',how:'Ankle over the opposite knee, pull the thigh in towards you.'},
    {n:'Seated assisted knee lifts',dose:'2 × 10',how:'Sit on a chair, lift one knee and help it up with your hands, hold 3 s.',easy:true}]},
hip_ext:{name:'Hip extension',group:'hip',order:2,views:['side'],comp:['stoop'],norm:20,func:10,span:45,
  setup:'Phone side-on at hip height. Hold a wall or chair in front of you.',
  move:'Stand tall, squeeze the glute and take the straight leg back without arching the lower back or leaning forwards.',
  limits:'Tight hip flexors (psoas, rectus femoris) from long hours sitting, or glutes that aren’t switching on.',
  anatomy:{p:{lean:-2,thigh:-24,shin:-30,foot:70,thigh2:0,shin2:0,upper:12,fore:30},t:['quads'],m:'Hip flexors · rectus femoris'},
  measure:(P,s)=>hipSagittal(P,s,true),
  drills:[
    {n:'Half-kneeling hip-flexor stretch',dose:'3 × 30–45 s each side',how:'Back knee down, tuck the pelvis under and squeeze that glute. Shift forwards an inch.'},
    {n:'Couch stretch',dose:'2 × 45 s each side',how:'Back shin up a wall or sofa, front foot forward. Advanced — build up to it.'},
    {n:'Glute bridges',dose:'2 × 12, 2 s hold',how:'Drive through the heels to full hip extension; ribs down, glutes tight at the top.'},
    {n:'Standing hip-flexor stretch',dose:'3 × 30 s each side',how:'Hold a chair, staggered stance, tuck the pelvis and lean the body gently forwards.',easy:true}]},
hip_slr:{name:'Straight-leg raise',group:'hip',order:3,views:['lying'],comp:[],norm:80,func:60,span:110,
  setup:'Lie on your back on a mat. Phone side-on at mat height, 2–3 m away, whole body in shot. Tested leg nearest the camera.',
  move:'Keep both knees straight and the other leg flat. Lift the tested leg as high as it goes (or have the coach lift it).',
  limits:'Tight hamstrings and calves, or a sensitive sciatic nerve (tingling down the leg — don’t push into that).',
  anatomy:{p:{lean:-90,thigh:160,shin:160,foot:250,thigh2:90,shin2:90,foot2:180,upper:88,fore:90},t:['hamstrings','calves'],m:'Hamstrings · calves'},
  measure:(P,side)=>{const J=pts(P,side,['sh','hip','kn','an']);if(J.lost)return J;
    const D=sub(J.hip,J.sh),leg=sub(J.an,J.hip);
    return{val:ang(D,leg),c:J.hip,ref:D,pos:perp(D,leg),end:J.an,act:act(side,['hip','kn','an']),warn:kneeBend(J)>15?'Keep the knee straight':''}},
  drills:[
    {n:'Strap hamstring stretch',dose:'3 × 30 s each side',how:'Lying, strap round the foot, keep the knee straight and pull the leg up.'},
    {n:'Active leg lowers',dose:'2 × 8 each side',how:'Both legs up, slowly lower one to the floor and back, keeping the other still.'},
    {n:'Dowel Romanian deadlift',dose:'2 × 10',how:'Hinge at the hips, long spine, soft knees. Reach the hips back until the hamstrings tighten.'},
    {n:'Seated chair hamstring stretch',dose:'3 × 30 s each side',how:'Sit on the edge of a chair, one leg straight with heel down, lean forwards from the hips.',easy:true}]},
hip_abd:{name:'Hip abduction',group:'hip',order:4,views:['front','back'],comp:['lean'],norm:45,func:25,span:70,
  setup:'Phone facing you at hip height, whole body in shot. Hold a chair at your side if needed.',
  move:'Toes pointing forwards, lift the straight leg out to the side. Don’t lean the body over.',
  limits:'Tight adductors (inner thigh) or weak glute medius.',
  anatomy:{front:true,abd:12,legAbd:38,noDb:true,t:['quads'],m:'Adductors · glute med'},
  measure:(P,side)=>{const J=pts(P,side,['sh','hip','kn','an','ohip']);if(J.lost)return J;
    const pel=sub(J.hip,J.ohip),down=perp(pel,sub(J.hip,J.sh)),th=sub(J.kn,J.hip);let a=ang(down,th);if(dot(th,pel)<0)a=0;
    return{val:a,c:J.hip,ref:down,pos:pel,end:J.an,act:act(side,['hip','kn','an'])}},
  drills:[
    {n:'Adductor rock-backs',dose:'2 × 10 each side',how:'On hands and knees, one leg straight out to the side, rock the hips back.'},
    {n:'Cossack squats',dose:'2 × 6 each side',how:'Wide stance, shift into one hip, other leg straight with the toes up.'},
    {n:'Butterfly stretch',dose:'3 × 30 s',how:'Sit, soles together, tall spine. Ease the knees down.'},
    {n:'Standing side leg raises',dose:'2 × 10 each side',how:'Hold a chair, lift the leg out to the side slowly and lower with control.',easy:true}]},

faber:{name:'FABER (figure-4)',group:'hip',order:5,views:['feet'],comp:[],norm:75,func:60,span:90,
  setup:'Lie on the back on a bench or firm mat. Phone at the feet end, at bench height, 1.5–2 m away, pointing up the body so both hips and knees are in shot.',
  move:'Put the ankle of the tested leg on the other knee (figure 4) and let that knee fall out towards the bench. Coach: keep the other side of the pelvis down with a hand.',
  limits:'Tight adductors (groin) or hip capsule, or an irritated hip or sacroiliac (SI) joint. Where it’s felt matters as much as the angle: front of the hip or groin points to the hip joint; back of the pelvis points to the SI joint. Compare sides — a knee that stays clearly higher than the other side is a positive sign. Reference values are a guide only.',
  symptoms:['Groin / front of hip','Back of pelvis (SI)','Side of hip','No pain'],
  anatomy:{front:true,abd:12,legAbd:40,noDb:true,t:['quads'],m:'Adductors · hip capsule · SI joint'},
  measure:(P,side)=>{const J=pts(P,side,['hip','ohip','kn','okn','an']);if(J.lost)return J;
    const pel=sub(J.hip,J.ohip),up=perp(pel,[0,-1]),th=sub(J.kn,J.hip);let e=ang(pel,th);if(dot(th,up)<0)e=0;
    return{val:Math.max(0,Math.min(90,90-e)),c:J.hip,ref:up,pos:pel,end:J.kn,act:act(side,['hip','kn','an']),
      warn:len(sub(J.an,J.okn))>len(th)*.75?'Rest the ankle on the other knee (figure 4)':''}},
  drills:[
    {n:'Butterfly stretch',dose:'3 × 30 s',how:'Sit tall, soles together, and ease the knees down. Lean forwards from the hips for more.'},
    {n:'90/90 hip switches',dose:'2 × 8 each way',how:'Sit with both knees bent at 90°, one in front and one to the side. Rotate the knees over to the other side, chest tall.'},
    {n:'Lying figure-4 stretch',dose:'3 × 30 s each side',how:'On your back, ankle over the other knee, pull that thigh in towards you.'},
    {n:'Adductor rock-backs',dose:'2 × 10 each side',how:'On hands and knees, one leg out to the side, rock the hips back.'},
    {n:'Lying butterfly knee drops',dose:'2 × 10',how:'On your back, soles together, let the knees fall out slowly and bring them back up.',easy:true},
    {n:'Seated figure-4',dose:'3 × 20 s each side',how:'Sit on a chair, ankle on the other knee, and press the knee down gently.',easy:true}]},
hip_er:{name:'Hip external rotation (prone)',group:'hip',order:6,views:['feetp'],comp:[],norm:45,func:30,span:70,
  setup:'Lie face down on a bench or firm mat. Phone at the feet end, at bench height, 1.5–2 m away, pointing up the body so both hips and the bent knee are in shot.',
  move:'Bend the tested knee to 90°, shin pointing at the ceiling. Let the foot fall inwards, across towards the other leg. Keep both hips flat on the bench.',
  limits:'Tight hip internal rotators (front of the glute med, TFL) and the front of the hip capsule. Loss of rotation is often the first sign of a stiff or arthritic hip.',
  anatomy:{p:{lean:90,thigh:-90,shin:180,foot:270},t:['glutes'],m:'Hip internal rotators · front hip capsule'},
  measure:(P,side)=>hipRotProne(P,side,false),
  drills:[
    {n:'Pigeon stretch',dose:'3 × 30–45 s each side',how:'Front shin across the body, back leg long. Sink the hips down evenly.'},
    {n:'90/90 hip switches',dose:'2 × 8 each way',how:'Both knees bent at 90°, rotate the knees from side to side, chest tall.'},
    {n:'Lying figure-4 stretch',dose:'3 × 30 s each side',how:'On your back, ankle over the other knee, pull that thigh in.'},
    {n:'Banded clamshells',dose:'2 × 15 each side',how:'Lying on your side, knees bent, open the top knee against a light band — strength through the range.'},
    {n:'Seated figure-4',dose:'3 × 20 s each side',how:'Sit on a chair, ankle on the other knee, press the knee down gently.',easy:true}]},
hip_ir:{name:'Hip internal rotation (prone)',group:'hip',order:7,views:['feetp'],comp:[],norm:40,func:25,span:70,
  setup:'Lie face down on a bench or firm mat. Phone at the feet end, at bench height, 1.5–2 m away, pointing up the body so both hips and the bent knee are in shot.',
  move:'Bend the tested knee to 90°, shin pointing at the ceiling. Let the foot fall outwards, away from the other leg. Keep both hips flat on the bench.',
  limits:'Tight deep hip rotators (piriformis and friends), glutes and the back of the hip capsule. Reduced hip internal rotation is linked with hip and lower-back pain.',
  anatomy:{p:{lean:90,thigh:-90,shin:180,foot:270},t:['glutes'],m:'Deep rotators · glutes · rear hip capsule'},
  measure:(P,side)=>hipRotProne(P,side,true),
  drills:[
    {n:'90/90 hip switches',dose:'2 × 8 each way',how:'Rotate both knees from side to side; the back leg works internal rotation.'},
    {n:'Lying windscreen wipers',dose:'2 × 10',how:'On your back, feet wide, let both knees fall inwards together and back.'},
    {n:'Piriformis stretch',dose:'3 × 30 s each side',how:'On your back, pull the knee across towards the opposite shoulder.'},
    {n:'Quadruped hip rotation rocks',dose:'2 × 10 each side',how:'On hands and knees, swing the foot of one leg out to the side, then rock the hips back.'},
    {n:'Seated windscreen wipers',dose:'2 × 10',how:'Sit on a chair, feet wide, let the knees drop in towards each other and back.',easy:true}]},

// ═════════════ KNEE & ANKLE ═════════════
knee_flex:{name:'Knee flexion',group:'knee',order:1,views:['side'],comp:[],norm:135,func:110,span:160,
  setup:'Phone side-on at knee height. Hold a wall or chair for balance.',
  move:'Stand tall, bend the knee and pull the heel to the bum, keeping the knees together. Or lie face down and bend the knee.',
  limits:'Tight quads, swelling in the knee, or stiffness after injury or surgery.',
  anatomy:{p:{lean:0,thigh:4,shin:-128,foot:-40,thigh2:0,shin2:0,foot2:92,upper:-22,fore:-70},t:['quads'],m:'Quads · knee joint'},
  measure:(P,side)=>{const J=pts(P,side,['hip','kn','an','sh','ear','nose']);if(J.lost)return J;
    const th=sub(J.kn,J.hip),sn=sub(J.an,J.kn),a=ang(th,sn);
    return{val:a,c:J.kn,ref:th,pos:a>5?perp(th,sn):perp(th,neg(facing(P,J))),end:J.an,act:act(side,['hip','kn','an'])}},
  drills:[
    {n:'Heel slides',dose:'2 × 15',how:'Lie on your back, slide the heel towards the bum, hold 2 s, slide back.'},
    {n:'Side-lying quad stretch',dose:'3 × 30 s each side',how:'Lying on your side, pull the top heel towards the bum, hips pushed slightly forwards.'},
    {n:'Foam-roll quads',dose:'60 s each side',how:'Slow passes from hip to just above the knee, pausing on tight spots.'},
    {n:'Seated heel slides',dose:'2 × 15',how:'Sit on a chair and slide the foot back under the chair as far as it’s comfortable.',easy:true}]},
ankle_df:{name:'Ankle dorsiflexion (knee to wall)',group:'knee',order:2,views:['side'],comp:[],norm:40,func:30,span:60,
  setup:'Phone side-on at ankle height, 1.5–2 m away. Tested foot forwards, toes facing a wall.',
  move:'Heel stays down. Drive the knee forwards over the toes towards the wall as far as it goes. Move the foot back until the knee only just touches.',
  limits:'Tight calves or Achilles, or a stiff ankle joint (often after sprains). Below about 35° squats and stairs tend to suffer.',
  anatomy:{p:{lean:6,thigh:52,shin:38,foot:92,thigh2:-25,shin2:-40,foot2:70,upper:40,fore:85},t:['calves'],m:'Calves · Achilles · ankle joint'},
  measure:(P,side)=>{const J=pts(P,side,['kn','an','heel','toe']);if(J.lost)return J;
    const up=[0,-1],sn=sub(J.kn,J.an),toes=sub(J.toe,J.heel);let a=ang(up,sn);if(dot(sn,toes)<0)a=0;
    return{val:a,c:J.an,ref:up,pos:[toes[0]>=0?1:-1,0],end:J.kn,act:act(side,['kn','an','heel','toe'])}},
  drills:[
    {n:'Knee-to-wall rocks',dose:'2 × 12 each side',how:'The test itself as a drill: rock the knee to the wall and back, heel down.'},
    {n:'Calf stretches (straight and bent knee)',dose:'2 × 30 s each, each side',how:'Hands on a wall, back heel down. Straight knee for the calf, bent knee for the deep calf.'},
    {n:'Banded ankle mobilisation',dose:'2 × 10 each side',how:'Band pulling the ankle back from in front, drive the knee forwards over the toes.'},
    {n:'Seated ankle rocks',dose:'2 × 15',how:'Sit with the foot flat and slide it back under the chair, heel down, then forwards.',easy:true}]},

// ═════════════ SPINE & NECK ═════════════
fwd_bend:{name:'Forward bend (toe touch)',group:'spine',order:1,views:['side'],comp:[],norm:110,func:70,span:140,
  setup:'Phone side-on at hip height, whole body in shot. Feet together.',
  move:'Knees straight, bend forwards from the hips and reach for the floor. Let the head relax.',
  limits:'Tight hamstrings and calves, a stiff lower back, or poor hip-hinge control.',
  anatomy:{p:{lean:112,thigh:0,shin:0,foot:92,upper:-12,fore:-12,headTilt:20},t:['hamstrings','back'],m:'Hamstrings · lower back · calves'},
  measure:(P,side)=>{const J=pts(P,side,['sh','hip','kn','an','ear','nose'],.3);if(J.lost)return J;
    const thUp=sub(J.hip,J.kn),tr=sub(J.sh,J.hip),F=facing(P,J);
    return{val:ang(thUp,tr),c:J.hip,ref:thUp,pos:perp(thUp,F),end:J.sh,act:act(side,['sh','hip','kn']),warn:kneeBend(J)>15?'Keep the knees straight':''}},
  drills:[
    {n:'Toes-elevated toe touches',dose:'2 × 10',how:'Toes on a weight plate, reach down slowly, squeeze the quads as you go.'},
    {n:'Hamstring floss',dose:'2 × 10 each side',how:'Lying, hold behind the thigh and straighten and bend the knee rhythmically.'},
    {n:'Cat–cow',dose:'2 × 10',how:'On hands and knees, round and arch the spine slowly through its full range.'},
    {n:'Seated reach to shins',dose:'2 × 8, 3 s hold',how:'Sit on a chair, legs out, slide the hands down the shins as far as is comfortable.',easy:true}]},
side_bend:{name:'Trunk side bend',group:'spine',order:2,views:['front','back'],comp:[],norm:35,func:20,span:60,
  setup:'Phone facing you at chest height, whole body in shot. Feet hip-width apart.',
  move:'Slide the hand down the side of the leg and bend straight sideways — don’t twist or lean forwards.',
  limits:'Tight obliques, quadratus lumborum and lats, or a stiff mid-back.',
  anatomy:{front:true,abd:14,noDb:true,t:['abs'],m:'Obliques · QL · lats'},
  measure:(P,side)=>{const J=pts(P,side,['sh','osh','hip','ohip']);if(J.lost)return J;
    // measured from the line square to the hips, so a tilted phone or a hip that hitches doesn't change the reading
    const ms=mid(J.sh,J.osh),mh=mid(J.hip,J.ohip),tr=sub(ms,mh),lat=sub(J.hip,J.ohip),up=perp(lat,[0,-1]);let a=ang(up,tr);if(dot(tr,lat)<0)a=0;
    return{val:a,c:mh,ref:up,pos:lat,end:ms,act:act(side,['sh','osh','hip','ohip'])}},
  drills:[
    {n:'Standing side bend with reach',dose:'2 × 8 each side',how:'Arm overhead, reach up and over, keeping both feet planted.'},
    {n:'Kneeling side stretch',dose:'3 × 30 s each side',how:'Kneel, one leg out to the side, reach over the top towards it.'},
    {n:'Quadruped thread the needle',dose:'2 × 8 each side',how:'Reach one arm under the body and then up to the ceiling to free the mid-back.'},
    {n:'Seated side bends',dose:'2 × 10 each side',how:'Sit tall on a chair, slide a hand down towards the floor and come back up.',easy:true}]},
t_rot:{name:'Thoracic rotation (lumbar-locked)',group:'spine',order:3,views:['head'],comp:[],norm:50,func:35,span:90,
  setup:'On all fours on a mat, then sit the hips back towards the heels and rest on the forearm of the side not being tested. Phone on the floor at the head end, 1.5–2 m away, standing level (not tilted), so both shoulders are in shot.',
  move:'Tested-side hand behind the head. Rotate the upper back to turn that elbow up towards the ceiling as far as it goes, keeping the hips back on the heels. The tested side is the way you turn.',
  limits:'A stiff mid-back (thoracic spine), tight pecs and lats, or a ribcage that doesn’t move. Sitting back on the heels locks the lower back, so this shows the upper back’s own rotation. Compare sides — a difference of 10° or more is worth working on, especially for golfers, throwers and racket sports.',
  anatomy:{p:{lean:75,thigh:70,shin:-90,foot:-90,upper:0,fore:90},t:['back','abs'],m:'Mid-back · obliques · pecs · lats'},
  measure:(P,side)=>{const J=pts(P,side,['sh','osh']);if(J.lost)return J;
    const v=sub(J.sh,J.osh),h=[v[0]>=0?1:-1,0];let e=ang(h,v);if(v[1]>0)e=0;
    return{val:e,c:mid(J.sh,J.osh),ref:h,pos:[0,-1],end:J.sh,act:act(side,['sh','osh','el'])}},
  drills:[
    {n:'Side-lying open book',dose:'2 × 8 each side, 3 s hold',how:'Lie on your side, knees bent up, arms straight in front. Open the top arm across to the other side, following it with your eyes.'},
    {n:'Thread the needle',dose:'2 × 8 each side',how:'On all fours, reach one arm under the body, then up to the ceiling, turning the chest with it.'},
    {n:'Lumbar-locked rotations',dose:'2 × 8 each side',how:'The test itself as a drill: sit back on the heels, hand behind head, rotate the elbow up and back down slowly.'},
    {n:'Seated dowel rotations',dose:'2 × 10 each side',how:'Sit tall with a dowel across the shoulders, knees together, and turn the upper body each way.'},
    {n:'Seated chair rotations',dose:'2 × 8 each side',how:'Sit tall on a chair, hold the backrest with one hand and turn to look over that shoulder.',easy:true}]},
t_ext:{name:'Thoracic extension (seated)',group:'spine',order:4,views:['side'],comp:[],norm:25,func:15,span:45,
  setup:'Sit tall on a bench or stool with no backrest, feet flat, hips well back. Phone side-on at hip height, 2–3 m away, so hips to head are in shot.',
  move:'Cross the arms on the chest. Keeping the hips still, lift the chest and lean the upper back back as far as it goes. Don’t push through the lower back or let the hips slide.',
  limits:'A stiff, rounded upper back (often from desk work, driving or age), tight pecs and abs, or a ribcage that won’t lift. Sitting holds the pelvis so most of the movement comes from the mid-back, but the camera can’t fully separate it from the lower back — film it the same way each time. Reference values are a guide only.',
  anatomy:{p:{lean:-18,thigh:90,shin:0,foot:92,upper:20,fore:110},t:['abs','chest'],m:'Mid-back · pecs · abs'},
  measure:(P,side)=>{const J=pts(P,side,['sh','hip','ear','nose']);if(J.lost)return J;
    const back=neg(facing(P,J)),tr=sub(J.sh,J.hip),t=sang([0,-1],tr,back);
    return{val:Math.max(0,t),c:J.hip,ref:[0,-1],pos:back,end:J.sh,act:act(side,['sh','hip'])}},
  drills:[
    {n:'Foam-roller thoracic extensions',dose:'2 × 8',how:'Roller across the upper back, hands behind head, hips down. Extend back over it, then move it up a few inches and repeat.'},
    {n:'Bench T-spine stretch',dose:'3 × 30 s',how:'Kneel, elbows on a bench, hands together. Sit the hips back and let the chest sink towards the floor.'},
    {n:'Prone Y and T lifts',dose:'2 × 10 each',how:'Face down, lift the arms in a Y then a T with thumbs up, squeezing the shoulder blades — strength to hold the new range.'},
    {n:'Wall angels',dose:'2 × 10',how:'Back to a wall, arms in a W, slide up to a Y keeping the ribs down.'},
    {n:'Seated chair-back extension',dose:'2 × 8, 3 s hold',how:'Sit in a chair with a backrest at mid-back height, hands behind head, and gently lean back over it.',easy:true}]},
neck_side:{name:'Neck side bend',group:'spine',order:5,views:['front','back'],comp:['shrug','level'],norm:45,func:30,span:60,
  setup:'Phone facing you at face height, about 1 m away, head and shoulders in shot. Sit or stand tall.',
  move:'Look straight ahead — don’t look up or turn — and tilt the ear towards the shoulder. Keep both shoulders level and still; don’t lift one to meet the ear.',
  limits:'Tight upper traps and levator scapulae, often from desk work or driving. Stop if you feel dizzy, tingling or arm pain.',
  anatomy:{front:true,abd:8,noDb:true,t:['traps'],m:'Upper traps · levator scapulae'},
  measure:(P,side,view)=>{const J=pts(P,side,['sh','osh','ear','oear']);if(J.lost)return J;
    // head line: ears, steadied with the eyes when the face is visible (the ear points wobble when the head turns)
    const shV=sub(J.osh,J.sh),eyA=P[IDX[side].eye],eyB=P[IDX[other(side)].eye],u=v=>{const l=len(v)||1;return[v[0]/l,v[1]/l]};
    let eaV=u(sub(J.oear,J.ear));if(view!=='back'&&eyA&&eyB&&eyA.v>.5&&eyB.v>.5){const e=u(sub(eyB,eyA));eaV=[eaV[0]+e[0],eaV[1]+e[1]]}
    const ms=mid(J.sh,J.osh),me=mid(J.ear,J.oear),upRef=perp(shV,sub(me,ms));
    let a=ang(shV,eaV);const dS=Math.hypot(J.ear.x-J.sh.x,J.ear.y-J.sh.y),dO=Math.hypot(J.oear.x-J.osh.x,J.oear.y-J.osh.y);if(dS>dO)a=0;
    const L=Math.hypot(me.x-ms.x,me.y-ms.y),hd=perp(eaV,upRef),hl=len(hd)||1,end={x:ms.x+hd[0]/hl*L,y:ms.y+hd[1]/hl*L};
    return{val:a,c:ms,ref:upRef,pos:sub(J.sh,J.osh),end,act:act(side,['sh','osh','ear','oear'])}},
  drills:[
    {n:'Upper-trap stretch',dose:'3 × 20–30 s each side',how:'Hold the chair seat with one hand, tilt the head away and let the other hand rest on the head lightly.'},
    {n:'Chin tucks',dose:'2 × 10',how:'Slide the chin straight back to make a double chin, hold 3 s.'},
    {n:'Shoulder rolls',dose:'2 × 10',how:'Big slow circles backwards, then let the shoulders drop.'},
    {n:'Gentle seated tilts',dose:'2 × 8 each side',how:'Sit tall and simply tilt the ear towards the shoulder, no hand pressure.',easy:true}]},
};
for(const k in T){T[k].key=k;T[k].views=T[k].views||['side']}
/* ── STRENGTH THROUGH RANGE: the plan after mobilising ──
   own  = yielding hold: get to the end of the range and hold it there with your own muscles (or a light load)
   push = overcoming hold: push or pull hard into something that won't move, at the end of the range
   load = slow-tempo loading through the new range
   joint = order for the joint-by-joint plan (feet up: ankle 1, knee 2, hip 3, trunk 4, shoulder 5, neck 6) */
const PROG={
  sh_flex:{joint:5,own:['Wall lift-off hold','Face a wall, slide the arms up to the top of your range, then lift the hands a few centimetres off the wall and hold them there.'],
    push:['Overhead doorframe press','Arms overhead at the end of your range under a doorframe or rack pins. Press up into it as hard as you can.'],
    load:['Slow dumbbell pullover','Lie on a bench, lower a light dumbbell behind the head over 4 s to the end of your range, pause 2 s, return.']},
  sh_ext:{joint:5,own:['Bench dip bottom hold','Hands on a bench behind you, lower to the deepest comfortable dip and hold, chest up, shoulders back.'],
    push:['Backward wall press','Stand with your back to a wall, straight arms behind you at the end of your range. Press the hands back into the wall hard.'],
    load:['Slow bench dips','Lower over 4 s to the bottom position, pause 2 s, press up.']},
  sh_abd:{joint:5,own:['Side-on wall lift-off hold','Stand side-on to a wall, slide the arm up to the top of your range, lift the hand off the wall and hold it there.'],
    push:['Side doorframe press','Arm up at the end of your range against a doorframe. Press up and out into it as hard as you can.'],
    load:['Slow landmine press','Lower the bar over 4 s with the arm going out to the side, pause 2 s at the bottom of the range.']},
  sh_er:{joint:5,own:['End-range rotation hold','Lying, arm out at 90°. Rotate back as far as it goes and hold the hand just off the bench, with a light weight when it gets easy.'],
    push:['Doorframe rotation press','Forearm against a doorframe at the end of your rotation range. Press the forearm back into it hard.'],
    load:['Slow side-lying rotations','Light dumbbell, lower over 4 s, pause 2 s at the end of the range.']},
  sh_er0:{joint:5,own:['Elbow-at-side rotation hold','Elbow tucked in, turn the hand out to the end of your range and hold it there by itself, with a light band when it gets easy.'],
    push:['Doorframe rotation press, elbow at side','Elbow at your side, back of the hand against a doorframe at the end of your range. Press out into it as hard as you can.'],
    load:['Slow cable or band external rotations','Elbow tucked in, rotate out, pause 2 s at the end of your range, return over 4 s.']},
  sh_ir:{joint:5,own:['Sleeper lift-off hold','In the sleeper position ease to the end of the range, then lift the hand a centimetre and hold it there by itself.'],
    push:['Internal rotation press','At the end of the range, press the forearm forwards and down into a partner’s hand or a fixed pad.'],
    load:['Slow side-lying internal rotations','Light dumbbell, lower over 4 s, pause 2 s at the end of the range.']},
  sh_fir:{joint:5,own:['Hand-behind-back hover','Slide the hand as high up the spine as it goes, lift it a centimetre off the back and hold.'],
    push:['Towel tug','Hand behind the back holding a towel, top hand fixes it. Pull the bottom hand down and away hard for a few seconds.'],
    load:['Slow towel slides','Let the top hand pull the bottom hand up over 4 s, pause 2 s at the top.']},
  sh_er_prone:{joint:5,own:['Prone W hold','Face down, arms in a W by the head. Lift the hands and elbows off the floor and hold.'],
    push:['Prone rotation press','Face down, forearm at the end of your rotation range. Press the back of the hand up into a partner’s hand or a fixed pad.'],
    load:['Slow prone rotations','Light dumbbell, lower over 4 s, pause 2 s at the end of the range.']},
  hip_flex:{joint:3,own:['Standing knee-raise hold','Stand tall, lift the knee as high as it goes without using the hands and hold it there.'],
    push:['Seated knee drive','Seated, hands pressing down on top of the thigh. Drive the knee up into the hands as hard as you can.'],
    load:['Slow banded marches','Band round the feet, lift the knee high and lower over 4 s.']},
  hip_ext:{joint:3,own:['Long lunge hold','Long half-kneeling lunge, glute of the back leg squeezed, ribs down. Hold actively, don’t sag.'],
    push:['Back-knee floor press','Half-kneeling, press the back knee down and back into the floor as hard as you can.'],
    load:['Slow reverse lunges','Step back and lower over 4 s, pause 2 s at the bottom.']},
  hip_slr:{joint:3,own:['Active leg-raise hold','Lying, lift the straight leg as high as it goes without help and hold it there.'],
    push:['Strap heel press','Leg up at the end of the range in a strap. Push the heel down into the strap as hard as you can.'],
    load:['Slow single-leg RDL','Lower over 4 s to the stretched position, pause 2 s, return.']},
  hip_abd:{joint:3,own:['Cossack bottom hold','Wide stance, sit into one hip, other leg straight. Hold the bottom position, using a support if needed.'],
    push:['Straddle knee press','Sit in a wide straddle, hands on the inside of the knees. Press the legs in against the hands hard.'],
    load:['Slow lateral lunges','Lower into the side over 4 s, pause 2 s at the bottom.']},
  faber:{joint:3,own:['Butterfly lift-off hold','Soles together, sit tall, let the knees drop as far as they go and then hold them there with your own muscles.'],
    push:['Butterfly knee press','Soles together, hands on the knees. Press the knees up into the hands as hard as you can.'],
    load:['Slow 90/90 transitions','Rotate from one side to the other over 4 s, pausing 2 s in each end position.']},
  hip_er:{joint:3,own:['90/90 front-leg hover','Sit in 90/90 and lift the front shin a little off the floor. Hold.'],
    push:['Pigeon press','In the pigeon position, press the front shin down into the floor as hard as you can.'],
    load:['Slow banded hip rotations','Seated, band round the ankle, rotate out over 4 s, pause 2 s.']},
  hip_ir:{joint:3,own:['90/90 back-leg lift-off','Sit in 90/90 and lift the back foot and knee a little off the floor. Hold.'],
    push:['Seated rotation press','Seated, let the knee drop in, then push the foot outwards into a partner’s hand or a fixed pad.'],
    load:['Slow 90/90 back-leg lifts','Lift and lower over 4 s, pausing 2 s at the top.']},
  knee_flex:{joint:2,own:['Heel-to-bum hold','Standing, curl the heel to the bum without hands and hold it as high as it goes.'],
    push:['Prone heel press','Face down at the end of the range, press the heel back into a partner’s hand or a band anchored behind.'],
    load:['Slow split squats','Knee travels forwards over the toes, lower over 4 s, pause 2 s at the bottom.']},
  ankle_df:{joint:1,own:['Knee-over-toe split squat hold','Front knee forwards over the toes, heel down, and hold the bottom position.'],
    push:['Toe pull into a bar','Foot under a fixed bar or heavy bench, pull the toes up into it as hard as you can.'],
    load:['Slow heel-elevated squats','Heels on a plate, lower over 4 s, pause 2 s at the bottom.']},
  fwd_bend:{joint:3,own:['Active pike hold','Sit in a pike, quads switched on, reach forwards to the end of the range and hold without pulling on anything.'],
    push:['Pin RDL pull','Bar set on pins at your stretched position. Pull up into the pins as hard as you can.'],
    load:['Slow RDL','Lower over 4 s to the stretched position, pause 2 s, return.']},
  side_bend:{joint:4,own:['Side-bend hold','Bend to the end of the range with a light weight in the hand and hold it there.'],
    push:['Side doorframe push','Bent to the end of the range, push the side of the body back into a doorframe or partner hard.'],
    load:['Slow 45° side bends','Lower over 4 s, pause 2 s at the bottom.']},
  t_rot:{joint:4,own:['Rotation end-range hold','In the lumbar-locked position, turn the elbow up as far as it goes and hold it there.'],
    push:['Rotation band press','Half-kneeling at the end of your rotation, press into a band or partner’s hand hard.'],
    load:['Slow landmine rotations','Rotate over 4 s, pause 2 s at each end.']},
  t_ext:{joint:4,own:['Prone chest-lift hold','Face down, hands behind the head, lift the chest off the floor and hold.'],
    push:['Seated wall press','Sit with your back to a wall at the end of your extension, press the upper back into the wall hard.'],
    load:['Slow foam-roller extensions','Extend over 4 s, pause 2 s at the end of the range.']},
  neck_side:{joint:6,gentle:true,own:['Neck tilt hold','Tilt to the end of the range, take the hand away and hold the position with your own muscles.'],
    push:['Gentle neck side press','Hand on the side of the head, press the head into the hand at half effort. Never maximal for the neck.'],
    load:['Banded neck side holds','Light band round the head, hold the head level against it.']},
};
for(const k in PROG)if(T[k])T[k].prog=PROG[k];

// hand-behind-back: height up the trunk as % of the hip-joint-to-shoulder line → approximate spine level
const LEVELS=[['Buttock',0],['Sacrum',12],['L5',20],['L3',32],['L1',44],['T12',48],['T10',56],['T7',66],['T4',78]];
const levelName=v=>{let n=LEVELS[0][0];for(const[l,f]of LEVELS)if(v>=f-2)n=l;return n};
const levelIdx=v=>{let n=0;LEVELS.forEach(([l,f],i)=>{if(v>=f-2)n=i});return n};
// compensation: posture numbers compared with the start of the movement
function posture(P,side,view){const J=IDX[side],O=IDX[other(side)],o={};
  const hm=mid(P[J.hip],P[O.hip]),sm=mid(P[J.sh],P[O.sh]),tr=sub(sm,hm),tl=len(tr)||1;
  o.tilt=Math.atan2(tr[0],-tr[1])*DEG; // sideways tilt (front/back)
  if(view==='side'){const sh=P[J.sh],hp=P[J.hip],t=sub(sh,hp);o.fwd=sang([0,-1],t,facing(P,{ear:P[J.ear]}))}
  o.shrug=Math.hypot(P[J.ear].x-P[J.sh].x,P[J.ear].y-P[J.sh].y)/tl;
  const sl=sub(P[O.sh],P[J.sh]);o.shl=Math.atan2(sl[1],Math.abs(sl[0])||1e-6)*DEG;return o}
function compCheck(list,start,now){const f=[];if(!start||!list)return f;
  if(list.includes('lean')&&Math.abs(now.tilt-start.tilt)>10)f.push('lean');
  if(list.includes('arch')&&now.fwd!=null&&start.fwd-now.fwd>10)f.push('arch');
  if(list.includes('stoop')&&now.fwd!=null&&now.fwd-start.fwd>12)f.push('stoop');
  if(list.includes('shrug')&&now.shrug<start.shrug*.7)f.push('shrug');
  if(list.includes('level')&&Math.abs(now.shl-start.shl)>5)f.push('level');
  if(list.includes('lift')&&Math.abs(now.tilt-start.tilt)>10)f.push('lift');return f}
const COMP={lean:{live:'Trunk leaning — keep the body upright',txt:'trunk leaned sideways'},arch:{live:'Back arching — ribs down',txt:'lower back arched'},
  stoop:{live:'Leaning forwards — stay tall',txt:'trunk leaned forwards'},shrug:{live:'Shoulder hitching up — keep it down',txt:'shoulder hitched up (shoulder-blade substitution)'},
  level:{live:'Shoulders tilting — keep them level, it hides some of the neck’s movement',txt:'shoulders tilted (the neck itself moved a little less)'},
  lift:{live:'Chest lifting or body rolling — keep it flat on the bench',txt:'chest lifted or the body rolled'}};
// front/back views: the pose model can mix up left and right from behind, so put them back by where the shoulders are
const PAIRS=[[1,4],[2,5],[3,6],[7,8],[9,10],[11,12],[13,14],[15,16],[17,18],[19,20],[21,22],[23,24],[25,26],[27,28],[29,30],[31,32]];
function fixSides(P,view,W){const hipsOnly=view==='feet'||view==='feetp';if(view==='feet'||view==='head')view='front';if(view==='feetp')view='back';if(view!=='front'&&view!=='back')return P;
  let dx=P[11].x-P[12].x;if(hipsOnly||Math.abs(dx)<W*.02)dx=P[23].x-P[24].x;if(Math.abs(dx)<W*.02)return P;
  const ok=view==='front'?dx>0:dx<0;if(ok)return P;const Q=P.slice();for(const[a,b]of PAIRS){Q[a]=P[b];Q[b]=P[a]}return Q}
const GROUPS=[['shoulder','Shoulder'],['hip','Hip'],['knee','Knee & ankle'],['spine','Spine & neck']];
const api={TESTS:T,GROUPS,IDX,LEVELS,levelName,levelIdx,posture,compCheck,COMP,fixSides};
if(typeof window!=='undefined')window.MOBILITY=api;
if(typeof module!=='undefined')module.exports=api;
})();
