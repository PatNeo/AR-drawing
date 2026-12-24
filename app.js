{
const $=i=>document.getElementById(i),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const TAU=Math.PI*2,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,touch=matchMedia('(pointer:coarse)').matches;
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ic=n=>`<svg class="i"><use href="#${n}"/></svg>`;

/* ---------- nội dung ---------- */
const INFO={
 home:{h:'Bắt đầu',s:['Chụp hoặc tải một bức ảnh, hay chọn hình có sẵn.','App tách ảnh thành nét vẽ, bạn chỉnh độ chi tiết.','Chọn một trong ba cách vẽ.'],t:'Mở trang này bằng trình duyệt trên điện thoại để vẽ với camera thật. Trên máy tính, app dùng cảnh bàn vẽ mô phỏng.'},
 cam:{n:'Vẽ cùng camera',h:'Vẽ cùng camera',s:['Kê điện thoại lên cốc hoặc giá đỡ, camera nhìn xuống tờ giấy.','Kéo, chụm hai ngón để đặt hình vừa khung giấy, rồi khóa hình.','Nhìn vào màn hình và đưa bút theo nét mờ. Giữ yên điện thoại và giấy.'],t:'Hình nằm cố định trên màn hình. Nếu điện thoại bị xê dịch, hình sẽ lệch khỏi giấy.'},
 paper:{n:'Đặt giấy lên máy',h:'Đặt giấy lên điện thoại',s:['Tăng độ sáng màn hình lên cao nhất, tắt bớt đèn phòng.','Chỉnh cỡ hình rồi bấm khóa để màn hình không nhận chạm.','Đặt giấy mỏng lên và đồ theo nét. Giữ nút ở đáy màn hình để mở khóa.'],t:'Giấy in thường 70 đến 80 gsm trở xuống nhìn xuyên tốt nhất. Nhấn bút nhẹ tay để không xước màn hình.'},
 ar:{n:'Vẽ với AR',h:'Vẽ với AR',s:['Đặt giấy trắng trên mặt bàn sẫm màu, đủ sáng.','Hướng camera để thấy trọn bốn góc giấy, app sẽ tự bám.','Vẽ theo hình. Khi điện thoại di chuyển, hình vẫn dính vào giấy.'],t:'Nếu app không tìm thấy giấy, chọn thẻ Vị trí rồi bấm “Góc giấy” để tự kéo góc.'}};

/* ---------- hình mẫu ---------- */
const E=(x,y,a,b=a,r=0)=>{const p=new Path2D;p.ellipse(x,y,a,b,r,0,TAU);return p},P=d=>new Path2D(d);
const leaf=(x,y,l,w,a)=>{const c=Math.cos(a),s=Math.sin(a),f=(u,v)=>[x+u*c-v*s,y+u*s+v*c].join(' ');return`M${x} ${y}Q${f(l*.4,-w)} ${f(l,0)}Q${f(l*.5,w)} ${x} ${y}z`};
const tulip=(x,y,c1,c2)=>[[c2,`M${x-26} ${y-34}Q${x} ${y-84} ${x+26} ${y-34}Q${x+20} ${y} ${x} ${y+6}Q${x-20} ${y} ${x-26} ${y-34}z`],[c1,`M${x} ${y+8}Q${x-50} ${y} ${x-38} ${y-66}Q${x-6} ${y-44} ${x} ${y+8}zM${x} ${y+8}Q${x+50} ${y} ${x+38} ${y-66}Q${x+6} ${y-44} ${x} ${y+8}z`]];
const SAMPLES=[
 ['Tulip',[['#eef0f4','M0 0h400v400H0z'],['#6d8577','M196 270Q190 190 196 108h7Q198 190 206 270zM184 270Q160 200 118 164l6-5Q170 196 196 270zM214 270Q240 210 286 180l-4-6Q230 204 204 270z'],['#8ea596',leaf(190,262,130,26,-2.05)],['#8ea596',leaf(212,262,120,24,-1.05)],...tulip(200,112,'#c9707c','#a9505f'),...tulip(116,168,'#d99aa0','#bd747e'),...tulip(290,184,'#d99aa0','#bd747e'),['#34436b','M160 252h80q2 26 18 46q22 50-22 76h-72q-44-26-22-76q16-20 18-46z'],['#5b6c9a','M172 300q-18 34 2 60q-30-24-14-60z']]],
 ['Nhánh lá',[['#f1f2ee','M0 0h400v400H0z'],['#5d6b5f','M196 372Q206 200 252 52l6 3Q214 210 204 372z'],...[[204,318,96,34,-2.5],[208,300,100,34,-.45],[210,252,96,32,-2.6],[217,232,96,32,-.55],[222,190,84,28,-2.65],[230,168,82,28,-.65],[236,130,64,22,-2.7],[242,112,62,22,-.75],[254,60,54,17,-1.35]].map((a,i)=>[i%2?'#7f9684':'#9db0a0',leaf(...a)])]],
 ['Bướm',[['#f3f1f5','M0 0h400v400H0z'],['#5468a8','M192 190Q150 50 62 62Q14 80 48 160q30 66 144 50zM208 190Q250 50 338 62q48 18 14 98q-30 66-144 50z'],['#8b9bd0','M192 214Q90 200 82 270q4 76 60 70q46-14 50-110zM208 214q102-14 110 56q-4 76-60 70q-46-14-50-110z'],['#dfe4f6',E(96,116,26,20,.6)],['#dfe4f6',E(304,116,26,20,-.6)],['#dfe4f6',E(132,164,13)],['#dfe4f6',E(268,164,13)],['#4b5c98',E(130,284,20,28,.3)],['#4b5c98',E(270,284,20,28,-.3)],['#24272e',E(200,222,11,86)],['#24272e',E(200,130,15)],['#24272e','M195 118Q180 70 150 62l2 8q24 12 36 50zM205 118q14-48 45-56l-2 8q-24 12-36 50z']]],
 ['Mèo',[['#f4f1ee','M0 0h400v400H0z'],['#8d8a88','M285 330q80-10 70-90q-4-34-28-24q-18 10 0 34q8 40-50 40z'],['#a5a19e','M120 372q-24-150 80-160q104 10 80 160z'],['#efebe7','M162 372q-6-90 38-94q44 4 38 94z'],['#a5a19e','M96 150L88 44l74 48q38-10 76 0l74-48-8 106q8 90-104 96Q88 240 96 150z'],['#d3b1ab','M108 104l-4-36 32 24zM292 104l4-36-32 24z'],['#efebe7',E(200,196,44,32)],['#24272e',E(152,152,15,19)],['#24272e',E(248,152,15,19)],['#b27f79','M188 180h24l-12 13z'],['#7b7775','M190 90h20l-10 40zM160 98l16-4 0 26zM240 98l-16-4 0 26z']]]];
function sample(i,n=700){const c=mk(n,n),x=c.getContext('2d');x.scale(n/400,n/400);for(const[f,p]of SAMPLES[i][1]){x.fillStyle=f;x.fill(typeof p=='string'?P(p):p)}return c}

/* ---------- trạng thái ---------- */
const S={scr:'home',mode:null,style:'line',detail:55,op:75,color:'#2340c8',step:0,tab:'op',tool:'move',locked:false,real:false,hand:false};
let src=null,art=null,T={x:0,y:0,s:.8,r:0,f:1},stream=null,W=380,H=480,dpr=1,auto=null,penAt=null;
let inks=[];// nét bút chì: {p:[[x,y]..],k} trong hệ toạ độ của giấy
const KEY='ar-drawing-v2';
function keep(want){try{sessionStorage.setItem(KEY,JSON.stringify({img:src&&src.toDataURL('image/jpeg',.85),S:{style:S.style,detail:S.detail,op:S.op,color:S.color},scr:S.scr,mode:S.mode,want:want||0}))}catch{}}
let tt;function toast(m){$('toast').textContent=m;$('toast').hidden=false;clearTimeout(tt);tt=setTimeout(()=>$('toast').hidden=true,4200)}

/* ---------- tách nét (Canny + nối chuỗi) ---------- */
function trace(img,detail){
 const m=440/Math.max(img.width,img.height),w=Math.round(img.width*m),h=Math.round(img.height*m),c=mk(w,h),x=c.getContext('2d',{willReadFrequently:true});
 x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);const d=x.getImageData(0,0,w,h).data,n=w*h;
 const mag=new Float32Array(n),dir=new Uint8Array(n),K=[1,4,6,4,1],a=new Float32Array(n),b=new Float32Array(n);
 for(let ch=0;ch<3;ch++){
  for(let i=0;i<n;i++)a[i]=d[i*4+ch];
  for(let y=0;y<h;y++)for(let i=0;i<w;i++){let s=0;for(let k=-2;k<3;k++)s+=K[k+2]*a[y*w+clamp(i+k,0,w-1)];b[y*w+i]=s/16}
  for(let y=0;y<h;y++)for(let i=0;i<w;i++){let s=0;for(let k=-2;k<3;k++)s+=K[k+2]*b[clamp(y+k,0,h-1)*w+i];a[y*w+i]=s/16}
  for(let y=1;y<h-1;y++)for(let i=1;i<w-1;i++){const o=y*w+i,gx=a[o-w+1]+2*a[o+1]+a[o+w+1]-a[o-w-1]-2*a[o-1]-a[o+w-1],gy=a[o+w-1]+2*a[o+w]+a[o+w+1]-a[o-w-1]-2*a[o-w]-a[o-w+1],g=Math.hypot(gx,gy)/4;
   if(g>mag[o]){mag[o]=g;dir[o]=Math.round((Math.atan2(gy,gx)+Math.PI)/(Math.PI/4))%4}}}
 const q=detail/100,hi=lerp(62,9,Math.sqrt(q)),lo=hi*.42,O=[1,w+1,w,w-1],e=new Uint8Array(n),st=[];
 for(let y=2;y<h-2;y++)for(let i=2;i<w-2;i++){const o=y*w+i,g=mag[o],k=O[dir[o]];if(g>lo&&g>=mag[o-k]&&g>mag[o+k]){e[o]=1;if(g>hi)st.push(o)}}
 const N=[1,-1,w,-w,w+1,w-1,-w+1,-w-1];
 for(const o of st)e[o]=2;while(st.length){const o=st.pop();for(const k of N)if(e[o+k]==1){e[o+k]=2;st.push(o+k)}}
 for(let i=0;i<n;i++)e[i]=e[i]==2?1:0;
 const deg=o=>{let s=0;for(const k of N)s+=e[o+k];return s},out=[],L=Math.max(w,h),minL=lerp(46,9,q);
 const walk=o=>{const p=[];let px=0,py=0;while(1){e[o]=0;const X=o%w,Y=o/w|0;p.push([X,Y]);let best=-9,nx=0;for(const k of N){if(!e[o+k])continue;const r=o+k,dx=r%w-X,dy=(r/w|0)-Y,s=(dx*px+dy*py)/Math.hypot(dx,dy)-(dx&&dy?.1:0);if(s>best){best=s;nx=r}}if(!nx)return p;px=px*.6+(nx%w-X);py=py*.6+((nx/w|0)-Y);o=nx}};
 for(const pass of[1,0])for(let o=0;o<n;o++)if(e[o]&&(!pass||deg(o)==1)){
  let p=walk(o);if(!pass){const o2=N.map(k=>o+k).find(k=>e[k]);if(o2){const t=walk(o2);p=t.reverse().concat(p)}}
  if(p.length<minL)continue;
  const closed=Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<3,M=p.length,r=[];
  for(let i=0;i<M;i+=2){let sx=0,sy=0,c=0;for(let k=-3;k<4;k++){let j=i+k;if(closed)j=(j+M)%M;else if(j<0||j>=M)continue;sx+=p[j][0];sy+=p[j][1];c++}r.push([(sx/c-w/2)/L,(sy/c-h/2)/L])}
  if(closed)r.push(r[0]);else r.push([(p.at(-1)[0]-w/2)/L,(p.at(-1)[1]-h/2)/L]);
  out.push(r)}
 out.sort((a,b)=>b.length-a.length);let tot=0;for(const c of out)tot+=c.length;let cum=0;for(const c of out){c.step=Math.min(4,Math.floor(cum/tot*4)+1);cum+=c.length}
 return{chains:out,total:tot}}
