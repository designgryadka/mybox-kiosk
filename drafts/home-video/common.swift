import AVFoundation
import AppKit
typealias V3=SIMD3<Float>
struct Img{var w:Int,h:Int,p:[V3]
 init(_ w:Int,_ h:Int){self.w=w;self.h=h;p=[V3](repeating:.zero,count:w*h)}
 init(cg:CGImage){self.init(cg.width,cg.height);var b=[UInt8](repeating:0,count:w*h*4)
  let c=CGContext(data:&b,width:w,height:h,bitsPerComponent:8,bytesPerRow:w*4,space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.premultipliedLast.rawValue)!
  c.draw(cg,in:CGRect(x:0,y:0,width:w,height:h));for i in 0..<w*h{p[i]=V3(Float(b[i*4]),Float(b[i*4+1]),Float(b[i*4+2]))}}
 init(path:String){self.init(cg:NSImage(contentsOfFile:path)!.cgImage(forProposedRect:nil,context:nil,hints:nil)!)}
 @inline(__always) func at(_ x:Int,_ y:Int)->V3{p[min(max(y,0),h-1)*w+min(max(x,0),w-1)]}
 // Catmull-Rom, coordinates of pixel centres are integers
 @inline(__always) func cub(_ x:Float,_ y:Float)->V3{let fx=x.rounded(.down),fy=y.rounded(.down);let a=x-fx,b=y-fy;let ix=Int(fx),iy=Int(fy)
  @inline(__always) func k(_ t:Float)->SIMD4<Float>{let t2=t*t,t3=t2*t;return SIMD4(-0.5*t+t2-0.5*t3,1-2.5*t2+1.5*t3,0.5*t+2*t2-1.5*t3,-0.5*t2+0.5*t3)}
  let kx=k(a),ky=k(b);var r=V3.zero
  for j in 0..<4{var q=V3.zero;for i in 0..<4{q+=at(ix+i-1,iy+j-1)*kx[i]};r+=q*ky[j]};return r}
}
func ss(_ a:Float,_ b:Float,_ x:Float)->Float{let t=min(max((x-a)/(b-a),0),1);return t*t*(3-2*t)}
func lerp(_ a:Float,_ b:Float,_ t:Float)->Float{a+(b-a)*t}
func par(_ n:Int,_ f:@escaping(Int)->Void){DispatchQueue.concurrentPerform(iterations:n,execute:f)}
func b8(_ v:Float)->UInt8{UInt8(min(max(v+0.5,0),255))}
func savePNG(_ im:Img,_ path:String){var b=[UInt8](repeating:255,count:im.w*im.h*4);for i in 0..<im.w*im.h{for c in 0..<3{b[i*4+c]=b8(im.p[i][c])}}
 let c=CGContext(data:&b,width:im.w,height:im.h,bitsPerComponent:8,bytesPerRow:im.w*4,space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.noneSkipLast.rawValue)!
 try! NSBitmapImageRep(cgImage:c.makeImage()!).representation(using:.png,properties:[:])!.write(to:URL(fileURLWithPath:path))}
final class Enc{let wr:AVAssetWriter,inp:AVAssetWriterInput,ad:AVAssetWriterInputPixelBufferAdaptor;var n=0;let w:Int,h:Int
 init(_ path:String,_ w:Int,_ h:Int,_ rate:Int){try? FileManager.default.removeItem(atPath:path);self.w=w;self.h=h
  wr=try! AVAssetWriter(outputURL:URL(fileURLWithPath:path),fileType:.mp4);wr.shouldOptimizeForNetworkUse=true
  inp=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,
   AVVideoColorPropertiesKey:[AVVideoColorPrimariesKey:AVVideoColorPrimaries_ITU_R_709_2,AVVideoTransferFunctionKey:AVVideoTransferFunction_ITU_R_709_2,AVVideoYCbCrMatrixKey:AVVideoYCbCrMatrix_ITU_R_709_2],
   AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:rate,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:48]])
  inp.expectsMediaDataInRealTime=false
  ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:inp,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h])
  wr.add(inp);wr.startWriting();wr.startSession(atSourceTime:.zero)}
 func add(_ im:Img){while !inp.isReadyForMoreMediaData{usleep(2000)}
  var pb:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&pb);CVPixelBufferLockBaseAddress(pb!,[])
  let d=CVPixelBufferGetBaseAddress(pb!)!.assumingMemoryBound(to:UInt8.self),r=CVPixelBufferGetBytesPerRow(pb!)
  let W=w;im.p.withUnsafeBufferPointer{q in let q=q;par(h){y in for x in 0..<W{let v=q[y*W+x],o=y*r+x*4;d[o]=b8(v.z);d[o+1]=b8(v.y);d[o+2]=b8(v.x);d[o+3]=255}}}
  CVPixelBufferUnlockBaseAddress(pb!,[]);if !ad.append(pb!,withPresentationTime:CMTime(value:CMTimeValue(n),timescale:24)){print(wr.error as Any)};n+=1}
 func done(){inp.markAsFinished();wr.endSession(atSourceTime:CMTime(value:CMTimeValue(n),timescale:24));let s=DispatchSemaphore(value:0);wr.finishWriting{s.signal()};s.wait();print("written",wr.status.rawValue)}
}
func readFrames(_ path:String,_ f:(Int,UnsafePointer<UInt8>,Int,Int,Int)->Void){let a=AVURLAsset(url:URL(fileURLWithPath:path));let r=try! AVAssetReader(asset:a)
 let o=AVAssetReaderTrackOutput(track:a.tracks(withMediaType:.video)[0],outputSettings:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA]);r.add(o);r.startReading();var n=0
 while let s=o.copyNextSampleBuffer(){guard let b=CMSampleBufferGetImageBuffer(s) else{continue};CVPixelBufferLockBaseAddress(b,.readOnly)
  f(n,UnsafePointer(CVPixelBufferGetBaseAddress(b)!.assumingMemoryBound(to:UInt8.self)),CVPixelBufferGetBytesPerRow(b),CVPixelBufferGetWidth(b),CVPixelBufferGetHeight(b));CVPixelBufferUnlockBaseAddress(b,.readOnly);n+=1}}
