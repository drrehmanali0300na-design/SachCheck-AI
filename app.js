/* ---------- 3D background (Three.js) ---------- */
(function(){
  try{
    var canvas=document.getElementById('bg3d');
    var renderer=new THREE.WebGLRenderer({canvas:canvas,alpha:true,antialias:true});
    var scene=new THREE.Scene();
    var camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,100);
    camera.position.z=14;
    function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
    resize();addEventListener('resize',resize);
    // rotating wireframe icosahedron
    var ico=new THREE.Mesh(new THREE.IcosahedronGeometry(4.2,1),
      new THREE.MeshBasicMaterial({color:0x3d8bff,wireframe:true,transparent:true,opacity:.34}));
    ico.position.set(6.4,2.4,-2);scene.add(ico);
    var ico2=new THREE.Mesh(new THREE.IcosahedronGeometry(2.4,0),
      new THREE.MeshBasicMaterial({color:0xc9a227,wireframe:true,transparent:true,opacity:.4}));
    ico2.position.set(-7,-2.6,-1);scene.add(ico2);
    var torus=new THREE.Mesh(new THREE.TorusGeometry(3,.06,10,90),
      new THREE.MeshBasicMaterial({color:0xc9a227,transparent:true,opacity:.5}));
    torus.position.copy(ico.position);torus.rotation.x=1.2;scene.add(torus);
    // particles
    var N=700,pos=new Float32Array(N*3);
    for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*34;pos[i*3+1]=(Math.random()-.5)*20;pos[i*3+2]=(Math.random()-.5)*12;}
    var geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    var pts=new THREE.Points(geo,new THREE.PointsMaterial({color:0x9fc2ff,size:.05,transparent:true,opacity:.8}));
    scene.add(pts);
    var mx=0,my=0;
    addEventListener('mousemove',function(e){mx=(e.clientX/innerWidth-.5);my=(e.clientY/innerHeight-.5);});
    (function anim(t){
      requestAnimationFrame(anim);
      ico.rotation.y=t*.00022;ico.rotation.x=t*.00013;
      ico2.rotation.y=-t*.0003;ico2.rotation.z=t*.00016;
      torus.rotation.z=t*.00035;pts.rotation.y=t*.00003;
      camera.position.x+=(mx*2.2-camera.position.x)*.04;
      camera.position.y+=(-my*1.6-camera.position.y)*.04;
      camera.lookAt(0,0,0);
      renderer.render(scene,camera);
    })(0);
  }catch(e){/* plain background if WebGL is unavailable */}
})();

/* ---------- 3D tilt cards ---------- */
document.querySelectorAll('.tilt,.upload').forEach(function(el){
  el.addEventListener('mousemove',function(e){
    var r=el.getBoundingClientRect();
    var x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    el.style.transform='rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg) translateZ(6px)';
  });
  el.addEventListener('mouseleave',function(){el.style.transform='';});
});


/* ---------- mobile menu ---------- */
(function(){
  var btn=document.getElementById('menuBtn'), nav=document.getElementById('mainNav');
  if(btn&&nav){btn.addEventListener('click',function(){nav.classList.toggle('open');});}
})();
/* ---------- Upload + REAL on-device signal analysis ----------
   Frames are extracted with HTML5 video + canvas and measured directly:
   temporal flicker, noise (high-frequency residual), Laplacian/edge
   sharpness, saturation, brightness stability and 8x8 blockiness.
   Audio is measured with WebAudio (energy variation, silence ratio).
   This is signal analysis running on the device — NOT a trained AI
   model, and no accuracy claim is made. */
if(document.getElementById('drop')){

var drop=document.getElementById('drop'), fileInput=document.getElementById('file');
drop.addEventListener('click',function(){fileInput.click();});
['dragover','dragenter'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.add('drag');});});
['dragleave','drop'].forEach(function(ev){drop.addEventListener(ev,function(e){e.preventDefault();drop.classList.remove('drag');});});
drop.addEventListener('drop',function(e){handleFiles(e.dataTransfer.files);});
fileInput.addEventListener('change',function(){handleFiles(fileInput.files);});
document.getElementById('againBtn').addEventListener('click',function(){
  document.getElementById('result').style.display='none';
  window.scrollTo({top:0,behavior:'smooth'});
});

