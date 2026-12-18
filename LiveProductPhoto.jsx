import React,{useEffect,useRef,useState} from 'react';
import {removeStudioMatte,studioBackdrop,subjectBounds} from './studioMatte.js';

// Admin-added images and newly imported angles use the same matte as the build.
export function LiveProductPhoto({src,alt,priority}){
  const [result,setResult]=useState(null),active=useRef(false);
  useEffect(()=>{active.current=true;return()=>{active.current=false}},[]);
  useEffect(()=>()=>{if(result?.url)URL.revokeObjectURL(result.url)},[result]);
  async function prepare(event){
    const image=event.currentTarget,w=image.naturalWidth,h=image.naturalHeight;
    if(Math.max(w,h)<270||Math.min(w,h)<65){setResult({failed:true});return}
    try{
      const scale=Math.min(1,2560/Math.max(w,h)),canvas=document.createElement('canvas');
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);
      const backdrop=studioBackdrop(pixels.data,canvas.width,canvas.height);
      if(backdrop){
        removeStudioMatte(pixels.data,canvas.width,canvas.height,backdrop);
        ctx.putImageData(pixels,0,0);
      }
      const box=subjectBounds(pixels.data,canvas.width,canvas.height);
      if(!box||Math.max(box.width,box.height)<270){setResult({failed:true});return}
      const cropped=document.createElement('canvas');cropped.width=box.width;cropped.height=box.height;
      cropped.getContext('2d').drawImage(canvas,box.left,box.top,box.width,box.height,0,0,box.width,box.height);
      const blob=await new Promise(resolve=>cropped.toBlob(resolve,'image/png'));
      if(active.current)setResult(blob?{url:URL.createObjectURL(blob)}:{failed:true});
    }catch{if(active.current)setResult({failed:true})}
  }
  if(result?.failed)return <span className="studio-unavailable">تصویر دقیق در دست بررسی</span>;
  if(result?.url)return <img src={result.url} alt={alt}/>;
  return <img crossOrigin="anonymous" src={src} alt={alt} style={{opacity:0}} loading={priority?'eager':'lazy'} decoding="async" onLoad={prepare} onError={()=>setResult({failed:true})}/>;
}
