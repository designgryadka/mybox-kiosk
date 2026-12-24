import Foundation
let A=CommandLine.arguments // salmon.png out.mp4 previewPrefix [crop frames dir]
let N=121,W=1080,H=1932;let S=Img(path:A[1]);let K:Float=1932.0/1672.0;let OX=(941*K-1080)/2
func toImg(_ x:Int,_ y:Int)->(Float,Float){((Float(x)+0.5+OX)/K-0.5,(Float(y)+0.5)/K-0.5)}
let TAU=Float.pi*2
func interp(_ t:[(Float,Float,Float)],_ y:Float)->(Float,Float){if y<=t[0].0{return(t[0].1,t[0].2)};for i in 1..<t.count where y<=t[i].0{let a=t[i-1],b=t[i],u=(y-a.0)/(b.0-a.0);return(lerp(a.1,b.1,u),lerp(a.2,b.2,u))};let l=t.last!;return(l.1,l.2)}
func fr(_ x:Float)->Float{x-x.rounded(.down)}
let prof:[(Float,Float,Float)]=[(884,268.6,277),(888,269.6,276),(893,270,275.2),(900,270,275.6),(905,269.3,277),(910,267.3,279.3),(914,264.6,281.7),(918,262.2,283.2),(924,260.4,284.6),(929,259.9,285),(934,260.9,284.2),(938,263.6,281.7),(941,267.4,277.8),(941.9,269.6,275.4)]
// ---- clean plate: the photo without the falling stream and the hanging drop
var P=S
for y in 100..<614{let yy=y;func avg(_ a:Int,_ b:Int)->V3{var s=V3.zero;var c:Float=0;for j in -2...2{for x in a..<b{s+=S.at(x,yy+j);c+=1}};return s/c}
 let e=y<130 ? 14:6;let w=y<130 ? 20:14 // half width around x=462
 let c=461;let l=avg(c-w-e,c-w-2),r=avg(c+w+2,c+w+e);let f=ss(100,112,Float(y))
 if y<604{for x in c-w-2...c+w+2{let u=Float(x-(c-w-2))/Float(2*w+4);let nv:V3=l+(r-l)*u;let ov:V3=P.p[y*S.w+x]*(1-f);P.p[y*S.w+x]=ov+nv*f}}}
for y in 882..<950{var l=V3.zero,r=V3.zero;for j in -5...5{for d in 0..<3{l+=S.at(251+d,y+j);r+=S.at(290+d,y+j)}};l/=33;r/=33;let f=ss(882,890,Float(y))
 let e=interp(prof,Float(y));for x in Int(e.0)-4...Int(e.1)+4{let u=ss(275,286,Float(x));let nv:V3=l+(r-l)*u;let ov:V3=P.p[y*S.w+x]*(1-f);P.p[y*S.w+x]=ov+nv*f}}
// ---- stream edges found in the photo
var sc=[Float](repeating:460,count:620),sw=[Float](repeating:5,count:620)
for y in 100..<612{let b=(S.at(434,y)+S.at(488,y))/2;func d(_ x:Int)->Float{let v=b-S.at(x,y);return v.z}
 var l=440,r=486;while l<460&&d(l)<85{l+=1};while r>460&&d(r)<85{r-=1};sc[y]=Float(l+r)/2;sw[y]=Float(r-l)/2+0.8;if y>330&&y<590{sc[y]=min(max(sc[y],458.5),460.8);sw[y]=min(max(sw[y],3.8),5.2)}}
do{let c=sc,w=sw;for y in 104..<606{var a:Float=0,b:Float=0;for j in -4...4{a+=c[y+j];b+=w[y+j]};sc[y]=a/9;sw[y]=b/9}}
print("stream half width",[110,150,250,400,550,600].map{(sc[$0],sw[$0])})
var tr=[Float](repeating:0,count:700);for y in 40..<699{let v=1.0+1.3*ss(60,420,Float(y));tr[y+1]=tr[y]+1/v} // falls faster lower down
func bulge(_ y:Float,_ t:Float)->Float{let s=tr[min(max(Int(y),0),698)]
 return 0.5*sin(TAU*(s/92-t*8))+0.3*sin(TAU*(s/57-t*13)+1.3)+0.2*sin(TAU*(s/151-t*5)+2.1)}