function pencil(img){const w=img.width,h=img.height,x0=mk(w,h).getContext('2d');x0.fillStyle='#fff';x0.fillRect(0,0,w,h);x0.drawImage(img,0,0);
 const s=mk(Math.ceil(w/12),Math.ceil(h/12)),sx=s.getContext('2d');sx.imageSmoothingQuality='high';sx.drawImage(x0.canvas,0,0,s.width,s.height);const bl=mk(w,h).getContext('2d');bl.imageSmoothingQuality='high';bl.drawImage(s,0,0,w,h);
 const a=x0.getImageData(0,0,w,h),b=bl.getImageData(0,0,w,h).data,d=a.data;for(let i=0;i<d.length;i+=4){const l=d[i]*.3+d[i+1]*.59+d[i+2]*.11,m=b[i]*.3+b[i+1]*.59+b[i+2]*.11,v=Math.min(1,l/(m+1));d[i]=d[i+1]=d[i+2]=32;d[i+3]=255*clamp((1-v)*2.6+(1-l/255)*.45-.06,0,1)}
 x0.putImageData(a,0,0);return x0.canvas}
function process(){const m=Math.max(src.width,src.height);art={a:src.width/m,b:src.height/m,...trace(src,S.detail)};let pc;Object.defineProperty(art,'pencil',{get:()=>pc||(pc=pencil(src))})}
function setImage(im,iw,ih,go=true){const m=Math.min(1,900/Math.max(iw,ih));src=mk(Math.max(1,Math.round(iw*m)),Math.max(1,Math.round(ih*m)));src.getContext('2d').drawImage(im,0,0,src.width,src.height);S.step=0;inks=[];auto=null;process();if(go)show('choose')}
async function loadFile(f){if(!f)return;if(!/^image\//.test(f.type)&&f.type)return toast('Tệp này không phải ảnh. Hãy chọn JPG, PNG hoặc WebP.');const u=URL.createObjectURL(f),im=new Image;im.src=u;try{await im.decode();stopShoot();setImage(im,im.naturalWidth,im.naturalHeight)}catch{toast('Không đọc được ảnh này. Hãy thử ảnh JPG hoặc PNG.')}URL.revokeObjectURL(u)}

/* ---------- hình học ---------- */
const A4=1.414;
function quadH(c,r){const[[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=c,dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,D=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/D,h=(dx1*sy-sx*dy1)/D;
 const m=[x1-x0+g*x1,x3-x0+h*x3,x0,y1-y0+g*y1,y3-y0+h*y3,y0,g,h,1];// (0..1)² → màn hình; đổi sang gốc ở tâm giấy, bề ngang = 1
 for(let i=0;i<9;i+=3){m[i+1]/=r;m[i+2]+=m[i]*.5+m[i+1]*r/2}return m}
const ap=(m,x,y)=>{const w=m[6]*x+m[7]*y+m[8];return[(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]};
const inv=m=>{const[a,b,c,d,e,f,g,h,i]=m;return[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d]};
const flat=()=>[W,0,W/2,0,W,H/2,0,0,1];

/* ---------- cảnh bàn vẽ mô phỏng ---------- */
const sim={yaw:0,tilt:0,pan:0,uy:0,ut:0,H:null,cv:mk(2,2)};
function simPose(t){
 const ar=S.mode=='ar',sw=ar&&!calm?1:0;
 const yaw=(ar?-.16:0)+sim.uy+sw*.09*Math.sin(t*.7),til=(ar?.5:.05)+sim.ut+sw*.07*Math.sin(t*.53+1),dx=sw*.03*Math.sin(t*.43);
 sim.yaw+=(yaw-sim.yaw)*.12;sim.tilt+=(clamp(til,-.1,.95)-sim.tilt)*.12;
 const f=Math.min(W*(ar?.72:.86),H*(ar?.66:.6)),cy=Math.cos(sim.yaw),sy=Math.sin(sim.yaw),ct=Math.cos(sim.tilt),st=Math.sin(sim.tilt),D=2.6;
 const pr=(x,y)=>{const a=x*cy-y*sy,b=x*sy+y*cy,z=D-b*st;return[W/2+dx*W+f*D*a/z,H*.5+f*D*b*ct/z]};
 sim.H=quadH([pr(-.5,-A4/2),pr(.5,-A4/2),pr(.5,A4/2),pr(-.5,A4/2)],A4)}
function poly(x,m,pts){x.beginPath();pts.forEach((p,i)=>{const q=ap(m,p[0],p[1]);i?x.lineTo(...q):x.moveTo(...q)});x.closePath()}
const ring=(cx,cy,r,n=30)=>Array.from({length:n},(_,i)=>[cx+r*Math.cos(i*TAU/n),cy+r*Math.sin(i*TAU/n)]);
function simDraw(){
 const c=sim.cv,pw=Math.round(W*dpr),ph=Math.round(H*dpr);if(c.width!=pw||c.height!=ph){c.width=pw;c.height=ph}
 const x=c.getContext('2d'),m=sim.H;x.setTransform(dpr,0,0,dpr,0,0);const bg=x.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#4a5055');bg.addColorStop(1,'#33383c');x.fillStyle=bg;x.fillRect(0,0,W,H);
 for(const[o,a]of[[.05,.1],[.03,.14],[.014,.2]]){x.fillStyle=`rgb(0 0 0/${a})`;poly(x,m,[[-.5-o*.6,-.707],[.5+o*.4,-.707],[.5+o*.4,.707+o],[-.5-o*.6,.707+o]]);x.fill()}
 // cốc, tẩy
 const cup=(cx,cy,r,c)=>{x.fillStyle=c;poly(x,m,ring(cx,cy,r));x.fill()};cup(.68,-.57,.2,'rgb(0 0 0/.2)');cup(.7,-.6,.19,'#8d9296');cup(.7,-.6,.172,'#5c6266');cup(.705,-.595,.155,'#231a16');
 x.fillStyle='rgb(0 0 0/.2)';poly(x,m,[[-.79,.12],[-.6,.08],[-.565,.225],[-.755,.265]]);x.fill();x.fillStyle='#8f9498';poly(x,m,[[-.78,.1],[-.6,.06],[-.57,.2],[-.75,.24]]);x.fill();x.fillStyle='#2340c8';poly(x,m,[[-.72,.087],[-.6,.06],[-.57,.2],[-.69,.227]]);x.fill();
 poly(x,m,[[-.5,-.707],[.5,-.707],[.5,.707],[-.5,.707]]);x.fillStyle='#fafaf8';x.fill();
 
 ink(x,(a,b)=>ap(m,a,b),W/380);
 if(penAt){const[a,b]=ap(m,...penAt);pen(x,a,b,W/380)}}
function ink(x,f,k){x.strokeStyle='#3a3d44';x.lineCap=x.lineJoin='round';x.lineWidth=1.9*k;x.globalAlpha=.86;x.beginPath();for(const s of inks){const p=s.p;x.moveTo(...f(...p[0]));if(p.length<2){const q=f(...p[0]);x.lineTo(q[0]+.1,q[1])}for(let i=1;i<p.length;i++)x.lineTo(...f(...p[i]))}x.stroke();x.globalAlpha=1}
function pen(x,px,py,k){x.save();x.translate(px,py);x.scale(k,k);x.lineCap='round';
 x.save();x.rotate(-.62);x.strokeStyle='rgb(0 0 0/.09)';for(const w of[15,10,6]){x.lineWidth=w;x.beginPath();x.moveTo(22,5);x.lineTo(168,14);x.stroke()}x.restore();
 x.rotate(-.95);const R=(c,a,b,w,h)=>{x.fillStyle=c;x.fillRect(a,b,w,h)},Q=(c,...p)=>{x.fillStyle=c;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.fill()};
 Q('#e3cdb0',5,-1.4,24,-5.5,24,5.5,5,1.4);Q('#cfb592',5,0,24,2,24,5.5,5,1.4);Q('#24272e',0,0,8,-2.1,8,2.1);
 R('#24272e',23,-5.5,130,11);R('#3b404a',23,-5.5,130,3.6);R('#14161a',23,2.2,130,3.3);R('#c4c8cc',153,-5.5,9,11);R('#e9ebed',153,-3.500,9,3);x.fillStyle='#2340c8';x.beginPath();x.roundRect(162,-5.5,10,11,[0,4,4,0]);x.fill();x.restore()}

/* ---------- dò tờ giấy ---------- */
const trk={q:null,H:null,r:A4,seen:0,miss:99,cand:null,cn:0,last:0,chk:0,pk:200};const dc=mk(120,150),dx=dc.getContext('2d',{willReadFrequently:true});
function findPaper(source,sw,sh){
 const w=120,h=Math.max(40,Math.round(120*H/W));if(dc.height!=h)dc.height=h;cover(dx,source,sw,sh,w,h);const d=dx.getImageData(0,0,w,h).data,n=w*h,g=new Uint8Array(n),hs=new Uint32Array(256);
 for(let i=0;i<n;i++){g[i]=Math.min(d[i*4],d[i*4+1],d[i*4+2]);hs[g[i]]++}
 let sum=0;for(let i=0;i<256;i++)sum+=i*hs[i];let wb=0,sb=0,bv=0,t=128;for(let i=0;i<256;i++){wb+=hs[i];if(!wb||wb==n)continue;sb+=i*hs[i];const mb=sb/wb,mf=(sum-sb)/(n-wb),v=wb*(n-wb)*(mb-mf)**2;if(v>bv){bv=v;t=i}}
 let c=0,pk=255;while(pk>0&&(c+=hs[pk])<n*.05)pk--;if(pk<70)return null;trk.pk=pk;t=Math.max(t,pk*.68);
 const lab=new Uint8Array(n);let best=null;
 for(let s=0;s<n;s++){if(lab[s]||g[s]<=t)continue;const stk=[s],px=[];lab[s]=1;while(stk.length){const o=stk.pop();px.push(o);const X=o%w;if(X&&!lab[o-1]&&g[o-1]>t){lab[o-1]=1;stk.push(o-1)}if(X<w-1&&!lab[o+1]&&g[o+1]>t){lab[o+1]=1;stk.push(o+1)}if(o>=w&&!lab[o-w]&&g[o-w]>t){lab[o-w]=1;stk.push(o-w)}if(o<n-w&&!lab[o+w]&&g[o+w]>t){lab[o+w]=1;stk.push(o+w)}}if(!best||px.length>best.length)best=px}
 if(!best||best.length<n*.07)return null;
 let edge=0;const lo=new Int16Array(h).fill(999),up=new Int16Array(h).fill(-1);for(const o of best){const X=o%w,Y=o/w|0;if(!X||!Y||X==w-1||Y==h-1)edge++;if(X<lo[Y])lo[Y]=X;if(X>up[Y])up[Y]=X}
 if(edge>w*.12)return'edge';
 const pts=[];for(let y=0;y<h;y++)if(up[y]>=0){pts.push([lo[y],y],[up[y]+1,y],[lo[y],y+1],[up[y]+1,y+1])}
 pts.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=P=>{const r=[];for(const p of P){while(r.length>1&&cr(r.at(-2),r.at(-1),p)<=0)r.pop();r.push(p)}r.pop();return r};
 let u=half(pts).concat(half(pts.reverse()));const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0)/2),A0=area(u);
 // bỏ dần cạnh thừa bằng cách kéo dài hai cạnh kề: góc bị tay che vẫn được dựng lại
 while(u.length>4){let bi=-1,bA=1e9,bp;const k=u.length;for(let i=0;i<k;i++){const a=u[(i+k-1)%k],b=u[i],c=u[(i+1)%k],e=u[(i+2)%k],r=[b[0]-a[0],b[1]-a[1]],s=[c[0]-e[0],c[1]-e[1]],D=r[0]*s[1]-r[1]*s[0];if(Math.abs(D)<1e-6)continue;const q=((c[0]-b[0])*s[1]-(c[1]-b[1])*s[0])/D;if(q<0)continue;const p=[b[0]+q*r[0],b[1]+q*r[1]],S2=Math.abs(cr(b,p,c))/2;if((p[0]-c[0])*(c[0]-e[0])+(p[1]-c[1])*(c[1]-e[1])<0)continue;if(S2<bA){bA=S2;bi=i;bp=p}}if(bi<0)return null;const j=(bi+1)%u.length;u[bi]=bp;u.splice(j,1)}
 if(u.length<4)return null;const A1=area(u);if(A1>A0*1.22||best.length<A1*.55)return null;
 const k=W/w;return u.map(p=>{let m=1e9;for(const o of pts)m=Math.min(m,(o[0]-p[0])**2+(o[1]-p[1])**2);const r=[p[0]*k,p[1]*k];r.seen=m<6;return r})}
// bám cạnh: dọc mỗi cạnh giấy đã biết, tìm chỗ chuyển từ trắng sang sẫm rồi khớp đường thẳng (chịu được tay che, góc ngoài khung)
const ec=mk(200,250),ex=ec.getContext('2d',{willReadFrequently:true});
function followEdges(source,sw,sh){
 const w=200,h=Math.max(60,Math.round(200*H/W));if(ec.height!=h)ec.height=h;cover(ex,source,sw,sh,w,h);const d=ex.getImageData(0,0,w,h).data,k=w/W;
 const at=(x,y)=>{if(x<1||y<1||x>w-3||y>h-3)return-1;const i=x|0,j=y|0,u=x-i,v=y-j,g=(a,b)=>{const o=((j+b)*w+i+a)*4;return Math.min(d[o],d[o+1],d[o+2])};return(g(0,0)*(1-u)+g(1,0)*u)*(1-v)+(g(0,1)*(1-u)+g(1,1)*u)*v};
 let q=trk.goal.map(p=>[p[0]*k,p[1]*k]),got=0;const pk=trk.pk;
 for(let it=0;it<2;it++){const R=it?4:11,lines=[];got=0;const cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4;
  for(let e=0;e<4;e++){const A=q[e],B=q[(e+1)%4],dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);let nx=dy/L,ny=-dx/L;if((A[0]-cx)*nx+(A[1]-cy)*ny<0){nx=-nx;ny=-ny}
   const pt=[];for(let i=0;i<30;i++){const t=.03+.94*i/29,x=A[0]+dx*t,y=A[1]+dy*t;let bg=pk*.16,bs=null;for(let s=-R;s<=R;s+=.5){const a=at(x+nx*(s-1.5),y+ny*(s-1.5)),b=at(x+nx*(s+1.5),y+ny*(s+1.5));if(a<pk*.62||b<0)continue;if(at(x+nx*(s-3.5),y+ny*(s-3.5))<pk*.62)continue;if(a-b>bg){bg=a-b;bs=s}}if(bs!=null)pt.push([t,bs])}
   let best=null,bn=0;for(let i=0;i<pt.length;i++)for(let j=i+1;j<pt.length;j++){if(pt[j][0]-pt[i][0]<.12)continue;const m=(pt[j][1]-pt[i][1])/(pt[j][0]-pt[i][0]);if(Math.abs(m)>R*1.6)continue;const c=pt[i][1]-m*pt[i][0];let n=0;for(const z of pt)if(Math.abs(m*z[0]+c-z[1])<.9)n++;if(n>bn){bn=n;best=[m,c]}}
   let m=0,c=0;if(bn>=6){got++;let S0=0,St=0,Sy=0,Stt=0,Sty=0;for(const z of pt)if(Math.abs(best[0]*z[0]+best[1]-z[1])<.9){S0++;St+=z[0];Sy+=z[1];Stt+=z[0]*z[0];Sty+=z[0]*z[1]}m=(S0*Sty-St*Sy)/(S0*Stt-St*St);c=(Sy-m*St)/S0;lines.push([A[0]+nx*c,A[1]+ny*c,B[0]+nx*(c+m),B[1]+ny*(c+m)])}
   else lines.push([A[0],A[1],B[0],B[1],1])}
  if(got<3)return null;
  // cạnh bị khuất hẳn: dời song song theo hai cạnh kề
  const X=(l,m)=>{const a=l[2]-l[0],b=l[3]-l[1],c=m[2]-m[0],d=m[3]-m[1],D=a*d-b*c;if(Math.abs(D)<1e-3)return null;const t=((m[0]-l[0])*d-(m[1]-l[1])*c)/D;return[l[0]+t*a,l[1]+t*b]};
  const n=[0,1,2,3].map(i=>X(lines[(i+3)%4],lines[i]));if(n.some(p=>!p))return null;q=n}
 const s0=q.map((p,i)=>{const a=q[(i+1)%4],b=q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])});if(!s0.every(v=>v>0)&&!s0.every(v=>v<0))return null;
 const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);if(q.some((p,i)=>L(p,q[(i+1)%4])<w*.12))return null;
 return q.map(p=>[p[0]/k,p[1]/k])}
