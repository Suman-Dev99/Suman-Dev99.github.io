// Scroll reveal
(function(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in')}); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{threshold:.12});
  els.forEach(function(e){ io.observe(e); });
})();
// 3D tilt on cards (fine pointers only)
(function(){
  if(!window.matchMedia('(pointer:fine)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tilt').forEach(function(card){
    card.addEventListener('pointermove', function(ev){
      var r = card.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width - .5;
      var y = (ev.clientY - r.top) / r.height - .5;
      card.style.transform = 'perspective(900px) rotateX(' + (-y*9).toFixed(2) + 'deg) rotateY(' + (x*11).toFixed(2) + 'deg) translateY(-4px)';
    });
    card.addEventListener('pointerleave', function(){ card.style.transform = ''; });
  });
})();
