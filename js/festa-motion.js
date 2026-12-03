function animateParty() {
  const details = document.querySelector('.details');
  const sheet = details.querySelector('.sheet');
  const art = sheet.querySelector('.party-art');
  const stage = document.querySelector('.stage');
  const button = sheet.querySelector('.rsvp');
  const namespace = 'http://www.w3.org/2000/svg';
  const loops = [];
  const pool = document.createElementNS(namespace, 'g');
  pool.setAttribute('aria-hidden', 'true');
  pool.style.pointerEvents = 'none';
  art.append(pool);
  function shape(parent, tag, attrs) {
    const node = document.createElementNS(namespace, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  // Sample each existing ribbon once. A travelling wave displaces the edge
  // more strongly near its free end, retaining the original outline at rest.
  art.querySelectorAll('.ribbons path').forEach((path, index) => {
    const length = path.getTotalLength();
    const bounds = path.getBBox();
    const samples = Array.from({length: 96}, (_, n) => path.getPointAtLength(length*n/96));
    function wave(phase) {
      return samples.map(({x,y}, n) => {
        const height = (y-bounds.y)/bounds.height;
        const dx = 7*height*Math.sin(phase+height*5);
        const dy = 3*height*Math.cos(phase+(x-bounds.x)/30);
        return (n?'L':'M')+(x+dx).toFixed(1)+' '+(y+dy).toFixed(1);
      }).join('')+'Z';
    }
    gsap.set(path,{attr:{d:wave(index)}});
    const cycle = gsap.timeline({paused:true, repeat:-1});
    for(let n=1;n<=4;n++) cycle.to(path,{attr:{d:wave(n*Math.PI/2+index)},duration:.77+index*.06,ease:'sine.inOut'});
    loops.push(cycle);
  });
  loops.push(gsap.to('#metal stop:nth-child(3)',{attr:{offset:.7},duration:1.9,yoyo:true,repeat:-1,paused:true,ease:'sine.inOut'}));

  const burst = [];
  for(let i=0;i<26;i++){
    const left=i%2===0;
    const x=(left?61:783)+Math.random()*76;
    const y=300+Math.random()*810;
    const bits=['M-4-7l8 1-2 14-7-2Z','M-3-5q9-4 6 8l-6 4Z','M0-7l5 7-5 7-4-7Z'];
    const bit=shape(pool,'path',{d:bits[i%3],fill:i%4?'url(#metal)':'#74182b',opacity:0});
    const fall=gsap.timeline({paused:true,repeat:i<18?0:-1,repeatDelay:2+Math.random()*5});
    fall.set(bit,{x,y,scale:.7+Math.random()*.5,rotation:i*21,opacity:0})
      .to(bit,{opacity:1,duration:.35},0)
      .to(bit,{x:x+(left?1:-1)*(5+Math.random()*15),y:y+140+Math.random()*70,rotation:'+=160',duration:4+i%4*.65,ease:'sine.inOut'},0)
      .to(bit,{opacity:0,duration:.7},'-=.7');
    if(i<18)burst.push(fall);else loops.push(fall);
  }

  // Foil glints and projected spots stay in the illustrated margins.
  const glints=[[181,224],[240,998],[87,1129],[863,982],[729,968],[805,144],[412,1003],[527,985]];
  glints.forEach(([x,y],i)=>{
    const star=shape(pool,'use',{href:'#spark',x,y,fill:'#ffeab0',opacity:0});
    const cap=i>=6;
    const pulse=gsap.timeline({paused:true,repeat:-1,repeatDelay:cap?9:1.15+i*.27});
    pulse.fromTo(star,{scale:.12,opacity:0,transformOrigin:'50% 50%'},{scale:.8,opacity:1,duration:.37})
      .to(star,{scale:.2,opacity:0,y:-8,duration:.63});
    loops.push(pulse);
  });
  const extras=[];
  function extra(parent,tag,attrs){
    const node=shape(parent,tag,attrs);extras.push(node);return node;
  }
  const mirror=art.querySelector('[clip-path="url(#mirror)"]');
  for(let i=0;i<6;i++){
    const tile=extra(mirror,'rect',{x:93+(i%3)*27,y:980+Math.floor(i/3)*43,width:13,height:16,rx:2,fill:'#ffe69a',opacity:0});
    loops.push(gsap.to(tile,{opacity:.78,x:6,duration:.55+i*.12,yoyo:true,repeat:-1,repeatDelay:.3+i*.19,paused:true}));
  }
  for(let i=0;i<4;i++){
    const glow=shape(pool,'ellipse',{cx:81+i*30,cy:1080+i*15,rx:9,ry:3,fill:'#ffe7a5',opacity:0});
    loops.push(gsap.to(glow,{x:20,y:-12,opacity:.7,duration:.9+i*.18,yoyo:true,repeat:-1,repeatDelay:1,paused:true}));
  }

  let started=false;
  let visible=false;
  let sealVisible=false;
  let showerStarted=false;
  const arrival=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
  arrival.from(sheet,{y:24,duration:.6},0)
    .call(()=>sheet.classList.add('mark-lit'),[],.6)
    .from('.content h1',{opacity:0,y:6,duration:.45},1)
    .fromTo('.content h1 em',{clipPath:'inset(0 100% 0 0)','--nib':'12%','--ink-light':1},{clipPath:'inset(0 -2% 0 0)','--nib':'83%',duration:1,ease:'sine.inOut'},1)
    .to('.content h1 em',{'--ink-light':0,duration:.16},1.92)
    .call(()=>sheet.classList.add('cheering'),[],1.5)
    .from('.diploma-body, .sparkling',{opacity:0,duration:.7,stagger:.12},1.5)
    .from('.content li',{opacity:0,y:5,duration:.55,stagger:.2},2)
    .call(()=>sheet.classList.add('dancing'),[],2.5)
    .from('.pendant',{opacity:0,duration:.85},2.5)
    .call(()=>sheet.classList.add('toasting'),[],3)
    .from('.glass, .notes',{opacity:0,duration:.55,stagger:.12},3)
    .from('.event-cap, .content .invite',{opacity:0,duration:.6},3.5)
    .call(()=>{sheet.classList.add('cap-launch');showerStarted=true;burst.forEach(t=>t.play(0));},[],3.5)
    .from(button,{opacity:0,duration:.85},4)
    .call(()=>button.classList.add('lit'),[],4.1);
  function sync(){
    const active=started && visible && !document.hidden;
    details.classList.toggle('playing',active);
    stage.classList.toggle('seal-rest',!sealVisible || document.hidden);
    arrival.paused(!active);
    loops.forEach(t=>t.paused(!active));
    if(showerStarted)burst.forEach(t=>t.paused(!active));
  }
  details.classList.add('motion-on');
  const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.target===stage)sealVisible=e.isIntersecting;
      else visible=e.isIntersecting;
    }
    sync();
  });
  observer.observe(sheet);observer.observe(stage);
  ScrollTrigger.create({trigger:sheet,start:'top 82%',once:true,onEnter:()=>{started=true;sync()}});
  document.addEventListener('visibilitychange',sync);
  return ()=>{
    observer.disconnect();document.removeEventListener('visibilitychange',sync);
    pool.remove();extras.forEach(e=>e.remove());
    details.classList.remove('motion-on','playing');sheet.classList.remove('mark-lit','cap-launch','cheering','dancing','toasting');stage.classList.remove('seal-rest');button.classList.remove('lit');
  };
}