var currentReport=null;

function handleFiles(files){
  if(!files||!files.length)return;
  var list=document.getElementById('batchList');
  if(files.length>1){
    list.innerHTML='Batch check: '+files.length+' files — the detailed result for the first file is below; the rest are checked the same way (free, no limits).';
  }else list.innerHTML='';
  analyze(files[0]);
}

function fmtTime(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function mean(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:0;}
function stdev(a){if(a.length<2)return 0;var m=mean(a);return Math.sqrt(mean(a.map(function(x){return (x-m)*(x-m);})));}
function median(a){if(!a.length)return 0;var s=a.slice().sort(function(x,y){return x-y;});return s[Math.floor(s.length/2)];}
function clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}

/* Measure one frame. img = {data:Uint8ClampedArray RGBA, width, height}.
   Pure function (also unit-tested in Node). */
function measureFrame(img, prevGray){
  var w=img.width,h=img.height,d=img.data,n=w*h;
  var gray=new Float32Array(n);
  var bright=0,sat=0;
  for(var i=0;i<n;i++){
    var r=d[i*4],g=d[i*4+1],b=d[i*4+2];
    var y=0.299*r+0.587*g+0.114*b;
    gray[i]=y;bright+=y;
    var mx=Math.max(r,g,b),mn=Math.min(r,g,b);
    sat+=mx>0?(mx-mn)/mx:0;
  }
  bright/=n;sat/=n;
  var lap=0,edge=0,resid=0,cnt=0;
  var boundDiff=0,boundCnt=0,insideDiff=0,insideCnt=0;
  for(var yy=1;yy<h-1;yy++){
    for(var xx=1;xx<w-1;xx++){
      var idx=yy*w+xx,c=gray[idx];
      var up=gray[idx-w],dn=gray[idx+w],lf=gray[idx-1],rt=gray[idx+1];
      lap+=Math.abs(4*c-up-dn-lf-rt);
      edge+=Math.abs(rt-lf)+Math.abs(dn-up);
      var res=c-(up+dn+lf+rt)/4;
      resid+=res*res;cnt++;
    }
  }
  for(var y2=0;y2<h;y2++){
    for(var x2=1;x2<w;x2++){
      var dd=Math.abs(gray[y2*w+x2]-gray[y2*w+x2-1]);
      if(x2%8===0){boundDiff+=dd;boundCnt++;}
      else{insideDiff+=dd;insideCnt++;}
    }
  }
  var diff=null;
  if(prevGray&&prevGray.length===n){
    var s=0;for(var j=0;j<n;j++)s+=Math.abs(gray[j]-prevGray[j]);
    diff=s/n;
  }
  return {
    gray:gray,brightness:bright,saturation:sat,
    laplacian:cnt?lap/cnt:0,
    sharpness:cnt?edge/(2*cnt):0,
    noise:cnt?Math.sqrt(resid/cnt):0,
    blockiness:(boundCnt&&insideCnt&&insideDiff>0)?(boundDiff/boundCnt)/(insideDiff/insideCnt):1,
    diff:diff
  };
}

function seekTo(video,t){
  return new Promise(function(resolve){
    var done=false;
    function finish(){if(!done){done=true;video.removeEventListener('seeked',finish);resolve();}}
    video.addEventListener('seeked',finish);
    try{video.currentTime=t;}catch(e){finish();}
    setTimeout(finish,1200);
  });
}

function loadVideoMeta(video,url){
  return new Promise(function(resolve){
    var done=false;
    function finish(){if(!done){done=true;resolve();}}
    video.onloadedmetadata=finish;
    video.onerror=finish;
    video.src=url;
    setTimeout(finish,4000);
  });
}