const align=(q,ref)=>{let bs=1e18,bo=0;for(let o=0;o<4;o++){let s=0;for(let i=0;i<4;i++)s+=(q[(i+o)%4][0]-ref[i][0])**2+(q[(i+o)%4][1]-ref[i][1])**2;if(s<bs){bs=s;bo=o}}return q.map((_,i)=>q[(i+bo)%4])};
const gap=(a,b)=>Math.max(...a.map((p,i)=>Math.hypot(p[0]-b[i][0],p[1]-b[i][1])));
function track(source,sw,sh,now){
 if(S.hand||now-trk.last<28)return;trk.last=now;
 if(trk.goal){const q=followEdges(source,sw,sh);if(q){trk.goal=q;trk.miss=0;trk.edge=false}else trk.miss++;if(q&&now-trk.chk<450)return}
 if(trk.goal&&trk.miss&&now-trk.chk<100)return;trk.chk=now;
 // dò lại cả tờ: lúc đầu, khi mất dấu, và định kỳ để tự sửa sai
 let q=findPaper(source,sw,sh);if(!q||q=='edge'){if(!trk.goal){trk.miss++;trk.edge=q=='edge'}else if(trk.miss>12)trk.edge=q=='edge';trk.cn=0;return}
 let ref=trk.goal;if(!ref){const cx=q.reduce((s,p)=>s+p[0],0)/4,cy=q.reduce((s,p)=>s+p[1],0)/4,z=Math.hypot(W,H)/3;ref=[[cx-z,cy-z],[cx+z,cy-z],[cx+z,cy+z],[cx-z,cy+z]]}
 const full=q.every(p=>p.seen);q=align(q,ref);
 if(trk.goal&&(!full||gap(q,trk.goal)<W*.07)){trk.cn=0;return}
 trk.cn=trk.cand&&gap(align(q,trk.cand),trk.cand)<W*.09?trk.cn+1:0;trk.cand=q;if(trk.cn<(trk.goal&&!trk.miss?4:2))return;
 trk.cn=0;trk.miss=0;trk.seen++;const first=!trk.q;trk.goal=q.map(p=>[p[0],p[1]]);
 if(first){trk.q=q.map(p=>[p[0],p[1]]);const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);trk.r=L(q[0],q[3])+L(q[1],q[2])>(L(q[0],q[1])+L(q[2],q[3]))*.9?A4:1/A4;fit()}}
