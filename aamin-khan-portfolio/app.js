(() => {
  const SCENE_DURATIONS = [7000, 9000, 10500, 11000, 10500, 8500, 12000];
  const AVATAR_STATUSES = [
    'is ready to contribute',
    'summarizes 4+ yrs profile',
    'bridges sales & export ops',
    'builds Excel MIS dashboards',
    'tracks invoices & vouchers',
    'is A+ certified at IT-World',
    'is open to opportunities'
  ];

  let currentScene = 0;
  let isPlaying = true;
  let sceneElapsed = 0;
  let lastTick = performance.now();
  let mode = 'cinema'; // 'cinema' | 'explore'
  let typingTimer = null;

  const body = document.body;
  const cinemaStage = document.getElementById('cinemaStage');
  const interactiveStage = document.getElementById('interactiveStage');
  const scenes = Array.from(document.querySelectorAll('.scene'));
  const chapterDots = Array.from(document.querySelectorAll('.chapter-dot'));
  const floatingPill = document.getElementById('floatingAvatarPill');
  const avatarStatusText = document.getElementById('avatarStatusText');
  const progressBar = document.getElementById('dockProgressBar');
  const dockTimer = document.getElementById('dockTimer');
  const btnPlayPause = document.getElementById('btnPlayPause');
  const iconPlay = document.getElementById('iconPlay');
  const iconPause = document.getElementById('iconPause');
  const btnPrev = document.getElementById('btnPrevScene');
  const btnNext = document.getElementById('btnNextScene');
  const btnSwitchMode = document.getElementById('btnSwitchMode');
  const btnSwitchModeLabel = document.getElementById('btnSwitchModeLabel');
  const btnHireMe = document.getElementById('btnHireMe');
  const brandHome = document.getElementById('brandHome');
  const btnReplayReel = document.getElementById('btnReplayReel');
  const btnExploreFull = document.getElementById('btnExploreFull');
  const btnWatchReelFromIx = document.getElementById('btnWatchReelFromIx');
  const btnCopyEmail = document.getElementById('btnCopyEmail');
  const toastEl = document.getElementById('toast');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    setTimeout(() => toastEl.classList.remove('is-shown'), 2400);
  }

  function runPromptTyping() {
    const el = document.getElementById('promptTypedText');
    if (!el) return;
    const fullText = 'Show verified Accounts, Advanced Excel & MIS profile';
    el.textContent = '';
    let i = 0;
    clearInterval(typingTimer);
    typingTimer = setInterval(() => {
      i += 1;
      el.textContent = fullText.slice(0, i);
      if (i >= fullText.length) clearInterval(typingTimer);
    }, 28);
  }

  function goToScene(index, resetElapsed = true) {
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    if (clamped !== currentScene) {
      scenes[currentScene].classList.remove('scene--active');
      scenes[currentScene].classList.add('scene--exit');
      const prevIdx = currentScene;
      setTimeout(() => scenes[prevIdx].classList.remove('scene--exit'), 700);
    }

    currentScene = clamped;
    if (resetElapsed) sceneElapsed = 0;

    scenes[currentScene].classList.add('scene--active');
    chapterDots.forEach((dot, idx) => {
      dot.classList.toggle('chapter-dot--active', idx === currentScene);
    });

    // Floating avatar pill shows on scenes 1..5
    const showPill = currentScene >= 1 && currentScene <= 5;
    floatingPill.classList.toggle('is-visible', showPill);
    avatarStatusText.textContent = AVATAR_STATUSES[currentScene] || '';

    // Dark obsidian finale styling on topbar
    body.classList.toggle('is-dark-scene', currentScene === 6 && mode === 'cinema');

    dockTimer.textContent = `0${currentScene + 1} / 0${scenes.length}`;
    if (currentScene === 1) runPromptTyping();
  }

  function setPlaying(play) {
    isPlaying = play;
    iconPause.style.display = play ? 'block' : 'none';
    iconPlay.style.display = play ? 'none' : 'block';
    lastTick = performance.now();
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === 'explore') {
      body.classList.remove('mode-cinema', 'is-dark-scene');
      cinemaStage.hidden = true;
      interactiveStage.hidden = false;
      btnSwitchModeLabel.textContent = 'Watch Video Reel';
      setPlaying(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      body.classList.add('mode-cinema');
      interactiveStage.hidden = true;
      cinemaStage.hidden = false;
      btnSwitchModeLabel.textContent = 'Interactive View';
      goToScene(currentScene);
      setPlaying(true);
    }
  }

  // Main Cinema Loop
  function tick(now) {
    const dt = now - lastTick;
    lastTick = now;

    if (mode === 'cinema' && isPlaying) {
      const dur = SCENE_DURATIONS[currentScene];
      sceneElapsed += dt;
      const pct = Math.min(100, (sceneElapsed / dur) * 100);
      progressBar.style.width = `${pct}%`;

      if (sceneElapsed >= dur) {
        if (currentScene < scenes.length - 1) {
          goToScene(currentScene + 1);
        } else {
          // Pause cleanly on the dark closing card so recruiters can click contact links
          setPlaying(false);
          progressBar.style.width = '100%';
        }
      }
    }
    requestAnimationFrame(tick);
  }

  // Playback Controls
  btnPlayPause.addEventListener('click', () => {
    if (!isPlaying && currentScene === scenes.length - 1 && sceneElapsed >= SCENE_DURATIONS[currentScene] - 100) {
      goToScene(0);
    }
    setPlaying(!isPlaying);
  });

  btnPrev.addEventListener('click', () => {
    goToScene(currentScene === 0 ? scenes.length - 1 : currentScene - 1);
  });

  btnNext.addEventListener('click', () => {
    goToScene((currentScene + 1) % scenes.length);
  });

  chapterDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      goToScene(Number(dot.dataset.goto));
    });
  });

  btnSwitchMode.addEventListener('click', () => {
    setMode(mode === 'cinema' ? 'explore' : 'cinema');
  });

  brandHome.addEventListener('click', () => {
    if (mode !== 'cinema') setMode('cinema');
    goToScene(0);
    setPlaying(true);
  });

  btnHireMe.addEventListener('click', (e) => {
    if (mode === 'cinema') {
      e.preventDefault();
      goToScene(6);
      setPlaying(false);
      progressBar.style.width = '100%';
    }
  });

  btnReplayReel.addEventListener('click', () => {
    goToScene(0);
    setPlaying(true);
  });

  btnExploreFull.addEventListener('click', () => setMode('explore'));
  btnWatchReelFromIx.addEventListener('click', () => {
    setMode('cinema');
    goToScene(0);
    setPlaying(true);
  });

  btnCopyEmail.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('khanaamin6375@gmail.com');
      showToast('Copied: khanaamin6375@gmail.com');
    } catch {
      window.location.href = 'mailto:khanaamin6375@gmail.com';
    }
  });

  // Keyboard navigation in Cinema Mode
  window.addEventListener('keydown', (e) => {
    if (mode !== 'cinema') return;
    if (e.code === 'Space') {
      e.preventDefault();
      btnPlayPause.click();
    } else if (e.code === 'ArrowRight') {
      btnNext.click();
    } else if (e.code === 'ArrowLeft') {
      btnPrev.click();
    }
  });

  // Mouse-reactive 3D Tilt for cards
  document.addEventListener('pointermove', (e) => {
    if (window.matchMedia('(max-width: 860px)').matches) return;
    const cards = document.querySelectorAll('.scene--active .tilt-3d, .interactive-stage:not([hidden]) .tilt-3d');
    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        card.style.transform = '';
        return;
      }
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(1000px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-2px)`;
    });
  });

  // =========================================================
  // INTERACTIVE EXPLORER DEMO PROJECTS (Sample Datasets Only)
  // =========================================================
  const DEMO_VIEWS = {
    sales: () => `
      <div class="dash-toolbar">
        <div>
          <strong style="font-size:1.05rem;">Project 01 – Interactive Sales Dashboard (Sample Dataset)</strong>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">PivotTables • VLOOKUP • Target vs Achievement • Product &amp; Salesperson Performance</div>
        </div>
        <div class="dash-tabs" id="salesFilterBar">
          <button class="filter-pill filter-pill--active" data-cat="all" type="button">All Categories</button>
          <button class="filter-pill" data-cat="granite" type="button">Granite</button>
          <button class="filter-pill" data-cat="marble" type="button">Marble</button>
        </div>
      </div>
      <div class="dash-kpis" id="salesKpiContainer" style="margin-top:16px;"></div>
      <div style="margin-top:16px;overflow-x:auto;">
        <table class="mini-table" id="salesDemoTable"></table>
      </div>
    `,
    invoices: () => `
      <div class="dash-toolbar">
        <div>
          <strong style="font-size:1.05rem;">Project 02 – Purchase Invoice Management (Sample Dataset)</strong>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">Supplier Information • Invoice Number &amp; Date • Purchase Amount • Payment Status • Outstanding Balance</div>
        </div>
        <div class="dash-tabs" id="invFilterBar">
          <button class="filter-pill filter-pill--active" data-st="all" type="button">All Statuses</button>
          <button class="filter-pill" data-st="Paid" type="button">Paid</button>
          <button class="filter-pill" data-st="Partial" type="button">Partial</button>
          <button class="filter-pill" data-st="Pending" type="button">Pending</button>
        </div>
      </div>
      <div style="margin-top:16px;overflow-x:auto;">
        <table class="mini-table" id="invDemoTable"></table>
      </div>
    `,
    accounting: () => `
      <div class="dash-toolbar">
        <div>
          <strong style="font-size:1.05rem;">Project 03 – TallyPrime Accounting Workflow (Sample Dataset)</strong>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">Ledger Creation • Purchase &amp; Sales Vouchers • Payment &amp; Receipt Recording • Transaction Summaries</div>
        </div>
        <span class="mini-tag">TallyPrime Ready</span>
      </div>
      <div class="voucher-steps" style="margin-top:16px;">
        <div class="v-step"><span class="v-num">01</span><div><strong>Ledger Creation &amp; Grouping</strong><span>Sundry Creditors, Sundry Debtors, Sales &amp; Purchase Accounts</span></div><span class="v-check">✓</span></div>
        <div class="v-step"><span class="v-num">02</span><div><strong>Purchase Voucher Entry (F9)</strong><span>Sample INV-1042 — Aravali Stone Co. — ₹1,85,000</span></div><span class="v-check">✓</span></div>
        <div class="v-step"><span class="v-num">03</span><div><strong>Sales Voucher Entry (F8)</strong><span>Sample BILL-412 — Wholesale Order — ₹1,42,000</span></div><span class="v-check">✓</span></div>
        <div class="v-step"><span class="v-num">04</span><div><strong>Payment &amp; Receipt Vouchers (F5 / F6)</strong><span>Bank &amp; Cash Settlement Reconciliation Summary</span></div><span class="v-check">✓</span></div>
      </div>
    `,
    inventory: () => `
      <div class="dash-toolbar">
        <div>
          <strong style="font-size:1.05rem;">Project 04 – Inventory Management Dashboard (Sample Dataset)</strong>
          <div style="font-size:0.84rem;color:var(--ink-muted);margin-top:2px;">Opening Stock • Purchase Quantity • Sales Quantity • Closing Stock • Stock Availability</div>
        </div>
        <span class="mini-tag">Formula: Opening + Purchase − Sales</span>
      </div>
      <div style="margin-top:16px;overflow-x:auto;">
        <table class="mini-table">
          <thead>
            <tr><th>Product (Sample)</th><th>Opening</th><th>Purchase</th><th>Sales</th><th>Closing</th><th>Availability</th></tr>
          </thead>
          <tbody>
            <tr><td>Granite Slab A</td><td class="mono">420</td><td class="mono">+180</td><td class="mono">-210</td><td class="mono status-ok">390</td><td><span class="pill-status pill-status--paid">In Stock</span></td></tr>
            <tr><td>Marble Tile B</td><td class="mono">650</td><td class="mono">+200</td><td class="mono">-310</td><td class="mono status-ok">540</td><td><span class="pill-status pill-status--paid">In Stock</span></td></tr>
            <tr><td>Wholesale Unit C</td><td class="mono">510</td><td class="mono">+140</td><td class="mono">-160</td><td class="mono status-ok">490</td><td><span class="pill-status pill-status--paid">In Stock</span></td></tr>
            <tr><td>Polished Block D</td><td class="mono">180</td><td class="mono">+40</td><td class="mono">-145</td><td class="mono" style="color:#b45309;font-weight:700;">75</td><td><span class="pill-status pill-status--part">Reorder Soon</span></td></tr>
          </tbody>
        </table>
      </div>
    `
  };

  const SAMPLE_SALES = [
    { cat: 'granite', product: 'Granite Slab Series A', rep: 'Rep 01 (Sample)', target: 450000, actual: 485000 },
    { cat: 'marble', product: 'Marble Tile Series B', rep: 'Rep 02 (Sample)', target: 400000, actual: 412000 },
    { cat: 'granite', product: 'Export Block Cut C', rep: 'Rep 03 (Sample)', target: 350000, actual: 343000 }
  ];

  const SAMPLE_INVOICES = [
    { supplier: 'Aravali Stone Co.', inv: 'INV-1042', date: '12-Jan', amount: '₹1,85,000', balance: '₹0', status: 'Paid' },
    { supplier: 'Marwar Minerals', inv: 'INV-1048', date: '18-Jan', amount: '₹94,500', balance: '₹24,500', status: 'Partial' },
    { supplier: 'Shekhawati Traders', inv: 'INV-1053', date: '24-Jan', amount: '₹62,000', balance: '₹62,000', status: 'Pending' },
    { supplier: 'PinkCity Quarries', inv: 'INV-1059', date: '29-Jan', amount: '₹1,18,000', balance: '₹0', status: 'Paid' }
  ];

  function renderSalesData(cat) {
    const rows = cat === 'all' ? SAMPLE_SALES : SAMPLE_SALES.filter((r) => r.cat === cat);
    const totalTarget = rows.reduce((s, r) => s + r.target, 0);
    const totalActual = rows.reduce((s, r) => s + r.actual, 0);
    const pct = Math.round((totalActual / totalTarget) * 100);

    document.getElementById('salesKpiContainer').innerHTML = `
      <div class="dash-kpi"><span class="dash-kpi__label">Sample Target</span><strong class="dash-kpi__val">₹${(totalTarget / 100000).toFixed(2)}L</strong><span class="dash-kpi__delta">Filtered View</span></div>
      <div class="dash-kpi"><span class="dash-kpi__label">Sample Actual Sales</span><strong class="dash-kpi__val">₹${(totalActual / 100000).toFixed(2)}L</strong><span class="dash-kpi__delta">Target Achievement: ${pct}%</span></div>
      <div class="dash-kpi"><span class="dash-kpi__label">Products Shown</span><strong class="dash-kpi__val">${rows.length}</strong><span class="dash-kpi__delta">Pivot-Filtered</span></div>
    `;

    document.getElementById('salesDemoTable').innerHTML = `
      <thead><tr><th>Product (Sample)</th><th>Salesperson</th><th>Target</th><th>Actual</th><th>Achievement</th></tr></thead>
      <tbody>
        ${rows.map((r) => {
          const aPct = Math.round((r.actual / r.target) * 100);
          return `<tr><td>${r.product}</td><td>${r.rep}</td><td class="mono">₹${r.target.toLocaleString('en-IN')}</td><td class="mono">₹${r.actual.toLocaleString('en-IN')}</td><td class="mono status-ok">${aPct}%</td></tr>`;
        }).join('')}
      </tbody>
    `;
  }

  function renderInvData(st) {
    const rows = st === 'all' ? SAMPLE_INVOICES : SAMPLE_INVOICES.filter((r) => r.status === st);
    const badgeClass = (s) => (s === 'Paid' ? 'pill-status--paid' : s === 'Partial' ? 'pill-status--part' : 'pill-status--open');
    document.getElementById('invDemoTable').innerHTML = `
      <thead><tr><th>Supplier (Sample)</th><th>Invoice #</th><th>Date</th><th>Purchase Amount</th><th>Outstanding</th><th>Status</th></tr></thead>
      <tbody>
        ${rows.map((r) => `
          <tr>
            <td>${r.supplier}</td>
            <td class="mono">${r.inv}</td>
            <td class="mono">${r.date}</td>
            <td class="mono">${r.amount}</td>
            <td class="mono">${r.balance}</td>
            <td><span class="pill-status ${badgeClass(r.status)}">${r.status}</span></td>
          </tr>
        `).join('')}
      </tbody>
    `;
  }

  function loadDemo(key) {
    const stage = document.getElementById('ixDemoStage');
    stage.innerHTML = DEMO_VIEWS[key]();
    if (key === 'sales') {
      renderSalesData('all');
      document.getElementById('salesFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cat]');
        if (!btn) return;
        document.querySelectorAll('#salesFilterBar .filter-pill').forEach((b) => b.classList.remove('filter-pill--active'));
        btn.classList.add('filter-pill--active');
        renderSalesData(btn.dataset.cat);
      });
    } else if (key === 'invoices') {
      renderInvData('all');
      document.getElementById('invFilterBar').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-st]');
        if (!btn) return;
        document.querySelectorAll('#invFilterBar .filter-pill').forEach((b) => b.classList.remove('filter-pill--active'));
        btn.classList.add('filter-pill--active');
        renderInvData(btn.dataset.st);
      });
    }
  }

  document.getElementById('ixDemoControls').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-demo]');
    if (!btn) return;
    document.querySelectorAll('#ixDemoControls .filter-pill').forEach((b) => b.classList.remove('filter-pill--active'));
    btn.classList.add('filter-pill--active');
    loadDemo(btn.dataset.demo);
  });

  // Init
  loadDemo('sales');
  goToScene(0);
  if (new URLSearchParams(window.location.search).get('mode') === 'explore') {
    setMode('explore');
  }
  requestAnimationFrame(tick);
})();
