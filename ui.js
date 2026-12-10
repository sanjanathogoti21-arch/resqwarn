/* ResQSwarm UI layer: visual only. Reads the DOM, never touches agent state. */
(() => {
  const $ = id => document.getElementById(id), b = document.body;
  b.insertAdjacentHTML('afterbegin', '<div class="bg-grid"></div><div id="vignette"></div>');
  $('simStatusBadge').insertAdjacentHTML('beforebegin', '<span class="live-dot"></span>');
  b.insertAdjacentHTML('beforeend', '<footer class="app-footer">Built for [Hackathon Name] | Multi-Agent Emergency Response</footer>');

  // KPI icons, trend arrows, count-up
  const kp = {kpiActive:['activity','#22d3ee'],kpiDelivered:['package-check','#10b981'],kpiAvgTime:['timer','#f59e0b'],kpiPeople:['users','#a855f7'],kpiSupplies:['boxes','#2dd4bf']};
  Object.entries(kp).forEach(([id,[ic,c]]) => {
    const el = $(id), card = el.parentElement;
    card.insertAdjacentHTML('afterbegin', `<span class="kpi-ico" style="color:${c};background:${c}22"><i data-lucide="${ic}" width="15" height="15"></i></span>`);
    const row = document.createElement('div'), tr = document.createElement('span');
    tr.className = 'trend'; card.insertBefore(row, el); row.append(el, tr);
    let last = el.textContent, raf;
    new MutationObserver(() => {
      const to = el.textContent; if (to === el.dataset.tmp || to === last) return;
      const a = parseInt(last.replace(/,/g,''),10), n = parseInt(to.replace(/,/g,''),10), comma = to.includes(',');
      if (/^[\d,]+$/.test(to) && !isNaN(a)) {
        tr.textContent = n > a ? '▲' : '▼'; tr.className = 'trend ' + (n > a ? 'up' : 'down');
        cancelAnimationFrame(raf); const t0 = performance.now();
        const step = t => { const p = Math.min(1,(t-t0)/450), v = Math.round(a+(n-a)*p);
          el.dataset.tmp = comma ? v.toLocaleString() : String(v); el.textContent = el.dataset.tmp;
          if (p < 1) raf = requestAnimationFrame(step); };
        raf = requestAnimationFrame(step);
      }
      last = to;
    }).observe(el, {childList:true, characterData:true, subtree:true});
  });
  window.lucide && lucide.createIcons();

  // Agent feed: colour tags, slide-in for new bubbles only, "thinking" before Coordinator decisions
  const names = ['Coordinator','Weather','Inventory','Fleet','Route','Demand'], feed = $('agentFeed');
  const think = document.createElement('div'); think.id = 'thinking';
  think.innerHTML = '🧠 Coordinator thinking<i></i><i></i><i></i>'; feed.parentElement.insertBefore(think, feed);
  const seen = new Set(), pend = new Map(); let primed = false, timer;
  function processFeed() {
    const now = Date.now(); let any = false, hasBubbles = false;
    feed.querySelectorAll(':scope>div').forEach(n => {
      const ts = n.querySelector('.font-mono'); if (!ts) return;
      hasBubbles = true;
      const from = (n.querySelector('span.font-bold')?.textContent || '').split('→')[0];
      const name = names.find(x => from.includes(x)) || ''; n.dataset.agent = name;
      const key = ts.textContent + '|' + (n.children[1]?.textContent || '');
      if (!seen.has(key)) { seen.add(key); if (primed) { n.classList.add('fresh'); if (name === 'Coordinator') pend.set(key, now + 800); } }
      const until = pend.get(key);
      if (until && now < until) { n.classList.add('pending'); any = true; } else if (until) pend.delete(key);
    });
    if (hasBubbles) primed = true; else { seen.clear(); pend.clear(); primed = false; }
    think.classList.toggle('on', any);
    if (feed.scrollTop < 40) feed.scrollTop = 0;
    clearTimeout(timer); if (any) timer = setTimeout(processFeed, 850);
  }
  new MutationObserver(processFeed).observe(feed, {childList:true});

  // Inventory bars: amber when running lower (red is already set by the app below 60 units)
  const inv = $('inventoryList');
  new MutationObserver(() => inv.querySelectorAll('.h-full').forEach(x => {
    const w = parseFloat(x.style.width); x.classList.toggle('low', w < 20 && !x.className.includes('bg-rose-500'));
  })).observe(inv, {childList:true});

  // Keep map animations continuous even though the map is redrawn every tick
  window.__syncMapAnim = () => {
    const d = '-' + (Date.now() % 2400) + 'ms';
    document.querySelectorAll('.route-primary,.route-alt,.road-blocked,.hz-MEDIUM,.hz-HIGH,.hz-SEVERE,.vehicle-stuck').forEach(e => e.style.animationDelay = d);
  };

  // Disaster flash + shake
  $('btnTriggerFlood').addEventListener('click', () => {
    const v = $('vignette'); v.classList.remove('flash'); void v.offsetWidth; v.classList.add('flash');
    b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 500);
  });
})();