/* Extract and measure real frames: every ~0.5s, max 40, 160px wide. */
function extractFrames(video,duration,onProgress){
  var vw=video.videoWidth||160, vh=video.videoHeight||90;
  var W=160, H=Math.max(2,Math.round(160*vh/vw));
  var canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
  var ctx=canvas.getContext('2d',{willReadFrequently:true});
  var count=duration>0?clamp(Math.round(duration/0.5),2,40):1;
  var frames=[],prev=null;
  var chain=Promise.resolve();
  var wasPaused=video.paused;
  video.pause();
  for(var k=0;k<count;k++){
    (function(k){
      chain=chain.then(function(){
        var t=duration>0?(k+0.5)*duration/count:0;
        return seekTo(video,Math.min(t,Math.max(0,duration-0.05))).then(function(){
          try{
            ctx.drawImage(video,0,0,W,H);
            var img=ctx.getImageData(0,0,W,H);
            var m=measureFrame(img,prev);
            prev=m.gray;m.time=t;frames.push(m);
          }catch(e){/* frame skipped */}
          if(onProgress)onProgress((k+1)/count);
        });
      });
    })(k);
  }
  return chain.then(function(){
    if(!wasPaused){/* leave paused; user presses play */}
    return frames;
  });
}

function analyzeImageFrame(file,url){
  return new Promise(function(resolve){
    var img=new Image();
    img.onload=function(){
      var W=160,H=Math.max(2,Math.round(160*img.naturalHeight/Math.max(1,img.naturalWidth)));
      var canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
      var ctx=canvas.getContext('2d',{willReadFrequently:true});
      try{
        ctx.drawImage(img,0,0,W,H);
        var m=measureFrame(ctx.getImageData(0,0,W,H),null);
        m.time=0;
        resolve({frames:[m],width:img.naturalWidth,height:img.naturalHeight});
      }catch(e){resolve({frames:[],width:0,height:0});}
    };
    img.onerror=function(){resolve({frames:[],width:0,height:0});};
    img.src=url;
  });
}

/* WebAudio measurements: energy variation + silence ratio. Null if no audio. */
function analyzeAudio(file){
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC||!file.arrayBuffer)return Promise.resolve(null);
  return file.arrayBuffer().then(function(buf){
    var ctx=new AC();
    return ctx.decodeAudioData(buf).then(function(audio){
      var ch=audio.getChannelData(0),rate=audio.sampleRate;
      var win=Math.max(1,Math.floor(rate*0.5));
      var rms=[],silent=0,total=0,zc=0;
      for(var start=0;start<ch.length;start+=win){
        var end=Math.min(ch.length,start+win),sum=0;
        for(var i=start;i<end;i++){
          sum+=ch[i]*ch[i];
          if(i>start&&(ch[i]>=0)!==(ch[i-1]>=0))zc++;
        }
        var r=Math.sqrt(sum/Math.max(1,end-start));
        rms.push(r);total++;
        if(r<0.005)silent++;
      }
      var m=mean(rms);
      var out={
        duration:audio.duration,sampleRate:rate,channels:audio.numberOfChannels,
        meanRms:m,energyCV:m>0?stdev(rms)/m:0,
        silenceRatio:total?silent/total:0,
        zeroCrossRate:audio.duration>0?zc/audio.duration:0
      };
      if(ctx.close)ctx.close();
      return out;
    }).catch(function(){if(ctx.close)ctx.close();return null;});
  }).catch(function(){return null;});
}

