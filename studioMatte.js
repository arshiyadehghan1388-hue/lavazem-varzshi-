function printedFrame(data,w,h){
  let dark=0,light=0;
  const dx=Math.round(w*.04),dy=Math.round(h*.04);
  for(let n=1;n<20;n++){
    const x=Math.floor(n*w/20),y=Math.floor(n*h/20);
    for(const i of [x,w*(h-1)+x,y*w,y*w+w-1]){
      const j=i*4;if(data[j+3]===255&&Math.max(data[j],data[j+1],data[j+2])<45)dark++;
    }
    for(const i of [dy*w+x,(h-1-dy)*w+x,y*w+dx,y*w+w-1-dx]){
      const j=i*4;if(Math.min(data[j],data[j+1],data[j+2])>246)light++;
    }
  }
  return dark>=70&&light>=50;
}

/** Remove only the near-white matte reachable from the frame, never isolated white markings. */
export function removeStudioMatte(data,width,height,backdrop=studioBackdrop(data,width,height)){
  if(!backdrop)return 0;
  const count=width*height,queue=new Int32Array(count);
  let head=0,tail=0;
  let removingFrame=printedFrame(data,width,height);
  const mx=Math.ceil(width*.085),my=Math.ceil(height*.085);
  function enqueue(i){
    const j=i*4;
    if(data[j+3]!==255)return;
    if(removingFrame){
      const x=i%width,y=Math.floor(i/width);
      if(x>mx&&x<width-mx&&y>my&&y<height-my)return;
      if(Math.max(data[j],data[j+1],data[j+2])>48)return;
    }else if(Math.abs(data[j]-backdrop[0])>9||Math.abs(data[j+1]-backdrop[1])>9||Math.abs(data[j+2]-backdrop[2])>9)return;
    data[j+3]=0;queue[tail++]=i;
  }
  function visitNeighbors(i){
    const x=i%width;
    if(x>0)enqueue(i-1);if(x+1<width)enqueue(i+1);
    if(i>=width)enqueue(i-width);if(i+width<count)enqueue(i+width);
  }
  for(let x=0;x<width;x++){enqueue(x);enqueue(count-width+x)}
  for(let y=1;y<height-1;y++){enqueue(y*width);enqueue(y*width+width-1)}
  if(removingFrame){
    while(head<tail)visitNeighbors(queue[head++]);
    // Start the matte pass at the inside of the printed border. It can only
    // traverse white from here, so black lettering near the margin survives.
    removingFrame=false;
    const frameEnd=tail;
    for(let i=0;i<frameEnd;i++)visitNeighbors(queue[i]);
  }
  while(head<tail)visitNeighbors(queue[head++]);
  return tail;
}
// Estimate a light studio sweep from repeated edge samples. A warm grey or
// near-white backdrop should not require increasing the threshold for white logos.
export function studioBackdrop(data,w,h){
  const bins=new Map();let total=0;
  function sample(i){
    const j=i*4,[r,g,b]=[data[j],data[j+1],data[j+2]];
    total++;
    if(data[j+3]!==255||Math.min(r,g,b)<211||Math.max(r,g,b)-Math.min(r,g,b)>28)return;
    const k=(r>>3)*1024+(g>>3)*32+(b>>3);
    const v=bins.get(k)||[0,0,0,0];v[0]++;v[1]+=r;v[2]+=g;v[3]+=b;bins.set(k,v);
  }
  for(let n=0;n<40;n++){
    const x=Math.floor(n*(w-1)/39),y=Math.floor(n*(h-1)/39);
    sample(x);sample(w*(h-1)+x);sample(y*w);sample(y*w+w-1);
  }
  const best=[...bins.values()].sort((a,b)=>b[0]-a[0])[0];
  if(best&&best[0]>=total*.22)return best.slice(1).map(v=>Math.round(v/best[0]));
  return printedFrame(data,w,h)?[255,255,255]:null;
}

export function subjectBounds(data,w,h){
  let l=w,r=-1,t=h,b=-1;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(data[4*(y*w+x)+3]===0)continue;
    if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;if(y>b)b=y;
  }
  if(r<l)return null;
  const pad=Math.ceil(Math.max(r-l,b-t)*.045);
  l=Math.max(0,l-pad);t=Math.max(0,t-pad);r=Math.min(w-1,r+pad);b=Math.min(h-1,b+pad);
  return {left:l,top:t,width:r-l+1,height:b-t+1};
}