// ---- sauce film on the roll: cross lines from the outer to the inner edge
let film:[(Float,Float,Float,Float)]=[(431,630,447,672),(420,631,430,676),(403,637,412,684),(384,647,395,692),(362,659,376,700),(341,673,358,707),(320,692,343,725),(301,712,331,742),(287,733,317,760),(276,755,306,776),(268,775,298,789),(263,795,291,804),(260,815,287,822),(257,835,284,845),(256,852,283,862),(260,868,281,882)]
let sub=60;let rows=(film.count-1)*sub+1,cols=160
var fs=[Float](repeating:0,count:rows)
func fpt(_ r:Float,_ u:Float)->(Float,Float){let q=min(max(r/Float(sub),0),Float(film.count-1)-0.0001);let i=Int(q),t=q-Float(i)
 func g(_ j:Int)->SIMD4<Float>{let f=film[min(max(j,0),film.count-1)];return SIMD4(f.0,f.1,f.2,f.3)}
 let a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);let t2=t*t,t3=t2*t
 typealias F4=SIMD4<Float>;let c0:F4=(c-a)*t;var c1:F4=a*2;c1-=b*5;c1+=c*4;c1-=d;var c2:F4=b*3;c2-=a;c2-=c*3;c2+=d;var v:F4=b*2;v+=c0;v+=c1*t2;v+=c2*t3;v*=0.5
 return(v.x+(v.z-v.x)*u,v.y+(v.w-v.y)*u)}
for r in 1..<rows{let a=fpt(Float(r-1),0.4),b=fpt(Float(r),0.4);fs[r]=fs[r-1]+hypot(a.0-b.0,a.1-b.1)}
let flen=fs[rows-1];print("film length",flen)
func rowAt(_ s:Float)->Float{var l=0,h=rows-1;while h-l>1{let m=(l+h)/2;if fs[m]<=s{l=m}else{h=m}};return Float(l)+(s-fs[l])/max(fs[h]-fs[l],1e-4)}
// (s,u) for every output pixel
var FS=[Float](repeating:-1,count:W*H),FU=FS,FC=[Float](repeating:0,count:W*H)
for r in 0..<rows{for c in 0...cols*2{let u=Float(c)/Float(cols*2);let(x,y)=fpt(Float(r),u);let ox=Int(((x+0.5)*K-0.5-OX).rounded()),oy=Int(((y+0.5)*K-0.5).rounded())
 let i=oy*W+ox;if FS[i]<0{FS[i]=0;FU[i]=0;};FS[i]+=fs[r];FU[i]+=u;FC[i]+=1}}
for i in 0..<W*H where FC[i]>0{FS[i]/=FC[i];FU[i]/=FC[i]}
for _ in 0..<2{let a=FS,b=FU;for y in 600..<1050{for x in 200..<620{let i=y*W+x;if a[i]<0{for j in [i-1,i+1,i-W,i+W] where a[j]>=0{FS[i]=a[j];FU[i]=b[j];break}}}}}
for _ in 0..<3{let a=FS,b=FU;for y in 600..<1050{for x in 200..<620{let i=y*W+x;if a[i]>=0{var p:Float=0,q:Float=0,n:Float=0
 for j in [-1,0,1]{for k in [-1,0,1]{let m=(y+j)*W+x+k;let m2=(y-j)*W+x-k;if a[m]>=0&&a[m2]>=0{p+=a[m];q+=b[m];n+=1}}};FS[i]=p/n;FU[i]=q/n}}}}
