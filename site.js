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

  /* Mobile header menu */
  var nt = document.querySelector('.nav-toggle');
  if(nt && nav){
    function setNav(open){
      nav.classList.toggle('open', open);
      nt.setAttribute('aria-expanded', open ? 'true' : 'false');
      nt.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    nt.addEventListener('click', function(e){ e.stopPropagation(); setNav(!nav.classList.contains('open')); });
    document.addEventListener('click', function(e){ if(nav.classList.contains('open') && !nav.contains(e.target)) setNav(false); });
    document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && nav.classList.contains('open')){ setNav(false); nt.focus(); } });
    nav.querySelectorAll('.nav-right a').forEach(function(a){ a.addEventListener('click', function(){ setNav(false); }); });
    window.addEventListener('resize', function(){ if(window.innerWidth > 760) setNav(false); });
  }

  /* FAQ tabs */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  function showTab(t, focus){
    tabs.forEach(function(b){
      var on = b === t;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if(p){ p.hidden = !on; p.classList.toggle('active', on); }
    });
    if(focus) t.focus();
  }
  tabs.forEach(function(b, i){
    b.addEventListener('click', function(){ showTab(b); });
    b.addEventListener('keydown', function(e){
      var n = null;
      if(e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
      if(e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
      if(e.key === 'Home') n = tabs[0];
      if(e.key === 'End') n = tabs[tabs.length - 1];
      if(n){ e.preventDefault(); showTab(n, true); }
    });
  });

  /* Dialog openers */
  document.querySelectorAll('[data-open]').forEach(function(btn){
    var dlg = document.getElementById(btn.getAttribute('data-open'));
    if(!dlg || typeof dlg.showModal !== 'function') return;
    function open(){ dlg.showModal(); var bx = dlg.querySelector('.ag-box'); if(bx) bx.scrollTop = 0; }
    btn.addEventListener('click', open);
    btn.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(); } });
    var closing = false;
    function shut(){
      if(!dlg.open || closing) return;
      if(reduce){ dlg.close(); return; }
      closing = true; dlg.classList.add('closing');
      setTimeout(function(){ dlg.classList.remove('closing'); closing = false; dlg.close(); }, 200);
    }
    dlg.addEventListener('click', function(e){ if(e.target === dlg || (e.target.closest && e.target.closest('[data-close]'))) shut(); });
    dlg.addEventListener('cancel', function(e){ e.preventDefault(); shut(); });
    dlg.addEventListener('close', function(){ btn.focus(); });
  });

  /* Screenshot carousel */
  document.querySelectorAll('[data-carousel]').forEach(function(root){
    var track = root.querySelector('.car-track');
    var slides = [].slice.call(root.querySelectorAll('.car-slide'));
    var dotsBox = root.querySelector('.car-dots');
    var cap = root.querySelector('.car-cap');
    var title = root.querySelector('.car-title');
    var cur = 0, dots = [];
    function go(i){
      i = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[i].offsetLeft, behavior: reduce ? 'auto' : 'smooth' });
    }
    function mark(i){
      cur = i;
      dots.forEach(function(d, n){ d.setAttribute('aria-selected', n === i ? 'true' : 'false'); });
      cap.textContent = slides[i].getAttribute('data-cap');
      title.textContent = slides[i].getAttribute('data-title');
    }
    slides.forEach(function(sl, n){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'car-dot'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', sl.getAttribute('data-title'));
      b.addEventListener('click', function(){ go(n); });
      dotsBox.appendChild(b); dots.push(b);
    });
    mark(0);
    var raf;
    track.addEventListener('scroll', function(){
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function(){
        var i = Math.round(track.scrollLeft / track.clientWidth);
        if(i !== cur) mark(Math.max(0, Math.min(slides.length - 1, i)));
      });
    }, { passive: true });
    root.querySelector('.prev').addEventListener('click', function(){ go(cur - 1); });
    root.querySelector('.next').addEventListener('click', function(){ go(cur + 1); });
    track.addEventListener('keydown', function(e){
      if(e.key === 'ArrowRight'){ e.preventDefault(); go(cur + 1); }
      if(e.key === 'ArrowLeft'){ e.preventDefault(); go(cur - 1); }
    });
    window.addEventListener('resize', function(){ track.scrollTo({ left: slides[cur].offsetLeft, behavior: 'auto' }); });
  });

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