function trackStep(){if(!trk.q)return;if(!S.hand&&trk.goal)trk.q.forEach((p,i)=>{const g=trk.goal[i],d=Math.hypot(g[0]-p[0],g[1]-p[1]),k=clamp(.25+d/14,.25,.9);p[0]+=(g[0]-p[0])*k;p[1]+=(g[1]-p[1])*k});trk.H=quadH(trk.q,trk.r)}
function resetTrack(){Object.assign(trk,{q:null,H:null,goal:null,seen:0,miss:99,cand:null,cn:0,chk:0,edge:false})}

/* ---------- vẽ hình lên ---------- */
function cover(x,s,sw,sh,w,h){const k=Math.max(w/sw,h/sh);x.drawImage(s,(w-sw*k)/2,(h-sh*k)/2,sw*k,sh*k)}
const place=(t,p)=>{const c=Math.cos(t.r)*t.s,s=Math.sin(t.r)*t.s,X=p[0]*t.f;return[t.x+c*X-s*p[1],t.y+s*X+c*p[1]]};
function drawArt(x,m,t,o){
 const f=(a,b)=>ap(m,...place(t,[a,b]));x.save();x.globalAlpha=o.op;
 if(S.style=='line'){x.lineCap=x.lineJoin='round';x.strokeStyle=o.color;x.lineWidth=o.lw;
  const run=(g)=>{x.beginPath();for(const c of art.chains){if(!g(c))continue;x.moveTo(...f(...c[0]));for(let i=1;i<c.length;i++)x.lineTo(...f(...c[i]))}x.stroke()};
  if(!o.step)run(()=>1);else{x.globalAlpha=o.op*.35;run(c=>c.step<o.step);x.globalAlpha=o.op;run(c=>c.step==o.step)}
 }else{const im=S.style=='pencil'?art.pencil:src,{a,b}=art,iw=im.width,ih=im.height,persp=Math.abs(m[6])+Math.abs(m[7])>1e-5,n=persp?9:1;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const g=(p,q)=>f((p/n-.5)*a,(q/n-.5)*b),A=g(i,j),B=g(i+1,j),C=g(i,j+1),D=g(i+1,j+1),w=iw/n,h=ih/n;
   const tri=(o0,u,v,clip,ox,oy)=>{x.save();if(clip){const c=[(clip[0][0]+clip[1][0]+clip[2][0])/3,(clip[0][1]+clip[1][1]+clip[2][1])/3];x.beginPath();clip.forEach((p,k)=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1,z=o.op<.99&&S.style!='pencil'?.25:.6;k?x.lineTo(p[0]+dx/l*z,p[1]+dy/l*z):x.moveTo(p[0]+dx/l*z,p[1]+dy/l*z)});x.clip()}
    x.transform(u[0]/w,u[1]/w,v[0]/h,v[1]/h,o0[0],o0[1]);x.drawImage(im,i*w,j*h,w,h,ox,oy,w,h);x.restore()};
   if(!persp)tri(A,[B[0]-A[0],B[1]-A[1]],[C[0]-A[0],C[1]-A[1]],null,0,0);
   else{tri(A,[B[0]-A[0],B[1]-A[1]],[C[0]-A[0],C[1]-A[1]],[A,B,C],0,0);tri(D,[D[0]-C[0],D[1]-C[1]],[D[0]-B[0],D[1]-B[1]],[B,D,C],-w,-h)}}}
 x.restore()}