// ---- the hanging drop
let DC:Float=272.6,DY:Float=928.5,Y0:Float=887
func over(_ c:inout V3,_ s:V3,_ a:Float){c=c*(1-a)+s*a}
func pendant(_ c:inout V3,_ x:Float,_ y:Float,_ Yd:Float,_ g:Float,_ thin:Float){let top=Yd-25*g,bot=Yd+13.6*g;if y<Y0-3||y>bot+1{return}
 let py:Float,k:Float;if y>=top||top<=Y0{py=DY+(y-Yd)/g;k=g}else{let u=(y-Y0)/(top-Y0);py=lerp(Y0,903.5,max(u,0));k=lerp(1,g,ss(0,1,u))*(1-thin*ss(0.0,0.45,u)*(1-0.55*ss(0.8,1,u)))}
 var kk=k;if y>=top&&thin>0{kk*=1-thin*0.75*(1-ss(top,top+11*g,y))}
 let(l,r)=interp(prof,py);let ke=max(kk,0.05);let sx=DC+(x-DC)/ke;let d=min(sx-l,r-sx)*ke;let a=ss(-0.55,0.55,d)*ss(Y0-3,Y0,y)*ss(0.01,0.12,kk)
 if a>0{over(&c,S.cub(min(max(sx,l+0.6),r-0.6),min(py,941.6)),a)}}
func ball(_ c:inout V3,_ x:Float,_ y:Float,_ cx:Float,_ cy:Float,_ rx:Float,_ ry:Float,_ op:Float){let u=(x-cx)/rx,v=(y-cy)/ry;let d=sqrt(u*u+v*v);if d>1.3{return}
 let a=ss(-0.6,0.6,(1-d)*min(rx,ry))*op;if a>0{let q=min(1,0.95/max(d,1e-3));over(&c,S.cub(272.5+u*q*12.2,929.3+v*q*12.4),a)}}
