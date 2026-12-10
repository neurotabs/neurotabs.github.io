(function(){
  var yr = document.getElementById('year');
  if(yr) yr.textContent = new Date().getFullYear();
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Nav border + back-to-top */
  var nav = document.getElementById('nav'), toTop = document.getElementById('toTop');
  function onScroll(){
    var y = window.scrollY;
    if(nav) nav.classList.toggle('scrolled', y > 8);
    if(toTop) toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if(toTop) toTop.addEventListener('click', function(){
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* Products dropdown */
  var pm = document.getElementById('productsMenu');
  if(pm){
    var pb = pm.querySelector('.menu-btn');
    function setMenu(open){ pm.classList.toggle('open', open); pb.setAttribute('aria-expanded', open ? 'true' : 'false'); }
    pb.addEventListener('click', function(e){ e.stopPropagation(); setMenu(!pm.classList.contains('open')); });
    document.addEventListener('click', function(e){ if(!pm.contains(e.target)) setMenu(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ setMenu(false); pb.focus(); } });
    pm.querySelectorAll('a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  }

  /* Gentle reveal on scroll */
  var items = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window) || reduce){
    items.forEach(function(el){ el.classList.add('in'); });
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach(function(el){ io.observe(el); });
})();