function fit(){if(!art)return;const r=S.mode=='ar'?trk.r:S.mode=='cam'?Math.min(H/W,A4):H/W,k=S.mode=='paper'?.86:.76;T={x:0,y:0,s:Math.min(k/art.a,k*r/art.b),r:0,f:T.f}}

/* ---------- vòng lặp ---------- */
const stage=$('stage'),sx=stage.getContext('2d'),sheet=$('sheet'),shx=sheet.getContext('2d'),video=$('video');
let lastT=0,chipT='';
function chip(t,ok){if(t!=chipT){chipT=t;$('chip').textContent=t;$('chip').hidden=!t}$('chip').className=ok?'ok':''}
const plane=()=>S.mode=='ar'?trk.H:flat();
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-lastT)/1000);lastT=ms;if(S.scr!='draw'||!art)return;
 const lw=W/380*(S.mode=='paper'?2:1.8);
 if(S.mode=='paper'){runAuto(dt);const showSheet=S.tool=='draw';sheet.hidden=!showSheet;
  sx.setTransform(dpr,0,0,dpr,0,0);sx.fillStyle='#fff';sx.fillRect(0,0,W,H);drawArt(sx,flat(),T,{op:S.op/100,color:S.color=='#ffffff'?'#17191c':S.color,lw,step:S.step});
  if(showSheet){const o=SH.o;shx.setTransform(dpr,0,0,dpr,0,0);shx.globalAlpha=1;shx.fillStyle='#f3f3f1';shx.fillRect(0,0,SH.w,SH.h);shx.fillStyle='#ffffff';shx.fillRect(o,SH.top,W,SH.h-SH.top);shx.globalAlpha=.5;shx.drawImage(stage,0,0,stage.width,stage.height,o,SH.top,W,H);shx.globalAlpha=1;
   shx.save();shx.translate(o+W/2,SH.top+H/2);ink(shx,(a,b)=>[a*W,b*W],W/380);if(penAt)pen(shx,penAt[0]*W,penAt[1]*W,W/380);shx.restore()}
  chip(S.tool=='draw'?'':'Màn hình đang làm hộp đèn');return}
 sheet.hidden=true;let s,sw,sh;
 if(S.real){s=video;sw=video.videoWidth;sh=video.videoHeight}else{simPose(ms/1000);runAuto(dt);simDraw();s=sim.cv;sw=s.width;sh=s.height}
 sx.setTransform(dpr,0,0,dpr,0,0);if(sw)cover(sx,s,sw,sh,W,H);
 if(S.mode=='ar'){if(sw)track(s,sw,sh,ms);trackStep()}
 const m=plane();if(m){const lost=S.mode=='ar'&&!S.hand&&trk.miss>12;drawArt(sx,m,T,{op:S.op/100*(lost?.4:1),color:S.color,lw,step:S.step});
  if(S.mode=='ar'){sx.strokeStyle=S.hand?'#2340c8':'#93a5ff';sx.lineWidth=2.5;sx.lineCap='round';sx.lineJoin='round';const q=trk.q;for(let i=0;i<4;i++){const a=q[i],b=q[(i+3)%4],c=q[(i+1)%4],e=(p)=>[a[0]+(p[0]-a[0])*.1,a[1]+(p[1]-a[1])*.1];sx.beginPath();sx.moveTo(...e(b));sx.lineTo(...a);sx.lineTo(...e(c));sx.stroke();if(S.hand){sx.beginPath();sx.arc(...a,15,0,TAU);sx.fillStyle='#fff';sx.fill();sx.stroke()}}}
  if(S.mode=='ar')S.hand?chip('Kéo 4 chấm tròn vào 4 góc giấy'):lost?chip(trk.edge?'Lùi ra để thấy trọn tờ giấy':'Đang tìm lại tờ giấy'):chip('Đã bám vào giấy',1)
 }else chip(trk.edge?'Lùi ra để thấy trọn tờ giấy':'Đang tìm tờ giấy trắng…');
 if(S.mode=='cam')chip(S.locked?'Đã khóa hình':S.real?'Kéo và chụm để đặt hình':'Cảnh mô phỏng',S.locked)}