func rim(_ x:Float)->Float{1232.6+(x-272)*0.2}
let CY:Float=0.5 // drip period, part of the loop
let LOOP:Float=Float(N)/24
func fall(_ s:Float)->Float{952+30*s+0.5*1450*s*s}
func drips(_ c:inout V3,_ x:Float,_ y:Float,_ t:Float){let C=CY*LOOP;let tau=fr(t/CY)*C // seconds since the last drop came off
 // growing drop
 let gr=ss(-0.4,C-0.15,tau),st=ss(C-0.62,C,tau)
 let g=lerp(0.34,0.98,gr),Yd=lerp(lerp(896,922,gr),952,st*st)-3*sin(min(tau/0.5,1)*Float.pi)*0.6
 pendant(&c,x,y,Yd,g,ss(C-0.42,C-0.01,tau))
 let nb=ss(C-0.3,C,tau);if nb>0{pendant(&c,x,y,lerp(889,896,nb),0.34*max(nb,0.1),0)}
 // falling drop with motion blur, it goes behind the front rim of the plate
 let hit:Float=0.60;let vis=ss(-0.7,0.7,rim(x)-y)
 if tau<hit+0.06&&abs(x-272.6)<16&&vis>0{var sum=V3.zero;let wob=0.07*sin(tau*22)*exp(-tau*3)
  for m in 0..<14{var e=c;ball(&e,x,y,272.6,fall(tau+Float(m)/14*0.021),12*(1-wob),12.4*(1+wob),1);sum+=e}
  c+=(sum/14-c)*vis}
 // small splash above the rim
 let q=tau-hit+0.02;if q>0&&q<0.5&&vis>0&&y>1185{for(vx,vy,r) in SPL{let bx=272.6+vx*q,by=1236-vy*q+0.5*900*q*q;var e=c;ball(&e,x,y,bx,by,r,r*1.1,1-ss(0.36,0.5,q));c+=(e-c)*vis}}
}
let SPL:[(Float,Float,Float)]=[(-46,190,2.6),(38,215,2.1),(-14,250,1.8),(66,150,2.3),(-78,140,1.7)]
func sauce(_ x:Float,_ y:Float,_ i:Int,_ t:Float,_ b0:V3)->V3{var c=b0
 // stream
 if y>=99&&y<604.5&&abs(x-461)<34{let j=min(Int(y),610),f=y-Float(j);let cx=lerp(sc[j],sc[j+1],f),hw=lerp(sw[j],sw[j+1],f)
  let env=ss(104,150,y)*(1-ss(560,601,y));let q=bulge(y,t);let k=1+0.2*q*env;let sway=0.8*env*sin(TAU*(y/420-t*2))
  let u=(x-cx-sway)/k;let a=ss(-0.2,1.3,hw+1.4-abs(u))
  if a>0{var v=S.cub(cx+u,y);let g=bulge(y-14,t);let ins=1-ss(0.55,1.0,abs(u)/hw);v*=1+0.26*env*g*ins;let hl=ss(0.45,0.9,g)*env*exp(-pow((u/hw+0.35)/0.22,2));v+=(V3(255,240,215)-v)*0.55*hl;over(&c,v,a)}}
 // lip of the jug and the pool on the roll: travelling ripples
 func ripple(_ cx:Float,_ cy:Float,_ rx:Float,_ ry:Float,_ sx:Float,_ sy:Float,_ wl:Float,_ n:Float,_ amp:Float){let e=hypot((x-cx)/rx,(y-cy)/ry);if e>=1{return};let m=1-ss(0.45,1,e)
  let dx=x-sx,dy=y-sy,r=max(hypot(dx,dy),1);let w=sin(TAU*(r/wl-t*n))+0.5*sin(TAU*(r/(wl*0.61)-t*(n+3)+0.02*dx));let d=amp*m*w;c=S.cub(x-dx/r*d,y-dy/r*d)*(1+0.10*m*w)}
 ripple(462,70,33,30,462,20,32,5,1.5);ripple(466,640,42,24,462,608,27,6,1.7)
 // film flowing along the roll
 if FS[i]>=0{let s=FS[i],u=FU[i];let m=ss(0,0.10,u)*(1-ss(0.74,1,u))*ss(6,40,s)*(1-ss(flen-40,flen-6,s))
  if m>0{let D:Float=38;var v=V3.zero;for p in 0..<2{let ph=fr(t*2+Float(p)*0.5);let w=pow(sin(Float.pi*ph),2);let sp=min(max(s-D*(ph-0.5),1),flen-1);let q=fpt(rowAt(sp),u);v+=S.cub(q.0,q.1)*w}
   let w=sin(TAU*(s/64-t*4)+u*1.5);v*=1+0.13*w;c+=(v-c)*m}}
 if x>205&&x<345&&y>880{var m=V3.zero;for j in -1...1{for k in -1...1{var e=c;drips(&e,x+Float(k)*0.29,y+Float(j)*0.29,t);m+=e}};c=m/9}
 return c}
var base=Img(W,H)
base.p.withUnsafeMutableBufferPointer{q in let q=q;par(H){y in for x in 0..<W{let(a,b)=toImg(x,y);q[y*W+x]=P.cub(a,b)}}}
let X0=225,X1=600,Y1=1445
let only=A.count>4 ? A[4].split(separator:",").map{Int($0)!}:Array(0..<N)
let enc=Enc(A[2],W,H,9_000_000)
for n in only{var o=base;let t=Float(n)/Float(N)
 o.p.withUnsafeMutableBufferPointer{q in let q=q;par(Y1){y in for x in X0..<X1{let(a,b)=toImg(x,y);let i=y*W+x;q[i]=sauce(a,b,i,t,q[i])}}}
 enc.add(o);if A.count>4||n==0||(n>=54&&n<78)||n>=116{savePNG(o,"\(A[3])\(n).png")}}
enc.done()
