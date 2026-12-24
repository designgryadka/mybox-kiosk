import Foundation
let A=CommandLine.arguments // tomyam.mp4 wok.png out.mp4 previewPrefix
let N=121,SW=1080,SH=760
// 1. Steam opacity of every frame: blue channel above its temporal minimum
var blue=[[UInt8]]()
readFrames(A[1]){n,p,r,w,h in var f=[UInt8](repeating:0,count:SW*SH);f.withUnsafeMutableBufferPointer{q in let q=q;par(SH){y in for x in 0..<SW{q[y*SW+x]=p[y*r+x*4]}}};blue.append(f)}
var base=[Float](repeating:0,count:SW*SH)
base.withUnsafeMutableBufferPointer{q in let q=q;par(SH){y in var v=[UInt8](repeating:0,count:blue.count);for x in 0..<SW{for i in 0..<blue.count{v[i]=blue[i][y*SW+x]};v.sort();q[y*SW+x]=Float(v[3])}}}
var mask=[Float](repeating:0,count:SW*SH);for y in 0..<SH{for x in 0..<SW{mask[y*SW+x]=ss(0,70,Float(y))*(1-ss(640,740,Float(y)))*ss(150,260,Float(x))*(1-ss(900,990,Float(x)))}}
var al=[[Float]](repeating:[],count:N)
for i in 0..<N{var f=[Float](repeating:0,count:SW*SH);f.withUnsafeMutableBufferPointer{q in let q=q;par(SH){y in for x in 0..<SW{let b=base[y*SW+x]
  var s=max(Float(blue[i][y*SW+x])-b-2.5,0)/max(235-b,60)
  s*=mask[y*SW+x];q[y*SW+x]=s}}}
 // the rim of the bowl hides part of the steam: bridge it column by column
 let g=f;for x in 100..<970{let e=(Float(x)-535)/437;let yr=Int(860-258*max(1-e*e,0).squareRoot());let a=yr-14,b=yr+30;if b>=SH-1{continue}
  var u:Float=0,v:Float=0;for d in 0..<4{for k in -8...8{u+=g[(a-d)*SW+x+k]/68;v+=g[(b+d)*SW+x+k]/68}};for y in a...b{f[y*SW+x]=lerp(u,v,Float(y-a)/Float(b-a))}}
 al[i]=f}
func df(_ a:Int,_ b:Int)->Float{var s:Float=0;for i in stride(from:0,to:SW*SH,by:7){s+=abs(al[a][i]-al[b][i])};return s}
print("seam",df(N-1,0),"neighbour",df(59,60),df(0,1))
@inline(__always) func smp(_ f:UnsafePointer<Float>,_ x:Float,_ y:Float)->Float{if x<0||y<0||x>=Float(SW-1)||y>=Float(SH-1){return 0}
 let ix=Int(x),iy=Int(y),a=x-Float(ix),b=y-Float(iy),i=iy*SW+ix;return lerp(lerp(f[i],f[i+1],a),lerp(f[i+SW],f[i+SW+1],a),b)}
// 2. Compose over the wok
let src=Img(path:A[2]);let W=1080,H=1958;var bg=Img(W,H)
let k=Float(src.w)/Float(W)
bg.p.withUnsafeMutableBufferPointer{q in let q=q;par(H){y in for x in 0..<W{q[y*W+x]=src.cub((Float(x)+0.5)*k-0.5,(Float(y)+0.5)*k-0.5)}}}
struct L{var cx:Float,by:Float,sc:Float,m:Float,off:Int,g:Float}
let ls=[L(cx:470,by:1335,sc:1.24,m:1,off:0,g:1.45),L(cx:645,by:1300,sc:1.15,m:-1,off:47,g:1.35)]
let enc=Enc(A[3],W,H,9_000_000)
let only=A.count>5 ? A[5].split(separator:",").map{Int($0)!}:Array(0..<N)
let flat=UnsafeMutablePointer<Float>.allocate(capacity:N*SW*SH);for i in 0..<N{(flat+i*SW*SH).assign(from:al[i],count:SW*SH)}
for n in only{var o=bg;let lp=ls.map{UnsafePointer(flat+((n+$0.off)%N)*SW*SH)}
 o.p.withUnsafeMutableBufferPointer{q in let q=q;par(H){y in if y<330||y>1440{return};for x in 0..<W{var t:Float=1
  for j in 0..<2{let l=ls[j];let sx=(Float(x)-l.cx)*l.m/l.sc+575,sy=(Float(y)-l.by)/l.sc+700;t*=1-min(smp(lp[j],sx,sy)*l.g,0.9)}
  if t>0.9995{continue};let a=(1-t)*0.92;let i=y*W+x;q[i]=q[i]*(1-a)+V3(250,238,226)*a}}}
 enc.add(o);if A.count>5||n==0{savePNG(o,"\(A[4])\(n).png")}}
enc.done()
