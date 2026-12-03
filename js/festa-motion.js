function animateParty() {
  const details = document.querySelector('.details');
  const sheet = details.querySelector('.sheet');
  const art = sheet.querySelector('.party-art');
  const stage = document.querySelector('.stage');
  const button = sheet.querySelector('.rsvp');
  const namespace = 'http://www.w3.org/2000/svg';
  const loops = [];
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
        const dx = 6.3*height*Math.sin(phase+height*5);
        const dy = 2.7*height*Math.cos(phase+(x-bounds.x)/30);
        return (n?'L':'M')+(x+dx).toFixed(1)+' '+(y+dy).toFixed(1);
      }).join('')+'Z';
    }
    gsap.set(path,{attr:{d:wave(index)}});
    const cycle = gsap.timeline({paused:true, repeat:-1});
    for(let n=1;n<=4;n++) cycle.to(path,{attr:{d:wave(n*Math.PI/2+index)},duration:.77+index*.06,ease:'sine.inOut'});
    loops.push(cycle);
  });
  loops.push(gsap.to('#metal stop:nth-child(3)',{attr:{offset:.7},duration:2.3,yoyo:true,repeat:-1,paused:true,ease:'sine.inOut'}));

  const extras=[];
  function extra(parent,tag,attrs){
    const node=shape(parent,tag,attrs);extras.push(node);return node;
  }
  const mirror=art.querySelector('[clip-path="url(#mirror)"]');
  for(let i=0;i<6;i++){
    const tile=extra(mirror,'rect',{x:93+(i%3)*27,y:980+Math.floor(i/3)*43,width:13,height:16,rx:2,fill:'#ffe69a',opacity:0});
    loops.push(gsap.to(tile,{opacity:.78,x:6,duration:.55+i*.12,yoyo:true,repeat:-1,repeatDelay:.65+i*.24,paused:true}));
  }
  let started=false;
  let visible=false;
  let sealVisible=false;
  const arrival=gsap.timeline({paused:true,defaults:{ease:'power2.out'}});
  arrival.from(sheet,{y:24,duration:.6},0)
    .call(()=>sheet.classList.add('mark-lit'),[],.6)
    .from('.content h1',{opacity:0,y:6,duration:.45},1)
    .fromTo('.content h1 em',{clipPath:'inset(0 100% 0 0)','--nib':'12%','--ink-light':1},{clipPath:'inset(0 -2% 0 0)','--nib':'83%',duration:1,ease:'sine.inOut'},1)
    .to('.content h1 em',{'--ink-light':0,duration:.16},1.92)
    .call(()=>sheet.classList.add('cheering'),[],1.5)
    .from('.sparkling',{opacity:0,duration:.7},1.5)
    .from('.content li',{opacity:0,y:5,duration:.55,stagger:.2},2)
    .call(()=>sheet.classList.add('dancing'),[],2.5)
    .from('.pendant',{opacity:0,duration:.85},2.5)
    .call(()=>sheet.classList.add('toasting'),[],3)
    .from('.glass, .notes',{opacity:0,duration:.55,stagger:.12},3)
    .from('.content .invite',{opacity:0,duration:.6},3.5)
    .from(button,{opacity:0,duration:.85},4)
    .call(()=>button.classList.add('lit'),[],4.1);
  function sync(){
    const active=started && visible && !document.hidden;
    details.classList.toggle('playing',active);
    stage.classList.toggle('seal-rest',!sealVisible || document.hidden);
    arrival.paused(!active);
    loops.forEach(t=>t.paused(!active));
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
    extras.forEach(e=>e.remove());
    details.classList.remove('motion-on','playing');sheet.classList.remove('mark-lit','cheering','dancing','toasting');stage.classList.remove('seal-rest');button.classList.remove('lit');
  };
}