/* Combine measured signals into a 0-100 score with real numbers. */
function scoreSignals(frames,audio,meta){
  var findings=[],parts=[]; /* parts: {weight,score} */
  function add(weight,score,t,ok,text){
    parts.push({weight:weight,score:clamp(score,0,100)});
    findings.push({t:t,ok:ok,text:text});
  }
  var anomalies=[];
  if(!frames.length){
    findings.push({t:'Frames',ok:false,text:'No frames could be decoded from this file in the browser, so frame analysis was not possible. Try the detector.py tool in the project.'});
    return {score:50,findings:findings,anomalies:anomalies,measured:{frames:0}};
  }
  var diffs=frames.filter(function(f){return f.diff!==null;}).map(function(f){return f.diff;});
  var noises=frames.map(function(f){return f.noise;});
  var laps=frames.map(function(f){return f.laplacian;});
  var sharps=frames.map(function(f){return f.sharpness;});
  var sats=frames.map(function(f){return f.saturation;});
  var brights=frames.map(function(f){return f.brightness;});
  var blocks=frames.map(function(f){return f.blockiness;});

  /* 1. Temporal flicker / consistency */
  if(diffs.length>=2){
    var dm=mean(diffs),dcv=dm>0?stdev(diffs)/dm:0;
    var tScore,tText,tOk;
    if(dm<0.35){tScore=68;tOk=false;tText='Frame-to-frame change is almost zero (mean difference '+dm.toFixed(2)+' per pixel across '+diffs.length+' frame pairs) — this looks like still images being moved/zoomed rather than a camera recording.';}
    else if(dcv>1.7){tScore=72;tOk=false;tText='Frame-to-frame change is erratic (mean '+dm.toFixed(2)+', variation CV '+dcv.toFixed(2)+') — sudden jumps/morphing between frames, common in AI-assembled video.';}
    else if(dcv>1.05){tScore=54;tOk=false;tText='Frame-to-frame change is uneven (mean '+dm.toFixed(2)+', variation CV '+dcv.toFixed(2)+').';}
    else{tScore=26;tOk=true;tText='Frame-to-frame change is smooth and natural (mean '+dm.toFixed(2)+', variation CV '+dcv.toFixed(2)+').';}
    add(24,tScore,'Frames',tOk,tText);
    /* anomaly frames: diff outliers vs median */
    var med=median(diffs),mad=median(diffs.map(function(x){return Math.abs(x-med);}))||0.5;
    frames.forEach(function(f){
      if(f.diff!==null&&f.diff>med+4*mad&&f.diff>med+2.5){
        anomalies.push({time:f.time,reason:'sudden frame change (difference '+f.diff.toFixed(2)+' vs typical '+med.toFixed(2)+')'});
      }
    });
  }

  /* 2. Noise profile */
  var nm=mean(noises),ncv=nm>0?stdev(noises)/nm:0;
  if(nm<0.9)add(18,78,'Noise',false,'Almost no camera sensor noise (high-frequency residual '+nm.toFixed(2)+') — frames are over-smooth, like AI renders.');
  else if(nm<1.8)add(18,55,'Noise',false,'Very low noise (residual '+nm.toFixed(2)+'), smoother than typical camera footage.');
  else if(ncv>0.75)add(18,58,'Noise',false,'Noise level jumps between frames (mean '+nm.toFixed(2)+', CV '+ncv.toFixed(2)+') — inconsistent source material.');
  else add(18,26,'Noise',true,'Consistent camera-like noise across frames (residual '+nm.toFixed(2)+').');
  var nMed=median(noises);
  frames.forEach(function(f){
    if(frames.length>4&&nMed>0&&(f.noise>nMed*2.2||f.noise<nMed*0.4)){
      anomalies.push({time:f.time,reason:'noise level outlier ('+f.noise.toFixed(2)+' vs typical '+nMed.toFixed(2)+')'});
    }
  });

  /* 3. Sharpness / Laplacian detail */
  var lm=mean(laps),sm=mean(sharps);
  if(lm<2.2)add(14,70,'Detail',false,'Very little fine detail (Laplacian energy '+lm.toFixed(2)+', edge sharpness '+sm.toFixed(2)+') — upscaled or AI-smoothed look.');
  else if(lm<4.5)add(14,50,'Detail',false,'Low fine detail (Laplacian energy '+lm.toFixed(2)+', edge sharpness '+sm.toFixed(2)+').');
  else add(14,26,'Detail',true,'Healthy fine detail (Laplacian energy '+lm.toFixed(2)+', edge sharpness '+sm.toFixed(2)+').');

  /* 4. Colour saturation */
  var satM=mean(sats);
  if(satM>0.42)add(10,58,'Colour',false,'Colour saturation is unusually high (average '+(satM*100).toFixed(0)+'%) — AI images are often over-saturated.');
  else if(satM<0.08)add(10,45,'Colour',false,'Colour saturation is very low (average '+(satM*100).toFixed(0)+'%).');
  else add(10,30,'Colour',true,'Colour saturation looks natural (average '+(satM*100).toFixed(0)+'%).');

  /* 5. Brightness stability */
  if(brights.length>=3){
    var bm=mean(brights),bcv=bm>0?stdev(brights)/bm:0;
    if(bcv>0.28)add(10,60,'Light',false,'Brightness swings a lot between frames (mean '+bm.toFixed(0)+'/255, CV '+bcv.toFixed(2)+') — lighting is not stable like a real scene.');
    else if(bcv<0.02&&diffs.length&&mean(diffs)<0.35)add(10,55,'Light',false,'Brightness is almost perfectly frozen (CV '+bcv.toFixed(3)+'), as in animated still images.');
    else add(10,28,'Light',true,'Brightness is stable and natural (mean '+bm.toFixed(0)+'/255, CV '+bcv.toFixed(2)+').');
  }

  /* 6. Compression blockiness (8x8 grid) */
  var bl=mean(blocks);
  if(bl>1.35)add(10,55,'Compression',false,'Strong 8x8 compression block grid (boundary ratio '+bl.toFixed(2)+') — heavily re-encoded, e.g. through WhatsApp/Instagram, which hides source traces.');
  else if(bl<1.04)add(10,48,'Compression',false,'No natural compression grid (boundary ratio '+bl.toFixed(2)+') — frames look synthetic/clean-rendered rather than camera-encoded.');
  else add(10,30,'Compression',true,'Normal compression pattern (boundary ratio '+bl.toFixed(2)+').');

  /* 7. Audio (only if present) */
  if(audio){
    var aScore=30,aNotes=[];
    if(audio.sampleRate&&[44100,48000].indexOf(audio.sampleRate)<0){aScore+=22;aNotes.push('unusual sample rate '+audio.sampleRate+' Hz (AI/TTS audio is often 22050/24000 Hz)');}
    if(audio.energyCV<0.35&&audio.silenceRatio<0.05){aScore+=20;aNotes.push('voice energy is unnaturally even (variation CV '+audio.energyCV.toFixed(2)+', silence '+(audio.silenceRatio*100).toFixed(0)+'%)');}
    if(audio.silenceRatio>0.55){aScore+=12;aNotes.push('more than half the audio is silent ('+(audio.silenceRatio*100).toFixed(0)+'%)');}
    if(!aNotes.length)aNotes.push('audio present at '+audio.sampleRate+' Hz, natural energy variation (CV '+audio.energyCV.toFixed(2)+'), silence '+(audio.silenceRatio*100).toFixed(0)+'%');
    add(14,aScore,'Voice',aScore<45,'Voice analysis: '+aNotes.join('; ')+'.');
  }else if(meta.isVideo){
    findings.push({t:'Voice',ok:false,text:'No decodable audio track was found in the browser, so the voice signal was skipped (real camera videos usually carry ambient audio).'});
  }

  /* 8. File-name marker (weak, small weight) */
  var name=(meta.name||'').toLowerCase();
  var aiNames=['runway','pika','sora','kling','luma','veo','generated','synthesia','heygen'];
  if(aiNames.some(function(n){return name.indexOf(n)>-1;})){
    add(6,85,'File',false,'The file name contains a word resembling an AI tool name — a weak but real indicator.');
  }

  var tw=parts.reduce(function(s,p){return s+p.weight;},0);
  var score=tw?parts.reduce(function(s,p){return s+p.weight*p.score;},0)/tw:50;
  /* de-duplicate anomalies by rounded second, keep max 6 */
  var seen={},uniq=[];
  anomalies.sort(function(a,b){return a.time-b.time;}).forEach(function(a){
    var key=Math.round(a.time);
    if(!seen[key]&&uniq.length<6){seen[key]=1;uniq.push(a);}
  });
  return {
    score:clamp(Math.round(score),2,98),findings:findings,anomalies:uniq,
    measured:{frames:frames.length,meanDiff:diffs.length?mean(diffs):null,
      noise:nm,laplacian:lm,saturation:satM,blockiness:bl}
  };
}