function runAuto(dt){if(!auto)return;if(S.mode=='ar'&&!trk.H)return;let n=(auto.acc+=dt*Math.max(90,art.total/16));
 while(n>=1){n--;const c=auto.list[auto.c];if(!c){auto=null;penAt=null;drawActs();return}
  let p=place(T,c[auto.i]);if(S.mode=='cam')p=ap(inv(sim.H),...ap(flat(),...p));
  if(!auto.i){auto.s={p:[],auto:true};inks.push(auto.s)}auto.s.p.push(p);penAt=p;if(++auto.i>=c.length){auto.c++;auto.i=0}}auto.acc=n}
function size(){const r=$('stagebox').getBoundingClientRect();if(!r.width||S.scr!='draw')return;const o=W;W=r.width;H=r.height;dpr=Math.min(2,devicePixelRatio||1);stage.width=W*dpr;stage.height=H*dpr;
 const d=$('device').getBoundingClientRect(),framed=d.width<innerWidth-4,ov=framed?Math.min(38,innerWidth-d.right+12,r.left-4):0;SH={o:ov,w:W+2*ov,h:H,top:0};sheet.style.cssText=`left:${r.left-d.left-ov}px;top:${r.top-d.top}px;width:${SH.w}px;height:${H}px`;sheet.width=SH.w*dpr;sheet.height=H*dpr;
 if(trk.q&&Math.abs(o-W)>2)resetTrack()}
let SH={o:0,w:1,h:1,top:0};const ro=new ResizeObserver(size);ro.observe($('stagebox'));addEventListener('resize',size);

/* ---------- thao tác ---------- */
const ptr=new Map;let g0=null,cur=null,corner=-1;
const local=e=>{const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function begin(){const m=plane();if(!m)return g0=null;const I=inv(m),p=[...ptr.values()].map(q=>ap(I,...q));g0={p,T:{...T},I}}
function pd(e){const p=local(e);e.target.setPointerCapture(e.pointerId);ptr.set(e.pointerId,p);
 if(S.hand&&trk.q){corner=trk.q.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<34);if(corner>=0)return}
 if(S.tool=='draw'){if(ptr.size==1){if(auto){auto=null;drawActs()}cur={p:[toPaper(p)]};inks.push(cur);penAt=cur.p[0];drawActs()}return}
 if(S.tool=='view')return;begin()}
const toPaper=p=>S.mode=='paper'?ap(inv(flat()),...p):ap(inv(sim.H),...p);
function pm(e){const old=ptr.get(e.pointerId),p=local(e);
 if(!old){if(S.tool=='draw'&&e.pointerType=='mouse'&&!auto&&!S.real)penAt=toPaper(p);return}ptr.set(e.pointerId,p);
 if(corner>=0&&S.hand){trk.q[corner]=p;return}
 if(S.tool=='draw'){if(cur){for(const c of e.getCoalescedEvents?.()||[e])cur.p.push(toPaper(local(c)));penAt=cur.p.at(-1)}return}
 if(S.tool=='view'){sim.uy=clamp(sim.uy+(p[0]-old[0])*.006,-1.1,1.1);sim.ut=clamp(sim.ut-(p[1]-old[1])*.005,-.5,.42);return}
 if(S.locked||!g0||g0.p.length!=ptr.size)return;const q=[...ptr.values()].map(v=>ap(g0.I,...v)),a=g0.p;
 if(q.length==1){T.x=g0.T.x+q[0][0]-a[0][0];T.y=g0.T.y+q[0][1]-a[0][1]}
 else{const v0=[a[1][0]-a[0][0],a[1][1]-a[0][1]],v1=[q[1][0]-q[0][0],q[1][1]-q[0][1]],k=clamp(Math.hypot(...v1)/Math.hypot(...v0),.1/g0.T.s,5/g0.T.s),r=Math.atan2(v1[1],v1[0])-Math.atan2(v0[1],v0[0]),c=Math.cos(r)*k,s=Math.sin(r)*k,X=g0.T.x-a[0][0],Y=g0.T.y-a[0][1];
  T.x=q[0][0]+c*X-s*Y;T.y=q[0][1]+s*X+c*Y;T.s=g0.T.s*k;T.r=g0.T.r+r}}
function pu(e){ptr.delete(e.pointerId);corner=-1;cur=null;if(e.pointerType!='mouse'&&!auto)penAt=null;if(ptr.size&&S.tool=='move')begin();else g0=null}
for(const c of[stage,sheet]){c.addEventListener('pointerdown',pd);c.addEventListener('pointermove',pm);c.addEventListener('pointerup',pu);c.addEventListener('pointercancel',pu);c.addEventListener('pointerleave',()=>{if(!auto&&!cur)penAt=null});
 c.addEventListener('wheel',e=>{e.preventDefault();if(S.locked||S.tool!='move')return;e.shiftKey?T.r+=(e.deltaY||e.deltaX)*.002:T.s=clamp(T.s*Math.exp(-e.deltaY*.0012),.1,5)},{passive:false})}

/* ---------- giao diện ---------- */
const STY=[['line','Nét viền'],['pencil','Phác chì'],['photo','Ảnh gốc']];
function seg(el,list,val,fn){el.innerHTML=list.map(([k,n])=>`<button data-k="${k}" aria-pressed="${k==val}">${n}</button>`).join('');el.onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k)fn(k)}}
function drawChoose(){seg($('segstyle'),STY,S.style,k=>{S.style=k;drawChoose()});$('detrow').hidden=S.style!='line';$('detail').value=S.detail;preview($('prev'))}
function preview(c){const r=c.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1),w=r.width,h=r.height;c.width=w*d;c.height=h*d;const x=c.getContext('2d');x.scale(d,d);
 const half=S.style!='photo',k=Math.min((half?w*.46:w*.9)/art.a,h*.9/art.b),bw=k*art.a,bh=k*art.b;
 x.drawImage(src,half?w*.25-bw/2:w/2-bw/2,h/2-bh/2,bw,bh);if(half)drawArt(x,[1,0,w*.75,0,1,h/2,0,0,1],{x:0,y:0,s:k,r:0,f:1},{op:1,color:'#17191c',lw:1.3,step:0})}
