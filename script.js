// Scroll reveal
(function(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){ els.forEach(function(e){e.classList.add('in')}); return; }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target);} });
  },{threshold:.12});
  els.forEach(function(e){ io.observe(e); });
})();
// 3D tilt on cards (fine pointers only, rAF-throttled for smoothness)
(function(){
  if(!window.matchMedia('(pointer:fine)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.tilt').forEach(function(card){
    var raf = null, lastEv = null;
    card.addEventListener('pointermove', function(ev){
      lastEv = ev;
      if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = null;
        var r = card.getBoundingClientRect();
        var x = (lastEv.clientX - r.left) / r.width - .5;
        var y = (lastEv.clientY - r.top) / r.height - .5;
        card.style.transform = 'perspective(900px) rotateX(' + (-y*9).toFixed(2) + 'deg) rotateY(' + (x*11).toFixed(2) + 'deg) translateY(-4px)';
      });
    });
    card.addEventListener('pointerleave', function(){
      if(raf){ cancelAnimationFrame(raf); raf = null; }
      card.style.transform = '';
    });
  });
})();
// Orbit: pause when off-screen (saves battery, zero scroll lag) + gentle pointer parallax
(function(){
  var wraps = document.querySelectorAll('.orbit-wrap');
  if(!wraps.length) return;
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        var orb = en.target.querySelector('.orbit');
        if(orb) orb.classList.toggle('paused', !en.isIntersecting);
      });
    },{threshold:.05});
    wraps.forEach(function(w){ io.observe(w); });
  }
  if(!window.matchMedia('(pointer:fine)').matches) return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  wraps.forEach(function(wrap){
    var raf = null, lastEv = null;
    wrap.addEventListener('pointermove', function(ev){
      lastEv = ev;
      if(raf) return;
      raf = requestAnimationFrame(function(){
        raf = null;
        var r = wrap.getBoundingClientRect();
        var x = (lastEv.clientX - r.left) / r.width - .5;
        var y = (lastEv.clientY - r.top) / r.height - .5;
        wrap.style.transform = 'rotateX(' + (-y*7).toFixed(2) + 'deg) rotateY(' + (x*9).toFixed(2) + 'deg)';
      });
    });
    wrap.addEventListener('pointerleave', function(){
      if(raf){ cancelAnimationFrame(raf); raf = null; }
      wrap.style.transform = '';
    });
  });
})();

