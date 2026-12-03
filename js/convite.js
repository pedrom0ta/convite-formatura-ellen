const $ = selector => document.querySelector(selector);
const seal = $('.seal');
const next = $('.continue');
const rsvp = $('.rsvp');
const confirmation = window.conviteEllen?.confirmacaoUrl?.trim();
if (confirmation) {
  rsvp.href = confirmation;
  rsvp.removeAttribute('aria-disabled');
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    document.documentElement.classList.add('animated');
    const sequence = gsap.timeline({scrollTrigger:{
      trigger:'.journey', start:'top top', end:'bottom bottom', scrub:true,
      invalidateOnRefresh:true,
      onUpdate: self => {
        next.style.visibility = self.progress > .84 ? 'visible' : 'hidden';
        seal.tabIndex = self.progress > .85 ? -1 : 0;
      }
    }});
    sequence.to('.hint',{opacity:0,duration:.12},0)
      .to(seal,{filter:'brightness(1.22) drop-shadow(0 12px 9px #260508)',scale:1.05,duration:.12},0)
      .to(seal,{y:'20svh',scale:1,duration:.32},.12)
      .to('.hinge',{rotationX:-67,filter:'drop-shadow(0 17px 12px #200305aa)',duration:.4},.12)
      .fromTo('.intro',{yPercent:36},{yPercent:0,duration:.42},.14)
      .to('.pocket',{yPercent:21,duration:.4},.12)
      .to('.pocket',{yPercent:105,duration:.38},.6)
      .to(seal,{y:'110svh',duration:.38},.6)
      .to('.hinge',{rotationX:-100,opacity:0,duration:.32},.6)
      .to('.intro',{y:'-8svh',duration:.38},.6);
    const stopParty = animateParty();
    const stage = $('.stage');
    let drag = null;
    function begin(e){
      if(e.touches.length===1) drag={y:e.touches[0].clientY,scroll:window.scrollY,active:false};
    }
    function move(e){
      if(!drag || e.touches.length!==1)return;
      const delta=e.touches[0].clientY-drag.y;
      if(!drag.active && (delta<5 || drag.scroll>2))return;
      drag.active=true;
      e.preventDefault();
      window.scrollTo(0,Math.min(sequence.scrollTrigger.end,drag.scroll+delta*3));
    }
    function finish(){drag=null}
    function open(e){
      e.preventDefault();
      seal.classList.add('shine');
      window.scrollTo({top:sequence.scrollTrigger.end,behavior:'smooth'});
    }
    seal.addEventListener('click',open);
    stage.addEventListener('touchstart',begin,{passive:true});
    stage.addEventListener('touchmove',move,{passive:false});
    stage.addEventListener('touchend',finish);
    stage.addEventListener('touchcancel',finish);
    ScrollTrigger.refresh();
    return ()=>{
      stopParty();
      document.documentElement.classList.remove('animated');
      seal.removeEventListener('click',open);
      stage.removeEventListener('touchstart',begin);
      stage.removeEventListener('touchmove',move);
      stage.removeEventListener('touchend',finish);
      stage.removeEventListener('touchcancel',finish);
      seal.tabIndex=0;
      next.style.visibility='';
    };
  });
}