const TABS=[['op','Độ rõ','eye'],['style','Kiểu nét','pen'],['step','Bước','steps'],['color','Màu','hue'],['pos','Vị trí','move']];
const COL=[['#2340c8','Xanh mực'],['#c8372d','Đỏ'],['#17191c','Đen'],['#2f7d5b','Xanh lá'],['#ffffff','Trắng']];
function drawPanel(){
 const sim_=!S.real,tl=S.mode=='paper'?[['move','Chỉnh hình'],['draw','Đặt giấy']]:S.mode=='ar'?[['view','Nghiêng'],['move','Chỉnh'],['draw','Vẽ thử']]:[['move','Chỉnh hình'],['draw','Vẽ thử']];
 $('trow').hidden=!sim_&&S.mode!='paper';seg($('tools'),tl,S.tool,k=>{S.tool=k;S.hand=false;if(k!='draw')auto=null,penAt=null;drawPanel()});
 $('tabs').innerHTML=TABS.map(([k,n,i])=>`<button data-k="${k}" aria-pressed="${k==S.tab}">${ic(i)}${n}</button>`).join('');
 const c=$('ctl');
 if(S.tab=='op')c.innerHTML=`<label class="rng">Mờ<input type="range" id="op" min="10" max="100" value="${S.op}" aria-label="Độ rõ của hình">Rõ</label>`;
 if(S.tab=='style')c.innerHTML=`<div class="row">${STY.map(([k,n])=>`<button data-s="${k}" aria-pressed="${S.style==k}">${n}</button>`).join('')}</div>`;
 if(S.tab=='step')c.innerHTML=S.style=='line'?`<div class="row">${['Tất cả',1,2,3,4].map((n,i)=>`<button data-t="${i}" aria-pressed="${S.step==i}" aria-label="${i?'Bước '+i:'Tất cả các nét'}">${n}</button>`).join('')}</div>`:'<p class="small">Chọn kiểu “Nét viền” để vẽ theo từng bước.</p>';
 if(S.tab=='color')c.innerHTML=S.style=='line'?`<div class="row">${COL.map(([h,n])=>`<button class="sw" data-c="${h}" style="--c:${h}" aria-label="${n}" aria-pressed="${S.color==h}"></button>`).join('')}</div>`:'<p class="small">Đổi màu chỉ áp dụng cho kiểu “Nét viền”.</p>';
 if(S.tab=='pos')c.innerHTML=`<div class="row">${[['out','Nhỏ'],['in','To'],['rot','Xoay'],['flip','Lật'],['fit','Vừa'],...(S.mode=='ar'?[['hand','Góc giấy']]:[])].map(([k,n])=>`<button data-p="${k}"${k=='hand'?` aria-pressed="${S.hand}"`:''}>${n}</button>`).join('')}</div>`;
 $('lockb').setAttribute('aria-pressed',S.locked);$('camb').hidden=S.mode=='paper';$('camb').setAttribute('aria-pressed',S.real);drawActs()}
// kiểu Ảnh gốc chỉ hiện ảnh: không có nét vẽ mẫu, nét người dùng tự vẽ vẫn giữ
function dropDemo(){if(auto){auto=null;penAt=null}inks=inks.filter(s=>!s.auto)}
function drawActs(){const l=auto?'Dừng vẽ mẫu':'Xem vẽ mẫu',b=$('autob');b.innerHTML=ic(auto?'stop':'play');b.title=l;b.setAttribute('aria-label',l);b.hidden=S.style=='photo';$('undob').disabled=!inks.length}
$('tabs').onclick=e=>{const k=e.target.closest('button')?.dataset.k;if(k){S.tab=k;drawPanel()}};
$('ctl').oninput=e=>{if(e.target.id=='op')S.op=+e.target.value};
$('ctl').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.s){S.style=d.s;if(d.s=='photo')dropDemo()}if(d.t){S.step=+d.t;if(auto)auto=null,penAt=null}if(d.c)S.color=d.c;
 if(d.p){if(d.p=='hand'){S.hand=!S.hand;if(S.hand){auto=null;S.tool='move';if(!trk.q){trk.q=[[W*.2,H*.2],[W*.8,H*.2],[W*.8,H*.8],[W*.2,H*.8]];trk.r=A4;fit()}}else{trk.miss=0;trk.goal=trk.q.map(p=>[...p])}}
  else if(S.locked)toast('Hình đang khóa. Bấm biểu tượng ổ khóa để mở.');
  else({out(){T.s*=.92},in(){T.s*=1.08},rot(){T.r+=Math.PI/12},flip(){T.f*=-1},fit(){fit()}})[d.p]()}
 drawPanel()};
$('autob').onclick=()=>{if(auto){auto=null;penAt=null}else{const l=S.step?art.chains.filter(c=>c.step==S.step):art.chains;if(!S.step)inks=[];auto={list:l,c:0,i:0,acc:0};if(S.mode=='ar')S.tool='view';else S.tool='draw'}drawPanel()};
$('undob').onclick=()=>{if(auto){auto=null;penAt=null;inks=[]}else inks.pop();drawActs()};
$('lockb').onclick=async()=>{if(S.mode=='paper'){S.tool='move';sheet.hidden=true;$('app').classList.add('locked');$('unlock').hidden=false;S.locked=true;try{wl=await navigator.wakeLock.request('screen')}catch{}try{if(touch)await document.documentElement.requestFullscreen()}catch{}}else{S.locked=!S.locked;drawPanel()}};
let wl=null,ht;const uh=()=>{clearTimeout(ht);$('unlock').classList.remove('h')};
function unlock(){uh();$('app').classList.remove('locked');$('unlock').hidden=true;S.locked=false;wl?.release();wl=null;if(document.fullscreenElement)document.exitFullscreen();drawPanel()}
const hs=()=>{$('unlock').classList.add('h');ht=setTimeout(unlock,1200)};
$('unlock').onpointerdown=hs;$('unlock').onpointerup=$('unlock').onpointerleave=$('unlock').onpointercancel=uh;$('unlock').onkeydown=e=>{if(e.key=='Enter'||e.key==' ')e.preventDefault(),unlock()};$('unlock').oncontextmenu=e=>e.preventDefault();

function info(k){const i=INFO[k];$('sp').textContent=k=='home'?'Biến bức ảnh bất kỳ thành nét vẽ, rồi đồ lại lên giấy thật.':'';$('sp').hidden=k!='home';$('sh').textContent=$('hh').textContent=i.h;$('so').innerHTML=$('ho').innerHTML=i.s.map(s=>`<li>${s}</li>`).join('');$('st').textContent=i.t}
function show(s){for(const k of['home','choose','draw'])$(k).hidden=k!=s;S.scr=s;if(s!='draw'){stopCam();auto=null;penAt=null;sheet.hidden=true;info('home')}if(s=='choose')drawChoose();if(s=='home')heroStart();keep()}
function enter(m){S.mode=m;S.locked=S.hand=false;S.tab='op';S.tool=m=='ar'?'view':m=='paper'&&!touch?'draw':'move';inks=[];resetTrack();sim.uy=sim.ut=0;$('dt').textContent=INFO[m].n;show('draw');info(m);size();fit();drawPanel();keep();
 if(S.style!='photo')$('autob').click();if(m=='cam')S.tool='draw';if(m=='paper'&&touch){auto=null;penAt=null;inks=[];S.tool='move'}drawPanel();if(touch&&m!='paper'&&!noCam&&!restored)realCam()}

