type Star={
  x:number;
  y:number;
  r:number;
  base:number;
  layer:number;
  tw:number;
  phase:number;
  vx:number;
  vy:number;
  color:string;
  bright:boolean;
  dx:number;
  dy:number;
  fx:number;
  fy:number;
};

type Shooter={
  x:number;
  y:number;
  vx:number;
  vy:number;
  born:number;
  life:number;
  len:number;
  color:string;
};

const TAU=Math.PI*2;
const MAX_DPR=2;
const FRAME_MS=33;
const INTERACTION_RADIUS=175;
const MAX_NEARBY=24;
const rand=(min:number,max:number):number=>min+Math.random()*(max-min);
const wrap=(value:number,max:number):number=>((value%max)+max)%max;

export function initStars():void {
  const canvas=document.querySelector<HTMLCanvasElement>('#stars');
  if(!canvas){
    return;
  }
  const drawing=canvas.getContext('2d');
  if(!drawing){
    return;
  }
  const canvasEl:HTMLCanvasElement=canvas;
  const ctx:CanvasRenderingContext2D=drawing;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');

  let width=0;
  let height=0;
  let dpr=1;
  let stars:Star[]=[];
  let shooters:Shooter[]=[];
  let frame=0;
  let running=false;
  let lastFrame=0;
  let nextShoot=0;

  const pointer={x:0,y:0,targetX:0,targetY:0,active:false,strength:0};

  const resetPointer=():void=>{
    pointer.active=false;
    pointer.targetX=width/2;
    pointer.targetY=height/2;
  };

  const isDark=():boolean=>document.documentElement.dataset.theme==='dark';

  const build=():void=>{
    const count=Math.max(120,Math.min(360,Math.round(width*height/4800)));
    stars=[];
    for(let index=0;index<count;index++){
      let x:number;
      let y:number;
      if(Math.random()<0.64){
        const progress=Math.random();
        const bandX=progress*width;
        const bandY=height*0.88+(height*0.08-height*0.88)*progress;
        const offset=(Math.random()-0.5)*height*0.34;
        x=bandX+offset*0.45;
        y=bandY+offset*0.9;
      }else{
        x=Math.random()*width;
        y=Math.random()*height;
      }
      const layer=Math.random()<0.45?0:Math.random()<0.68?1:2;
      const radius=layer===0?rand(0.35,0.8):layer===1?rand(0.55,1.15):rand(0.8,1.65);
      const base=layer===0?rand(0.18,0.45):layer===1?rand(0.24,0.6):rand(0.34,0.8);
      const roll=Math.random();
      stars.push({
        x:wrap(x,width),
        y:wrap(y,height),
        r:radius,
        base,
        layer,
        tw:rand(0.00035,0.0013),
        phase:rand(0,TAU),
        vx:(layer+1)*rand(0.03,0.12)+rand(-0.03,0.03),
        vy:rand(-0.02,0.02),
        color:roll<0.62?'#9DB1DC':roll<0.8?'#8FA8D8':roll<0.9?'#A58ACB':roll<0.96?'#75B3AA':'#A9B7E0',
        bright:roll>0.975,
        dx:0,dy:0,fx:0,fy:0
      });
    }
    shooters=[];
  };

  const drawShooters=(now:number):void=>{
    for(let index=shooters.length-1;index>=0;index--){
      const shooter=shooters[index];
      if(!shooter){
        continue;
      }
      const age=now-shooter.born;
      if(age>shooter.life){
        shooters.splice(index,1);
        continue;
      }
      const progress=age/shooter.life;
      const fade=progress<0.2?progress/0.2:1-(progress-0.2)/0.8;
      const x=shooter.x+shooter.vx*(age/1000);
      const y=shooter.y+shooter.vy*(age/1000);
      const speed=Math.hypot(shooter.vx,shooter.vy)||1;
      const tailX=x-(shooter.vx/speed)*shooter.len;
      const tailY=y-(shooter.vy/speed)*shooter.len;
      const gradient=ctx.createLinearGradient(x,y,tailX,tailY);
      gradient.addColorStop(0,shooter.color);
      gradient.addColorStop(1,'rgba(157,177,220,0)');
      ctx.globalAlpha=fade*0.55;
      ctx.strokeStyle=gradient;
      ctx.lineWidth=1.2;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(x,y);
      ctx.lineTo(tailX,tailY);
      ctx.stroke();
      ctx.globalAlpha=fade*0.8;
      ctx.fillStyle=shooter.color;
      ctx.beginPath();
      ctx.arc(x,y,1.3,0,TAU);
      ctx.fill();
    }
  };

  const drawStars=(now:number,animate:boolean,delta=1):void=>{
    ctx.clearRect(0,0,width,height);
    const ease=1-Math.pow(0.78,delta);
    pointer.x+=(pointer.targetX-pointer.x)*ease;
    pointer.y+=(pointer.targetY-pointer.y)*ease;
    pointer.strength+=((pointer.active&&animate?1:0)-pointer.strength)*ease;
    const offsetX=(pointer.x-width/2)/width;
    const offsetY=(pointer.y-height/2)/height;
    const seconds=now/1000;
    const nearby:{x:number;y:number;influence:number;distance:number;links:number}[]=[];
    if(animate&&pointer.strength>0.01){
      const glow=ctx.createRadialGradient(pointer.x,pointer.y,0,pointer.x,pointer.y,INTERACTION_RADIUS);
      glow.addColorStop(0,'rgba(108,143,214,0.085)');
      glow.addColorStop(0.45,'rgba(162,131,214,0.035)');
      glow.addColorStop(1,'rgba(108,143,214,0)');
      ctx.globalAlpha=pointer.strength;
      ctx.fillStyle=glow;
      ctx.fillRect(pointer.x-INTERACTION_RADIUS,pointer.y-INTERACTION_RADIUS,INTERACTION_RADIUS*2,INTERACTION_RADIUS*2);
    }
    for(const star of stars){
      const depth=star.layer===0?3:star.layer===1?7:13;
      const baseX=animate?wrap(star.x+seconds*star.vx+offsetX*depth,width):star.x;
      const baseY=animate?wrap(star.y+seconds*star.vy+offsetY*depth,height):star.y;
      const dx=baseX-pointer.x;
      const dy=baseY-pointer.y;
      const distance=Math.hypot(dx,dy);
      const influence=animate?Math.pow(Math.max(0,1-distance/INTERACTION_RADIUS),2)*pointer.strength:0;
      if(animate){
        // A bounded spring target keeps a stationary hover stable, then gently restores it.
        const push=influence*(20+star.layer*7);
        const scale=distance>0.01?push/distance:0;
        const damping=Math.pow(0.68,delta);
        star.fx=(star.fx+(dx*scale-star.dx)*0.16*delta)*damping;
        star.fy=(star.fy+(dy*scale-star.dy)*0.16*delta)*damping;
        star.dx+=star.fx*delta;
        star.dy+=star.fy*delta;
      }
      const x=baseX+(animate?star.dx:0);
      const y=baseY+(animate?star.dy:0);
      const radius=star.r*(1+influence*0.75);
      const twinkle=animate?0.74+0.26*Math.sin(now*star.tw+star.phase):0.9;
      const alpha=Math.min(0.95,star.base*twinkle+influence*0.65);
      if(influence>0.025){
        nearby.push({x,y,influence,distance,links:0});
      }
      if(star.bright){
        ctx.globalAlpha=alpha*0.32;
        ctx.strokeStyle=star.color;
        ctx.lineWidth=0.6;
        const glint=star.r*5;
        ctx.beginPath();
        ctx.moveTo(x-glint,y);
        ctx.lineTo(x+glint,y);
        ctx.moveTo(x,y-glint);
        ctx.lineTo(x,y+glint);
        ctx.stroke();
      }
      if(star.r>1.25||star.bright||influence>0.025){
        ctx.globalAlpha=alpha*(0.1+influence*0.2);
        ctx.fillStyle=star.color;
        ctx.beginPath();
        ctx.arc(x,y,radius*3.4,0,TAU);
        ctx.fill();
      }
      ctx.globalAlpha=alpha;
      ctx.fillStyle=star.color;
      ctx.beginPath();
      ctx.arc(x,y,radius,0,TAU);
      ctx.fill();
    }
    // Only compare a capped local set; avoid an all-star quadratic pass.
    const constellation=nearby.sort((a,b)=>a.distance-b.distance).slice(0,MAX_NEARBY);
    ctx.strokeStyle='#9DB1DC';
    ctx.lineWidth=0.65;
    for(let i=0;i<constellation.length;i++){
      const a=constellation[i]!;
      for(let j=i+1;j<constellation.length&&a.links<3;j++){
        const b=constellation[j]!;
        const distance=Math.hypot(a.x-b.x,a.y-b.y);
        if(b.links>=3||distance>95||distance<12){
          continue;
        }
        ctx.globalAlpha=Math.min(a.influence,b.influence)*(1-distance/95)*0.6;
        ctx.beginPath();
        ctx.moveTo(a.x,a.y);
        ctx.lineTo(b.x,b.y);
        ctx.stroke();
        a.links++;
        b.links++;
      }
    }
    if(animate){
      drawShooters(now);
    }
    ctx.globalAlpha=1;
  };

  const spawnShooter=(now:number):void=>{
    if(shooters.length>=2){
      nextShoot=now+rand(6000,12000);
      return;
    }
    const fromLeft=Math.random()<0.5;
    const x=fromLeft?rand(width*0.04,width*0.5):rand(width*0.5,width*0.96);
    const y=rand(0,height*0.42);
    const angle=fromLeft?rand(Math.PI*0.16,Math.PI*0.3):rand(Math.PI*0.7,Math.PI*0.84);
    const speed=rand(420,760);
    shooters.push({
      x,
      y,
      vx:Math.cos(angle)*speed,
      vy:Math.sin(angle)*speed,
      born:now,
      life:rand(480,900),
      len:rand(80,170),
      color:Math.random()<0.65?'#9DB1DC':'#A58ACB'
    });
    nextShoot=now+rand(8000,18000);
  };

  const drawStatic=():void=>{
    if(!stars.length){
      resize();
      return;
    }
    drawStars(performance.now(),false);
  };

  const loop=(now:number):void=>{
    if(!running){
      return;
    }
    frame=requestAnimationFrame(loop);
    if(document.hidden){
      return;
    }
    if(!lastFrame){
      lastFrame=now;
    }
    if(now-lastFrame<FRAME_MS){
      return;
    }
    const delta=Math.min((now-lastFrame)/FRAME_MS,2);
    lastFrame=now;
    if(now>=nextShoot){
      spawnShooter(now);
    }
    drawStars(now,true,delta);
  };

  const start=():void=>{
    if(running||reduce.matches||!isDark()||document.hidden){
      return;
    }
    if(!stars.length){
      resize();
    }
    running=true;
    lastFrame=0;
    nextShoot=performance.now()+rand(5000,11000);
    frame=requestAnimationFrame(loop);
  };

  const stop=():void=>{
    running=false;
    if(frame){
      cancelAnimationFrame(frame);
    }
    frame=0;
    shooters=[];
    resetPointer();
    pointer.strength=0;
    for(const star of stars){
      star.dx=star.dy=star.fx=star.fy=0;
    }
    ctx.clearRect(0,0,width,height);
  };

  const resize=():void=>{
    width=window.innerWidth;
    height=window.innerHeight;
    resetPointer();
    dpr=Math.min(window.devicePixelRatio||1,MAX_DPR);
    canvasEl.width=Math.floor(width*dpr);
    canvasEl.height=Math.floor(height*dpr);
    canvasEl.style.width=`${width}px`;
    canvasEl.style.height=`${height}px`;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    build();
    if(!running){
      drawStatic();
    }
  };

  const sync=():void=>{
    if(!isDark()){
      stop();
      return;
    }
    const wanted=Math.floor(window.innerWidth*Math.min(window.devicePixelRatio||1,MAX_DPR));
    if(canvasEl.width!==wanted||!stars.length){
      resize();
    }
    if(reduce.matches){
      stop();
      drawStatic();
      return;
    }
    start();
  };

  reduce.addEventListener('change',sync);
  window.addEventListener('portfolio:themechange',sync);
  window.addEventListener('resize',()=>{
    if(isDark()){
      resize();
      if(reduce.matches){
        drawStatic();
      }
    }
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      stop();
    }else if(isDark()&&!reduce.matches){
      start();
    }
  });
  const onPointer=(event:PointerEvent):void=>{
    if(!isDark()||reduce.matches||document.hidden){
      return;
    }
    if(event.pointerType==='touch'&&event.buttons===0){
      return;
    }
    if(!pointer.active){
      pointer.x=event.clientX;
      pointer.y=event.clientY;
    }
    pointer.targetX=event.clientX;
    pointer.targetY=event.clientY;
    pointer.active=true;
  };
  window.addEventListener('pointermove',onPointer,{passive:true});
  window.addEventListener('pointerdown',onPointer,{passive:true});
  window.addEventListener('pointerup',event=>{
    if(event.pointerType!=='mouse') resetPointer();
  },{passive:true});
  window.addEventListener('pointercancel',resetPointer,{passive:true});
  document.documentElement.addEventListener('pointerleave',resetPointer);
  window.addEventListener('blur',resetPointer);
  pointer.x=pointer.targetX=window.innerWidth/2;
  pointer.y=pointer.targetY=window.innerHeight/2;
  sync();
}