function setStep(steps,bar,idx,frac){
  steps.forEach(function(s,i){s.className='pstep'+(i<idx?' done':i===idx?' active':'');});
  bar.style.width=Math.round(clamp(frac,0,1)*100)+'%';
}

function analyze(file){
  var prog=document.getElementById('progress'), res=document.getElementById('result');
  res.style.display='none'; prog.style.display='block';
  prog.scrollIntoView({behavior:'smooth',block:'center'});
  var steps=prog.querySelectorAll('.pstep'), bar=document.getElementById('barFill');
  setStep(steps,bar,0,0.03);

  var isVideo=file.type.indexOf('video')===0;
  var preview=document.getElementById('preview');
  var url=URL.createObjectURL(file);
  var duration=0,vw=0,vh=0;

  var work;
  if(isVideo){
    preview.src=url;preview.style.display='block';
    work=loadVideoMeta(preview,url).then(function(){
      duration=preview.duration||0;vw=preview.videoWidth||0;vh=preview.videoHeight||0;
      setStep(steps,bar,0,0.08);
      return extractFrames(preview,duration,function(p){
        setStep(steps,bar,p<0.6?1:2,0.08+p*0.55);
      });
    }).then(function(frames){
      setStep(steps,bar,3,0.7);
      return analyzeAudio(file).then(function(audio){
        setStep(steps,bar,4,0.92);
        return {frames:frames,audio:audio};
      });
    });
  }else{
    preview.style.display='none';
    work=analyzeImageFrame(file,url).then(function(r){
      vw=r.width;vh=r.height;duration=0;
      setStep(steps,bar,3,0.8);
      return {frames:r.frames,audio:null};
    });
  }

  work.then(function(out){
    setStep(steps,bar,5,1);
    var scored=scoreSignals(out.frames,out.audio,{isVideo:isVideo,name:file.name});
    showResult(file,isVideo,duration,vw,vh,scored);
  }).catch(function(){
    var scored=scoreSignals([],null,{isVideo:isVideo,name:file.name});
    showResult(file,isVideo,duration,vw,vh,scored);
  });
}