/* ---------- camera ---------- */
async function openCam(){if(!navigator.mediaDevices?.getUserMedia)throw{name:'NotAllowedError'};return navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}},audio:false})}
function stopCam(){if(stream)for(const t of stream.getTracks())t.stop();stream=null;S.real=false;video.srcObject=null;$('torchb').hidden=true}
const why=e=>e?.name=='NotFoundError'?'Không tìm thấy camera trên thiết bị này.':'Trình duyệt chưa cho dùng camera ở đây.';
async function realCam(quiet){keep('cam');try{const s=await openCam();if(S.scr!='draw'||S.mode=='paper'){s.getTracks().forEach(t=>t.stop());return}stream=s;video.srcObject=s;await video.play();S.real=true;auto=null;penAt=null;inks=[];S.tool='move';resetTrack();const tr=s.getVideoTracks()[0];$('torchb').hidden=!tr.getCapabilities?.().torch;tr.onended=()=>{stopCam();drawPanel()}}catch(e){if(stream)stopCam();noCam=true;if(!quiet)toast(why(e)+' Bạn vẫn thử được với cảnh mô phỏng.')}keep();drawPanel()}
$('camb').onclick=()=>{if(S.real){stopCam();resetTrack();S.tool=S.mode=='ar'?'view':'draw';keep();drawPanel()}else realCam()};
let torch=false;$('torchb').onclick=async()=>{torch=!torch;try{await stream.getVideoTracks()[0].applyConstraints({advanced:[{torch}]})}catch{torch=false}$('torchb').setAttribute('aria-pressed',torch)};
let noCam=false,restored=false;let ss=null;async function shoot(quiet){$('shoot').hidden=false;$('smsg').hidden=true;$('sv').hidden=false;$('snap').disabled=true;keep('shoot');try{const s=await openCam();if($('shoot').hidden){s.getTracks().forEach(t=>t.stop());return}ss=s;$('sv').srcObject=s;await $('sv').play();$('snap').disabled=false}catch(e){if(quiet)return stopShoot();$('sv').hidden=true;$('smsg').hidden=false;$('smt').textContent=why(e)+(touch?' Bạn có thể chụp bằng ứng dụng camera của máy.':' Bạn có thể tải ảnh lên thay thế.');$('native').textContent=touch?'Mở camera của máy':'Tải ảnh lên'}keep()}
function stopShoot(){ss?.getTracks().forEach(t=>t.stop());ss=null;$('sv').srcObject=null;$('shoot').hidden=true}
$('bshoot').onclick=()=>shoot();$('scancel').onclick=stopShoot;$('snap').onclick=()=>{const v=$('sv');if(!v.videoWidth)return;setImage(v,v.videoWidth,v.videoHeight,false);stopShoot();show('choose')};
$('native').onclick=()=>$(touch?'fcam':'fup').click();$('bup').onclick=$('sup').onclick=()=>$('fup').click();
for(const i of['fup','fcam'])$(i).onchange=e=>{loadFile(e.target.files[0]);e.target.value=''};
let dn=0;addEventListener('dragenter',e=>{if(e.dataTransfer?.types.includes('Files')){dn++;$('drop').hidden=false}});addEventListener('dragleave',()=>{if(--dn<=0){dn=0;$('drop').hidden=true}});addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();dn=0;$('drop').hidden=true;loadFile(e.dataTransfer.files[0])});
addEventListener('paste',e=>loadFile([...e.clipboardData.files].find(f=>/^image/.test(f.type))));
$('chback').onclick=()=>show('home');$('dback').onclick=()=>show('choose');$('helpb').onclick=()=>$('help').hidden=false;$('hclose').onclick=()=>$('help').hidden=true;
$('rot90').onclick=()=>{const c=mk(src.height,src.width),x=c.getContext('2d');x.translate(0,c.height);x.rotate(-Math.PI/2);x.drawImage(src,0,0);src=c;process();drawChoose();keep()};
let dt_;$('detail').oninput=e=>{S.detail=+e.target.value;cancelAnimationFrame(dt_);dt_=requestAnimationFrame(()=>{process();preview($('prev'))})};$('detail').onchange=()=>keep();
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>enter(b.dataset.m));
$('samples').innerHTML=SAMPLES.map((s,i)=>`<button data-i="${i}" aria-label="Hình mẫu: ${s[0]}"></button>`).join('');[...$('samples').children].forEach((b,i)=>b.append(sample(i,160)));
$('samples').onclick=e=>{const b=e.target.closest('button');if(b){const c=sample(+b.dataset.i);setImage(c,c.width,c.height)}};
(async()=>{const hosted='claude' in window;let d=null;if(hosted){try{d=await window.claude.use('downloads')}catch{}if(!d)return;$('hero').append(document.createElement('claude-share'))}
 $('saveb').hidden=false;$('saveb').onclick=()=>{const c=S.mode=='paper'&&S.tool=='draw'?sheet:stage;c.toBlob(async b=>{const n='ban-ve.png';if(d){try{await d.save({filename:n,data:b})}catch{toast('Chưa lưu được ảnh.')}return}const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5e3)},'image/png')}})();

/* ---------- màn hình đầu ---------- */
let hArt=null,hRun=0;const hImg=sample(0);
function heroStart(){hArt=hArt||trace(hImg,55);const id=++hRun,t0=performance.now(),c=$('hc'),x=c.getContext('2d');(function f(t){if(id!=hRun||S.scr!='home')return;const r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=r.width,h=r.height;if(c.width!=Math.round(w*d)||c.height!=Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,w,h);const col=getComputedStyle(c),s=Math.min(h*.98,w*1.05);x.save();x.translate(w/2,h*.53);
 const q=calm?1:Math.min(1,.4+(t-t0)/14000);let left=hArt.total*q,tip=null;x.lineCap=x.lineJoin='round';const run=(n)=>{x.beginPath();for(const a of hArt.chains){if(n<=0)break;const m=Math.min(a.length,Math.ceil(n));for(let i=0;i<m;i++)i?x.lineTo(a[i][0]*s,a[i][1]*s):x.moveTo(a[i][0]*s,a[i][1]*s);tip=a[m-1];n-=m}x.stroke()};
 x.strokeStyle=col.color;x.globalAlpha=.14;x.lineWidth=1.2;run(1e9);x.globalAlpha=1;x.lineWidth=1.7;run(left);if(q<1)pen(x,tip[0]*s,tip[1]*s,1);x.restore();if(!calm&&q<1)requestAnimationFrame(f)})(t0)}

/* ---------- khởi động ---------- */
info('home');requestAnimationFrame(frame);
let sv=null;try{sv=JSON.parse(sessionStorage.getItem(KEY))}catch{}
heroStart();
if(sv?.img&&/^data:image\//.test(sv.img)){Object.assign(S,sv.S);const im=new Image;im.src=sv.img;im.decode().then(()=>{setImage(im,im.naturalWidth,im.naturalHeight,false);if(sv.scr=='draw'&&INFO[sv.mode]?.n){restored=true;enter(sv.mode);restored=false;if(sv.want=='cam')realCam(true)}else if(sv.scr=='choose')show('choose');if(sv.want=='shoot')shoot(true)}).catch(()=>{})}
else if(sv?.want=='shoot')shoot(true);
}