// Community Chat (hall)
(function(){
  var SB_URL = 'https://tkwutieefhwrspbjjmlw.supabase.co';
  var SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRrd3V0aWVlZmh3cnNwYmpqbWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQyODEyMTksImV4cCI6MjEwOTg1NzIxOX0.oCQ8dUowF9Bs9-Tsg3UXXwxlIDURJs8wvwPK0EcVeCg';
  var sending = false, cache = null;

  var tab = document.createElement('button');
  tab.className = 'chat-tab'; tab.type = 'button'; tab.textContent = 'COMMUNITY CHAT';
  tab.setAttribute('aria-label','Open community chat');

  var backdrop = document.createElement('div'); backdrop.className = 'chat-backdrop';
  var panel = document.createElement('div'); panel.className = 'chat-panel';
  panel.setAttribute('role','dialog'); panel.setAttribute('aria-label','Community Hall');

  var head = document.createElement('div'); head.className = 'chat-head';
  var headTxt = document.createElement('div');
  var ht = document.createElement('div'); ht.className = 't'; ht.textContent = 'Community Hall';
  var hs = document.createElement('div'); hs.className = 's'; hs.textContent = "Everyone's messages — drop yours below";
  headTxt.appendChild(ht); headTxt.appendChild(hs);
  var closeBtn = document.createElement('button'); closeBtn.className = 'chat-close'; closeBtn.type = 'button';
  closeBtn.textContent = '✕'; closeBtn.setAttribute('aria-label','Close community chat');
  head.appendChild(headTxt); head.appendChild(closeBtn);

  var list = document.createElement('div'); list.className = 'chat-list';

  var form = document.createElement('div'); form.className = 'chat-form';
  var fTitle = document.createElement('div'); fTitle.className = 'f-title'; fTitle.textContent = 'Drop your idea, drop your message';
  var nameIn = document.createElement('input'); nameIn.type = 'text'; nameIn.maxLength = 40; nameIn.placeholder = 'Your name';
  var msgIn = document.createElement('textarea'); msgIn.rows = 3; msgIn.maxLength = 500; msgIn.placeholder = 'Your message…';
  var hp = document.createElement('input'); hp.type = 'text'; hp.className = 'hp'; hp.tabIndex = -1; hp.setAttribute('aria-hidden','true');
  var row = document.createElement('div'); row.className = 'f-row';
  var count = document.createElement('span'); count.className = 'chat-count'; count.textContent = '0 / 500';
  var send = document.createElement('button'); send.className = 'chat-send'; send.type = 'button'; send.textContent = 'Drop your message';
  row.appendChild(count); row.appendChild(send);
  var note = document.createElement('div'); note.className = 'chat-note';
  note.textContent = 'Messages are public. Be kind — spam and abuse are removed.';
  form.appendChild(fTitle); form.appendChild(nameIn); form.appendChild(msgIn); form.appendChild(hp); form.appendChild(row); form.appendChild(note);

  panel.appendChild(head); panel.appendChild(list); panel.appendChild(form);
  document.body.appendChild(tab); document.body.appendChild(backdrop); document.body.appendChild(panel);

  function timeAgo(iso){
    var s = Math.floor((Date.now() - new Date(iso).getTime())/1000);
    if(s < 60) return 'just now';
    if(s < 3600) return Math.floor(s/60) + 'm ago';
    if(s < 86400) return Math.floor(s/3600) + 'h ago';
    if(s < 604800) return Math.floor(s/86400) + 'd ago';
    return new Date(iso).toLocaleDateString();
  }
  function renderMsg(m){
    var d = document.createElement('div'); d.className = 'msg';
    var n = document.createElement('span'); n.className = 'm-name'; n.textContent = m.name;
    var t = document.createElement('span'); t.className = 'm-time'; t.textContent = timeAgo(m.created_at);
    var x = document.createElement('div'); x.className = 'm-text'; x.textContent = m.message;
    d.appendChild(n); d.appendChild(t); d.appendChild(x);
    return d;
  }
  function setEmpty(text){
    list.innerHTML = '';
    var e = document.createElement('div'); e.className = 'chat-empty'; e.textContent = text;
    list.appendChild(e);
  }
  function fetchRows(){
    return fetch(SB_URL + '/rest/v1/community_messages?select=name,message,created_at&order=created_at.desc&limit=50', {
      headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY }
    }).then(function(r){
      if(!r.ok) throw new Error('load failed');
      return r.json();
    }).then(function(rows){
      rows.reverse();
      cache = rows;
      return rows;
    });
  }
  function renderRows(rows){
    if(!rows.length){ setEmpty('No messages yet. Be the first — drop your idea!'); return; }
    list.innerHTML = '';
    rows.forEach(function(m){ list.appendChild(renderMsg(m)); });
    list.scrollTop = list.scrollHeight;
  }
  function load(){
    if(!cache) setEmpty('Loading messages…');
    fetchRows().then(renderRows).catch(function(){
      if(!cache) setEmpty('Could not load messages. Check your connection, then close and reopen the hall.');
    });
  }
  function open(){
    panel.classList.add('open'); backdrop.classList.add('open');
    if(location.hash !== '#community') history.replaceState(null, '', '#community');
    if(cache) renderRows(cache);
    load();
  }
  function close(){
    panel.classList.remove('open'); backdrop.classList.remove('open');
    if(location.hash === '#community') history.replaceState(null, '', location.pathname + location.search);
  }
  // Direct link: /#community opens the hall straight away
  function openIfHash(){ if(location.hash === '#community') open(); }
  setTimeout(openIfHash, 60);
  window.addEventListener('load', openIfHash);
  window.addEventListener('pageshow', openIfHash);
  window.addEventListener('hashchange', openIfHash);
  tab.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  msgIn.addEventListener('input', function(){ count.textContent = msgIn.value.length + ' / 500'; });

  send.addEventListener('click', function(){
    if(sending) return;
    if(hp.value) return;
    var name = nameIn.value.trim(), message = msgIn.value.trim();
    if(!name){ nameIn.focus(); return; }
    if(!message){ msgIn.focus(); return; }
    var last = parseInt(localStorage.getItem('yu_last_post') || '0', 10);
    if(Date.now() - last < 20000){ note.textContent = 'Please wait a few seconds before posting again.'; return; }
    sending = true; send.disabled = true; send.textContent = 'Sending…';
    fetch(SB_URL + '/rest/v1/community_messages', {
      method: 'POST',
      headers: { 'apikey': SB_KEY, 'Authorization': 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', 'Prefer': 'return=representation' },
      body: JSON.stringify({ name: name, message: message })
    }).then(function(r){
      if(!r.ok) throw new Error('post failed');
      return r.json();
    }).then(function(rows){
      localStorage.setItem('yu_last_post', String(Date.now()));
      msgIn.value = ''; count.textContent = '0 / 500';
      note.textContent = 'Messages are public. Be kind — spam and abuse are removed.';
      if(rows && rows[0]){
        if(cache) cache.push(rows[0]);
        var empty = list.querySelector('.chat-empty'); if(empty) empty.remove();
        list.appendChild(renderMsg(rows[0]));
        list.scrollTop = list.scrollHeight;
      }
    }).catch(function(){
      note.textContent = 'Could not send. Check your connection and try again.';
    }).finally(function(){
      sending = false; send.disabled = false; send.textContent = 'Drop your message';
    });
  });
})();