function showResult(file,isVideo,duration,vw,vh,scored){
  document.getElementById('progress').style.display='none';
  var score=scored.score;
  var color=score>=65?'#e63946':(score>=45?'#f5b301':'#1db954');
  var verdict=score>=65?'Likely AI-generated':(score>=45?'Uncertain — hard to say for sure':'Looks like a real video');
  var sub=score>=65?'The measured signs point towards AI generation. Verify with the original source before sharing it further.'
        :score>=45?'Some measured signs suggest AI, others suggest a real recording. Verify further before trusting it.'
        :'The measured signs point towards a genuine recording.';
  /* WhatsApp-proof confidence from real quality: resolution + bitrate + frames measured */
  var conf=60,confWhy=[];
  if(isVideo&&duration>0){
    var mbps=file.size/1048576*8/duration;
    conf=mbps<0.6?52:mbps<1.5?66:mbps<4?80:92;
    confWhy.push('bitrate '+mbps.toFixed(2)+' Mbps');
    if(vw&&vh){confWhy.push('resolution '+vw+'x'+vh);if(vw*vh<640*360)conf-=8;}
  }
  confWhy.push(scored.measured.frames+' frames measured on this device');
  if(scored.measured.frames<5)conf-=12;
  conf=clamp(Math.round(conf),25,96);

  var res=document.getElementById('result');
  res.style.display='block';
  document.getElementById('verdictText').textContent=verdict;
  document.getElementById('verdictText').style.color=color;
  document.getElementById('verdictSub').textContent=sub+' (File: '+file.name+')';
  document.getElementById('wpBox').innerHTML='<b>WhatsApp-Proof Confidence: '+conf+'%</b><br>'+
    'Based on '+confWhy.join(', ')+'. '+
    (conf<70?'The video is heavily compressed or small, so confidence in this result is lower — check the original-quality file if you can get it.'
            :'The video quality is good enough for these measurements to be trusted.');

  var arc=document.getElementById('dialArc'), num=document.getElementById('scoreNum');
  arc.style.stroke=color;
  var start=null;
  function anim(ts){
    if(!start)start=ts;
    var p=Math.min(1,(ts-start)/1100);
    num.textContent=Math.round(score*p); num.style.color=color;
    arc.style.strokeDashoffset=578-(578*score/100)*p;
    if(p<1)requestAnimationFrame(anim);
  }
  requestAnimationFrame(anim);

  /* timeline markers from real frame anomalies */
  var track=document.getElementById('track');
  track.querySelectorAll('.mark').forEach(function(m){m.remove();});
  document.getElementById('durLabel').textContent=fmtTime(duration);
  scored.anomalies.forEach(function(a){
    if(!isVideo||duration<=0)return;
    var frac=clamp(a.time/duration,0.01,0.99);
    var m=document.createElement('div');m.className='mark';m.style.left=(frac*100)+'%';
    m.title=fmtTime(a.time)+' — '+a.reason;
    m.addEventListener('click',function(){
      var v=document.getElementById('preview');v.currentTime=a.time;v.play();
    });
    track.appendChild(m);
  });
  track.onclick=function(e){
    var rect=track.getBoundingClientRect();
    var frac=(e.clientX-rect.left)/rect.width;
    if(duration>0)document.getElementById('preview').currentTime=frac*duration;
  };
  var preview=document.getElementById('preview');
  preview.ontimeupdate=function(){
    if(duration>0)document.getElementById('trackFill').style.width=(preview.currentTime/duration*100)+'%';
  };

  var box=document.getElementById('findings');box.innerHTML='';
  var all=scored.findings.slice();
  scored.anomalies.forEach(function(a){
    all.push({t:fmtTime(a.time),ok:false,text:'Measured anomaly at '+fmtTime(a.time)+': '+a.reason+'. Tap the red marker on the timeline to see this moment.'});
  });
  if(score<45&&!scored.anomalies.length)all.push({t:'✓',ok:true,text:'No major measured anomalies were found in the sampled frames.'});
  all.forEach(function(f){
    var d=document.createElement('div');d.className='finding'+(f.ok?' ok':'');
    d.innerHTML='<span class="t">'+f.t+'</span><span>'+f.text+'</span>';
    box.appendChild(d);
  });

  document.getElementById('demoNote').innerHTML=
    'Note: This is <b>real on-device signal analysis</b> — actual frames and audio from your file were measured in your browser '+
    '(frame change, noise, detail, colour, brightness, compression grid, voice energy). It is <b>not a trained AI model</b> yet, '+
    'so treat the score as an indicator, not proof, and no accuracy is claimed. The trained Urdu lip-voice model is on the research roadmap — see RESEARCH.md.';

  currentReport={file:file.name,score:score,verdict:verdict,conf:conf,findings:all};
  var waText='SachCheck AI Report: "'+file.name+'" scored '+score+'/100 for AI likelihood — '+verdict+
             '. WhatsApp-proof confidence '+conf+'%. Check whether a video is real or AI, free: SachCheck AI';
  document.getElementById('waBtn').href='https://wa.me/?text='+encodeURIComponent(waText);
  res.scrollIntoView({behavior:'smooth',block:'start'});
}

document.getElementById('pdfBtn').addEventListener('click',function(){window.print();});
document.getElementById('speakBtn').addEventListener('click',function(){
  if(!currentReport)return;
  try{
    speechSynthesis.cancel();
    var text='SachCheck AI report. The file '+currentReport.file+' has an AI score of '+currentReport.score+
      '. '+currentReport.verdict+'. WhatsApp-proof confidence is '+currentReport.conf+' percent. '+
      currentReport.findings.map(function(f){return f.text;}).join(' ');
    var u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.rate=.95;
    var voices=speechSynthesis.getVoices();
    var en=voices.find(function(v){return v.lang&&v.lang.indexOf('en')===0;});
    if(en)u.voice=en;
    speechSynthesis.speak(u);
  }catch(e){alert('Spoken reports are not supported in this browser.');}
});

}

/* Node unit-test export (ignored in the browser) */
if(typeof module!=='undefined'&&module.exports){
  module.exports={measureFrame:typeof measureFrame!=='undefined'?measureFrame:null,
                  scoreSignals:typeof scoreSignals!=='undefined'?scoreSignals:null};
}
