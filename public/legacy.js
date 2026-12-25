
    // =========================================================================
    // 1. AUDIO SYNTH
    // =========================================================================
    let audioCtx = null;
    function getAudioCtx() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      return audioCtx;
    }

    function playTone(freq = 523.25, dur = 0.05, type = 'triangle', vol = 0.05) {
      try {
        const ctx = getAudioCtx();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(vol, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + dur);
      } catch (e) {}
    }

    let musicInterval = null;
    function toggleMusic() {
      const tip = document.getElementById('music-tip');
      if (musicInterval) {
        clearInterval(musicInterval);
        musicInterval = null;
        if (tip) tip.textContent = 'lo-fi pod (off)';
        showToast('8-bit lo-fi paused');
        return;
      }
      const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 349.23];
      let step = 0;
      playTone(notes[0], 0.16, 'sine', 0.035);
      musicInterval = setInterval(() => {
        step = (step + 1) % notes.length;
        playTone(notes[step], 0.18, 'sine', 0.03);
      }, 420);
      if (tip) tip.textContent = 'lo-fi pod (on)';
      catReact('♪', 1400);
      showToast('playing 8-bit lo-fi loop');
    }

    // =========================================================================
    // 2. BOOT / START SCREEN & TOAST
    // =========================================================================
    let toastTimer = null;
    function showToast(msg) {
      const el = document.getElementById('toast');
      if (!el) return;
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    function syncLayerInert() {
      if (!('inert' in HTMLElement.prototype)) return;
      const scr = document.getElementById('start-screen');
      const desktop = document.getElementById('os-desktop');
      const flat = document.getElementById('flatlands-view');
      const isBooted = Boolean(scr?.classList.contains('booted'));
      const isFlatOpen = Boolean(flat?.classList.contains('open'));
      if (scr) scr.inert = isBooted;
      if (desktop) desktop.inert = !isBooted;
      if (flat) flat.inert = !isFlatOpen;
    }

    function bootOS() {
      const scr = document.getElementById('start-screen');
      if (!scr || scr.classList.contains('booted')) return;
      playTone(523.25, 0.07);
      setTimeout(() => playTone(659.25, 0.07), 70);
      setTimeout(() => playTone(783.99, 0.12), 140);
      scr.classList.add('booted');
      if (typeof startParticlesController !== 'undefined') startParticlesController.stop();
      syncLayerInert();
      try {
        if (window.location.pathname !== '/page') {
          history.pushState(null, '', '/page');
        }
      } catch (e) {}
      setTimeout(() => catReact('♥', 1500), 400);
    }

    function bootAndOpen(winId) {
      bootOS();
      setTimeout(() => openWindow(winId), 120);
    }

    window.addEventListener('keydown', (e) => {
      const scr = document.getElementById('start-screen');
      if (scr && !scr.classList.contains('booted') && (e.key === 'Enter' || e.key === ' ')) {
        const interactive = e.target && e.target.closest ? e.target.closest('a, button') : null;
        if (!interactive || interactive.id === 'btn-start') {
          e.preventDefault();
          bootOS();
        }
      }
      if (e.key === 'Escape') {
        document.querySelectorAll('.os-window.open').forEach(w => closeWindow(w.id));
        closeIsoPops();
        closeCatIntro();
        closeSitemap();
        document.getElementById('flatlands-view')?.classList.remove('open');
      }
    });

    // =========================================================================
    // 2B. ASCII SITEMAP & FLATLANDS ROUTER
    // =========================================================================
    const flatlandsPages = {
      'page/now': `
        <h1>now (Paderborn, Germany)</h1>
        <p><em>Updated December 2026</em></p>
        <p>I am currently studying for my <strong>M.Sc. in Informatik (Computer Science)</strong> at the <strong>University of Paderborn</strong>, focusing on Web Security, Software Engineering, and AI/ML.</p>
        <ul>
          <li>Built and shipped <strong>IronFlow</strong>, an AI-assisted 3D gym planner built with Next.js 16, Three.js, Supabase, and Gemini API featuring interactive form guidance, live set logging, recovery tracking, and allergy-safe macros.</li>
          <li>Built and shipped <strong>DentalFlow</strong>, a self-hosted n8n, Gemini 3.6 Flash, Notion, and Next.js 15 automation console for dental practice inquiries (using 100% synthetic demo data).</li>
          <li>Shipped <strong>SPURFRAME</strong>, a privacy-first browser studio with 523+ client-side tools across 12 disciplines plus a local Link Studio companion.</li>
          <li>Working on <strong>Arbeitslos</strong>, a job search and application tracker for Germany that runs a 12-hour automated snapshot pipeline on Supabase with PostgreSQL RLS.</li>
          <li>Improving <strong>NeuraNews</strong> (an AI news reader) and <strong>InvoiceGuard AI</strong> (Azure Document Intelligence paired with deterministic policy checks).</li>
          <li>Making late-night masala chai, hitting the gym, watching anime, and tinkering with this 8-bit room.</li>
        </ul>
      `,
      'page/about': `
        <h1>about me</h1>
        <div class="flat-about-hero">
          <figure class="flat-ascii-card">
            <pre class="flat-ascii-art" role="img" aria-label="ASCII portrait of Umang Raval">    .                                                      .:+++++:     
                                ..:.. ....                   .::::...   
    .                   .:+:::+++++++++++:.:             .    ..::...   
    ...              .:++++++++#########++++:..        .....         .  
  .. .         ...:::+++++###############+++:::.                .   .   
   ::         .::+++++++###################+++.                   : ... 
    :.      ..++++++++++#####++############+::.                      . .
    . :    .++++++++++++++++#########+#####++::                      .  
    ...    +#++++++++++++++#############+#+++::.                        
:    :    :##++++####+#+++++++++::+++:+###++++++:                   .   
 #    :.. #++++++####+++:..             .:+++++++++:                .   
  :   .. .:.    .:+++++:.            .      :++++++++.              :   
  #                ::++:            +%#+     .::::::+:.             :   
  #                  .:                    .:..  .....              .   
:    .               :.                              .              .   
                    +++                        .:::+++:                 
                   ++##:                  :::++++++++++.      :+##+##   
    +             +###+#+                 ++++++++++++++    ..:...   %  
  + .:          .++###++++               +########+++++:   ....:##:. :@ 
  %  .          ++#####++++            .+############+++.  :   :##+:+:% 
  %            .:++++::+###+    .....:+#############+++::  +: . +##+++@ 
  %    .      .           :: .+:+##################+++++:::#+:##++#++%  
  %    ##+++::.       ++:   ++#++++##############+++++:++:++:#%#++++#   
  %    ###+:.      .. ::.::+++################+#+++++++++:+:+###+:++.   
  %    +++:..::.. ... .::.::::::+++##########+#+++++++++::+:+##+:+:     
  %    .++:::.. ..:::.:::++++:::+::++########+++++++++++::.######.  .   
  %     +++:   ..          .::  .:::++##+++:+++++++++++:.. +####+   .   
  #     +++..    .:++:++++::.      ::+##++++++++++++++::                
        :++     ::.::..:::+++++++:..++#++++++++++++++:.     .           
        .+:. .::.        ..:++++++++:++++++++++++++::..  ::::           
         ++. :::.       .:+++++::::::::::+++:+++::::.   .:+++           
         .+   ...:.:+++++++++++:::+:::::::::+:.:..     .:++++           
          ::  .::.::++:+++++++:+++:+:: :...:...       .::++++           
           .+:   .:+:. .:::...+:+::.:.               .::++##+           
             ::    :::  ...   .:.                   ::::+++#+++:.       
            .. .                                  ...:::+++#+:  .:++:   
         :+                                      ...:::+++##++      +#  
       :#:        +.                             ::::+++++##+#       :  
      +#:        .++:                   ..::....:+:++:++#+#+++.         
     +#+.        :+::.                .:..:.::..+:++:++++++++++      .  
                 :++:.:             . .......::::++++#+#++++++::     :  
                  ++:...             . ...::++++++####+#+++++++:    .+  
         .         :+:..              .:::++++++++####++++++++:.   .++  
         :           .:.....   .    ..::++++++++####+++++++++:.    +:+  </pre>
          </figure>
          <div class="flat-about-intro">
            <p>Hi, I'm <strong>Umang Arvindbhai Raval</strong>, a software engineer and M.Sc. Computer Science student at the University of Paderborn, originally from Gujarat, India.</p>
            <p>I enjoy building dependable backend services, full-stack web apps, and practical AI automation pipelines. Right now I am shipping <strong>IronFlow</strong> (Next.js 16, Three.js, Supabase, and Gemini AI 3D gym planner) and <strong>DentalFlow</strong> (self-hosted n8n, Gemini 3.6 Flash, Notion, and Next.js 15 with 100% synthetic demo data), focusing on clean database design, solid web security, and deterministic validation rather than quick wrappers.</p>
            <p><a class="cv-download-btn" href="/Umang-Raval-CV.pdf" target="_blank" rel="noopener" download="Umang-Raval-CV.pdf">Download CV (PDF)</a></p>
          </div>
        </div>
        <h2>experience &amp; education</h2>
        <ul>
          <li><strong>Web Developer Intern at Myriad Solutionz</strong> (01/2025 – 06/2025, Ahmedabad): Shipped REST APIs, RBAC, and PostgreSQL schemas across two production systems (Stars HRMS and Track &amp; Trace logistics) in a 20-person Agile team, cutting manual processing time by <strong>60%</strong>.</li>
          <li><strong>M.Sc. Informatik at University of Paderborn</strong> (04/2026 – Present): Focused on Web Security, Software Engineering, and AI/ML.</li>
          <li><strong>B.Tech. Computer Engineering at Ganpat University</strong> (2021 – 2025, GPA 1.4): Thesis on <em>Performance Tuning of Data-Intensive Web Application Tiers</em>.</li>
        </ul>
        <h2>languages</h2>
        <p>English (C1 Professional) · German (B1) · Hindi (Native) · Gujarati (Native)</p>
      `,
      'page/uses': `
        <h1>uses: my dev stack &amp; tools</h1>
        <p>Here is what I reach for when building backend services, full-stack platforms, and AI pipelines:</p>
        <ul>
          <li><strong>Languages:</strong> TypeScript, JavaScript, Python, Java, C, C++, SQL</li>
          <li><strong>Backend &amp; APIs:</strong> Node.js, Express.js, FastAPI, REST APIs, RBAC, JWT, HTTP-only Cookies</li>
          <li><strong>Frontend:</strong> React.js, Next.js, HTML5, CSS3, HTML5 Canvas, IndexedDB</li>
          <li><strong>Databases:</strong> PostgreSQL, Supabase (with Row-Level Security), MongoDB, MySQL, Data Modeling</li>
          <li><strong>AI &amp; Document Pipelines:</strong> Azure AI Document Intelligence, Azure OpenAI, OpenAI API, structured JSON extraction &amp; prompt engineering</li>
          <li><strong>Real-Time &amp; Security:</strong> WebRTC, Socket.io, HTTPS/TLS, XSS/CSRF mitigation, Input Validation, Burp Suite</li>
          <li><strong>Environment &amp; Ops:</strong> Linux, Bash, Docker, Git, GitHub Actions, Azure Container Apps</li>
        </ul>
      `,
      'page/links': `
        <h1>links &amp; projects</h1>
        <p>Places you can find me around the web and live builds you can explore:</p>
        <ul class="flat-links-grid">
          <li><strong>Curriculum Vitae (PDF)</strong><br><a href="/Umang-Raval-CV.pdf" target="_blank" rel="noopener">Umang-Raval-CV.pdf</a></li>
          <li><strong>GitHub</strong><br><a href="https://github.com/DepresseDeeZ" target="_blank" rel="noopener">github.com/DepresseDeeZ</a></li>
          <li><strong>LinkedIn</strong><br><a href="https://linkedin.com/in/umangraval365" target="_blank" rel="noopener">in/umangraval365</a></li>
          <li><strong>Email</strong><br><a href="mailto:umangaraval@gmail.com">umangaraval@gmail.com</a></li>
          <li><strong>IronFlow (Live)</strong><br><a href="https://ironflow.umangraval.me/" target="_blank" rel="noopener">ironflow.umangraval.me</a> · <a href="https://github.com/DepresseDeeZ/IronFlow" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>DentalFlow (Live)</strong><br><a href="https://dentalflow.umangraval.me/" target="_blank" rel="noopener">dentalflow.umangraval.me</a> · <a href="https://github.com/DepresseDeeZ/dentalflow" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>SPURFRAME (Live)</strong><br><a href="https://spurframe.umangraval.me/" target="_blank" rel="noopener">spurframe.umangraval.me</a> · <a href="https://github.com/DepresseDeeZ/spurframe" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>Arbeitslos (Live)</strong><br><a href="https://arbeitslos.netlify.app/" target="_blank" rel="noopener">arbeitslos.netlify.app</a> · <a href="https://github.com/DepresseDeeZ/arbeitslos" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>InvoiceGuard AI (Live)</strong><br><a href="/invoiceguard/" target="_blank" rel="noopener">umangraval.me/invoiceguard</a> · <a href="https://github.com/DepresseDeeZ/InvoiceGuard" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>NeuraNews (Live)</strong><br><a href="/neuranews/" target="_blank" rel="noopener">umangraval.me/neuranews</a> · <a href="https://github.com/DepresseDeeZ/neuranews" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>ResuScan (Live)</strong><br><a href="https://resuscan-nine.vercel.app/" target="_blank" rel="noopener">resuscan-nine.vercel.app</a> · <a href="https://github.com/DepresseDeeZ/ResumeAnalyser" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>VirtuConnect (Live)</strong><br><a href="https://virtu-connect-ivory.vercel.app/" target="_blank" rel="noopener">virtu-connect-ivory.vercel.app</a> · <a href="https://github.com/DepresseDeeZ/VirtuConnect" target="_blank" rel="noopener">GitHub</a></li>
          <li><strong>Estate Hub (Live)</strong><br><a href="https://real-estate-omega-five-23.vercel.app/" target="_blank" rel="noopener">real-estate-omega-five-23.vercel.app</a> · <a href="https://github.com/DepresseDeeZ/realEstate" target="_blank" rel="noopener">GitHub</a></li>
        </ul>
      `,
      'page/404': `
        <h1>🎋 hidden bamboo grove (404)</h1>
        <p>You wandered off the lantern-lit trail into a quiet spirit grove. Nothing is broken here, just a peaceful side quest in Paderborn.</p>
        <p><a href="/page" onclick="navigateRoute('page', event)">← warp back to umang's room (/page)</a></p>
      `
    };

    let lastTriggerEl = null;
    function openSitemap(e) {
      if (e) e.stopPropagation();
      lastTriggerEl = document.activeElement;
      closeIsoPops();
      document.getElementById('sitemap-overlay')?.classList.add('visible');
      playTone(698.46, 0.06);
      catReact('!', 1000);
      setTimeout(() => document.getElementById('closemap')?.focus(), 40);
    }

    function closeSitemap() {
      const overlay = document.getElementById('sitemap-overlay');
      if (!overlay?.classList.contains('visible')) return;
      overlay.classList.remove('visible');
      if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
        lastTriggerEl.focus();
      }
      lastTriggerEl = null;
    }

    function renderRoute(route) {
      const scr = document.getElementById('start-screen');
      const flat = document.getElementById('flatlands-view');

      if (route === 'home') {
        flat?.classList.remove('open');
        scr?.classList.remove('booted');
        syncLayerInert();
        if (typeof startParticlesController !== 'undefined') startParticlesController.start();
        return;
      }

      if (route === 'page') {
        scr?.classList.add('booted');
        flat?.classList.remove('open');
        syncLayerInert();
        if (typeof startParticlesController !== 'undefined') startParticlesController.stop();
        showToast('Entered Quest Room (/page)');
        return;
      }

      const html = Object.hasOwn(flatlandsPages, route) ? flatlandsPages[route] : flatlandsPages['page/404'];
      scr?.classList.add('booted');
      if (typeof startParticlesController !== 'undefined') startParticlesController.stop();
      const contentEl = document.getElementById('flat-content');
      if (contentEl) contentEl.innerHTML = html;
      document.querySelectorAll('.flat-nav a').forEach(a => {
        a.classList.toggle('active', a.dataset.route === route);
      });
      if (flat) {
        flat.classList.add('open');
        flat.scrollTop = 0;
      }
      syncLayerInert();
    }

    function routeFromPath(pathname) {
      try {
        return decodeURIComponent(pathname).replace(/^\/+|\/+$/g, '') || 'home';
      } catch (e) {
        return 'page/404';
      }
    }

    function syncRouteFromPath() {
      const route = routeFromPath(window.location.pathname);
      const staticSubpaths = ['v3', 'v5', 'neuranews', 'invoiceguard', 'guardai', 'spurframe'];
      if (staticSubpaths.some(p => route === p || route.startsWith(`${p}/`))) {
        return;
      }
      if (route) renderRoute(route);
    }

    function navigateRoute(route, e) {
      if (e) e.preventDefault();
      const targetPath = route === 'home' ? '/' : `/${route}`;
      try {
        if (window.location.pathname !== targetPath) {
          history.pushState(null, '', targetPath);
        }
      } catch (err) {}
      closeSitemap();
      closeIsoPops();
      playTone(587.33, 0.05);
      renderRoute(route);
    }

    window.addEventListener('popstate', syncRouteFromPath);

    // =========================================================================
    // 3. ISOMETRIC SKEWED QUICK-LOOK POPUPS (elle's room style)
    // =========================================================================
    function closeIsoPops() {
      document.querySelectorAll('.iso-pop').forEach(p => {
        p.classList.remove('show-r', 'show-l');
      });
    }

    function toggleIsoPop(id, dir = 'r', e) {
      if (e) e.stopPropagation();
      const target = document.getElementById(id);
      if (!target) return;
      const cls = dir === 'r' ? 'show-r' : 'show-l';
      const isAlreadyOpen = target.classList.contains(cls);
      closeIsoPops();
      if (!isAlreadyOpen) {
        target.classList.add(cls);
        playTone(620, 0.05);
        catReact('!', 900);
      }
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.iso-pop') && !e.target.closest('.room-obj')) {
        closeIsoPops();
      }
    });

    // =========================================================================
    // 4. LIVE GERMAN CLOCK (Europe/Berlin) & MOOD CYCLER
    // =========================================================================
    const germanyClockFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short',
      hourCycle: 'h23'
    });

    function updateGermanClock() {
      const germanTime = germanyClockFormatter.format(new Date());
      const clockEl = document.getElementById('de-clock');
      const nightEl = document.getElementById('night-de-time');
      if (clockEl) clockEl.textContent = germanTime;
      if (nightEl) nightEl.textContent = germanTime;
    }

    setInterval(updateGermanClock, 1000);
    updateGermanClock();

    const moods = ['building', 'shipping', 'debugging', 'researching', 'caffeinated'];
    let moodIdx = 0;
    function cycleMood() {
      moodIdx = (moodIdx + 1) % moods.length;
      const chip = document.getElementById('mood-chip');
      if (chip) chip.textContent = `status: ${moods[moodIdx]}`;
      playTone(620, 0.04);
      catReact('!', 900);
    }

    // =========================================================================
    // 5. DRAGGABLE WINDOWS MANAGER
    // =========================================================================
    let topZ = 300;
    let lastWindowTrigger = null;
    function openWindow(id) {
      closeIsoPops();
      const win = document.getElementById(id);
      if (!win) return;
      lastWindowTrigger = document.activeElement;
      win.classList.remove('dragged');
      win.style.left = '';
      win.style.top = '';
      win.style.zIndex = ++topZ;
      win.classList.add('open');
      playTone(587.33, 0.05);
      catReact('!', 1000);
      if (id === 'win-terminal') {
        setTimeout(() => document.getElementById('term-input')?.focus(), 80);
      } else {
        setTimeout(() => win.querySelector('.mac-dot.close')?.focus(), 80);
      }
    }

    function closeWindow(id) {
      const win = document.getElementById(id);
      if (!win) return;
      win.classList.remove('open', 'expanded', 'dragged');
      win.style.left = '';
      win.style.top = '';
      playTone(392.0, 0.04);
      if (lastWindowTrigger && typeof lastWindowTrigger.focus === 'function') {
        lastWindowTrigger.focus();
      }
      lastWindowTrigger = null;
    }

    function toggleExpand(id) {
      const win = document.getElementById(id);
      if (!win) return;
      win.classList.toggle('expanded');
      playTone(659.25, 0.04);
    }

    let dragEl = null, offsetX = 0, offsetY = 0;
    document.querySelectorAll('.os-window').forEach((win) => {
      win.addEventListener('mousedown', () => { win.style.zIndex = ++topZ; });
      win.addEventListener('touchstart', () => { win.style.zIndex = ++topZ; }, { passive: true });
      const header = win.querySelector('.win-header');
      const controls = win.querySelector('.mac-controls');

      if (controls) {
        ['mousedown', 'touchstart'].forEach(ev =>
          controls.addEventListener(ev, (e) => e.stopPropagation(), { passive: true })
        );
      }

      if (header) {
        const startDrag = (clientX, clientY, target) => {
          if (target.closest('.mac-controls')) return;
          dragEl = win;
          const rect = win.getBoundingClientRect();
          win.classList.add('dragged');
          win.style.left = rect.left + 'px';
          win.style.top = rect.top + 'px';
          offsetX = clientX - rect.left;
          offsetY = clientY - rect.top;
          win.style.zIndex = ++topZ;
        };

        header.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY, e.target));
        header.addEventListener('touchstart', (e) => {
          const t = e.touches[0];
          if (t) startDrag(t.clientX, t.clientY, e.target);
        }, { passive: true });
      }
    });

    const moveDrag = (clientX, clientY) => {
      if (!dragEl) return;
      const nx = Math.max(8, Math.min(window.innerWidth - 120, clientX - offsetX));
      const ny = Math.max(12, Math.min(window.innerHeight - 80, clientY - offsetY));
      dragEl.style.left = nx + 'px';
      dragEl.style.top = ny + 'px';
    };

    window.addEventListener('mousemove', (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener('touchmove', (e) => {
      if (!dragEl) return;
      const t = e.touches[0];
      if (t) moveDrag(t.clientX, t.clientY);
    }, { passive: true });

    window.addEventListener('mouseup', () => { dragEl = null; });
    window.addEventListener('touchend', () => { dragEl = null; });

    // =========================================================================
    // 6. WALKING PIXEL AVATAR & 6 OUTFITS
    // =========================================================================
    const outfitConfigs = {
      nerd: {
        label: 'Cool Dev Nerd',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/>
          <rect x="6" y="4" width="12" height="5" fill="#18151e"/>
          <rect x="7" y="7" width="10" height="7" fill="#d99b6c"/>
          <rect x="7" y="9" width="4" height="3" fill="#2a2433"/><rect x="13" y="9" width="4" height="3" fill="#2a2433"/>
          <rect x="8" y="10" width="2" height="1" fill="#fff"/><rect x="14" y="10" width="2" height="1" fill="#fff"/>
          <rect x="11" y="10" width="2" height="1" fill="#2a2433"/>
          <rect x="6" y="14" width="12" height="9" fill="#d98b00"/><rect x="11" y="14" width="2" height="9" fill="#a86800"/>
          <rect x="7" y="23" width="4" height="5" fill="#3a3d5c"/><rect x="13" y="23" width="4" height="5" fill="#3a3d5c"/>
          <rect x="6" y="28" width="5" height="2" fill="#fff"/><rect x="13" y="28" width="5" height="2" fill="#fff"/>
        </svg>`
      },
      rpg: {
        label: 'RPG Fighter',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="18" y="2" width="3" height="16" fill="#cbd5e1"/><rect x="19" y="2" width="1" height="15" fill="#ffffff"/>
          <rect x="16" y="16" width="7" height="2" fill="#d98b00"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/><rect x="6" y="4" width="12" height="4" fill="#18151e"/>
          <rect x="6" y="6" width="12" height="2" fill="#ef4444"/>
          <rect x="7" y="8" width="10" height="6" fill="#d99b6c"/>
          <rect x="9" y="10" width="2" height="2" fill="#18151e"/><rect x="13" y="10" width="2" height="2" fill="#18151e"/>
          <rect x="6" y="14" width="12" height="9" fill="#475569"/><rect x="8" y="15" width="8" height="4" fill="#94a3b8"/>
          <rect x="6" y="20" width="12" height="2" fill="#92400e"/>
          <rect x="7" y="23" width="4" height="5" fill="#1e293b"/><rect x="13" y="23" width="4" height="5" fill="#1e293b"/>
          <rect x="6" y="28" width="5" height="2" fill="#78350f"/><rect x="13" y="28" width="5" height="2" fill="#78350f"/>
        </svg>`
      },
      highschool: {
        label: 'Anime Highschool',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/><rect x="6" y="4" width="12" height="5" fill="#18151e"/>
          <rect x="7" y="7" width="10" height="7" fill="#d99b6c"/>
          <rect x="9" y="10" width="2" height="2" fill="#18151e"/><rect x="13" y="10" width="2" height="2" fill="#18151e"/>
          <rect x="6" y="14" width="12" height="9" fill="#1f2029"/>
          <rect x="10" y="14" width="4" height="1" fill="#ffffff"/>
          <rect x="11" y="16" width="2" height="1" fill="#facc15"/><rect x="11" y="19" width="2" height="1" fill="#facc15"/>
          <rect x="7" y="23" width="4" height="5" fill="#1f2029"/><rect x="13" y="23" width="4" height="5" fill="#1f2029"/>
          <rect x="6" y="28" width="5" height="2" fill="#ffffff"/><rect x="13" y="28" width="5" height="2" fill="#ffffff"/>
        </svg>`
      },
      gym: {
        label: 'Gym Mode',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/>
          <rect x="6" y="5" width="12" height="2" fill="#38bdf8"/>
          <rect x="7" y="7" width="10" height="7" fill="#d99b6c"/>
          <rect x="9" y="10" width="2" height="2" fill="#18151e"/><rect x="13" y="10" width="2" height="2" fill="#18151e"/>
          <rect x="4" y="15" width="3" height="6" fill="#d99b6c"/><rect x="17" y="15" width="3" height="6" fill="#d99b6c"/>
          <rect x="19" y="18" width="4" height="2" fill="#334155"/><rect x="22" y="17" width="2" height="4" fill="#0f172a"/>
          <rect x="7" y="14" width="10" height="8" fill="#0f172a"/><rect x="10" y="16" width="4" height="2" fill="#38bdf8"/>
          <rect x="7" y="22" width="4" height="5" fill="#475569"/><rect x="13" y="22" width="4" height="5" fill="#475569"/>
          <rect x="6" y="28" width="5" height="2" fill="#38bdf8"/><rect x="13" y="28" width="5" height="2" fill="#38bdf8"/>
        </svg>`
      },
      pool: {
        label: 'Pool & Shades',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/><rect x="6" y="4" width="12" height="4" fill="#18151e"/>
          <rect x="7" y="7" width="10" height="7" fill="#d99b6c"/>
          <rect x="7" y="9" width="10" height="3" fill="#0f172a"/><rect x="8" y="10" width="3" height="1" fill="#38bdf8"/><rect x="13" y="10" width="3" height="1" fill="#38bdf8"/>
          <rect x="7" y="14" width="10" height="5" fill="#d99b6c"/>
          <rect x="4" y="18" width="16" height="4" rx="2" fill="#ff7aa2"/><rect x="7" y="18" width="4" height="4" fill="#fff"/>
          <rect x="7" y="22" width="4" height="4" fill="#0ea5e9"/><rect x="13" y="22" width="4" height="4" fill="#0ea5e9"/>
          <rect x="7" y="26" width="4" height="3" fill="#d99b6c"/><rect x="13" y="26" width="4" height="3" fill="#d99b6c"/>
        </svg>`
      },
      shinobi: {
        label: 'Shonen Shinobi',
        svg: `<svg width="48" height="64" viewBox="0 0 24 32" shape-rendering="crispEdges">
          <ellipse cx="12" cy="30" rx="6" ry="2" fill="rgba(47,42,53,0.22)"/>
          <rect x="7" y="2" width="10" height="3" fill="#18151e"/>
          <rect x="6" y="5" width="12" height="2" fill="#334155"/><rect x="9" y="5" width="6" height="2" fill="#cbd5e1"/>
          <rect x="7" y="7" width="10" height="7" fill="#d99b6c"/>
          <rect x="9" y="10" width="2" height="2" fill="#18151e"/><rect x="13" y="10" width="2" height="2" fill="#18151e"/>
          <rect x="6" y="14" width="12" height="9" fill="#2e5939"/><rect x="11" y="14" width="2" height="9" fill="#1e293b"/>
          <rect x="18" y="18" width="4" height="2" fill="#cbd5e1"/>
          <rect x="7" y="23" width="4" height="5" fill="#1e293b"/><rect x="13" y="23" width="4" height="5" fill="#1e293b"/>
          <rect x="6" y="28" width="5" height="2" fill="#0f172a"/><rect x="13" y="28" width="5" height="2" fill="#0f172a"/>
        </svg>`
      }
    };

    const avatarEl = document.getElementById('avatar');
    let ax = 196, ay = 224, tx = 196, ty = 224, facingLeft = false;

    function equipOutfit(key, silent = false) {
      const cfg = Object.hasOwn(outfitConfigs, key) ? outfitConfigs[key] : null;
      if (!cfg || !avatarEl) return;
      avatarEl.innerHTML = cfg.svg;
      document.querySelectorAll('.outfit-card, .sprue-slot').forEach(c =>
        c.classList.toggle('active', c.dataset.fit === key)
      );
      try { localStorage.setItem('umang_outfit_key', key); } catch (e) {}
      if (!silent) {
        playTone(698.46, 0.06);
        catReact('★', 1300);
        showToast(`🧥 equipped: ${cfg.label}`);
      }
    }
    equipOutfit('nerd', true);

    function inDiamond(px, py) {
      const cx = 220, cy = 286, rx = 148, ry = 76;
      return Math.abs(px - cx) / rx + Math.abs(py - cy) / ry <= 1;
    }

    function startWalkLoop() {
      if (walkFrame === null && !document.hidden) {
        walkFrame = requestAnimationFrame(walkLoop);
      }
    }

    document.getElementById('walk-zone')?.addEventListener('click', (e) => {
      if (document.body.classList.contains('sleeping')) {
        showToast('💤 shh... umang is asleep! flip the wall switch to wake up');
        return;
      }
      const stageRect = document.getElementById('room-stage').getBoundingClientRect();
      const scale = stageRect.width / 440;
      const rx = (e.clientX - stageRect.left) / scale;
      const ry = (e.clientY - stageRect.top) / scale;
      if (inDiamond(rx, ry)) {
        tx = rx - 24;
        ty = ry - 54;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          ax = tx;
          ay = ty;
          facingLeft = tx < ax;
          avatarEl.style.left = ax + 'px';
          avatarEl.style.top = ay + 'px';
        } else {
          startWalkLoop();
        }
        playTone(440, 0.03, 'sine', 0.03);
      }
    });

    const keys = {};
    window.addEventListener('keydown', (e) => {
      if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
      const k = e.key.toLowerCase();
      keys[k] = true;
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's'].includes(k)) {
        startWalkLoop();
      }
    });
    window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

    let walkFrame = null;
    function walkLoop() {
      walkFrame = null;
      if (document.hidden) return;
      let keepWalking = false;
      if (!document.body.classList.contains('sleeping')) {
        let kx = 0, ky = 0;
        if (keys['arrowleft'] || keys['a']) kx -= 2.4;
        if (keys['arrowright'] || keys['d']) kx += 2.4;
        if (keys['arrowup'] || keys['w']) ky -= 1.8;
        if (keys['arrowdown'] || keys['s']) ky += 1.8;

        if (kx !== 0 || ky !== 0) {
          const nx = ax + kx, ny = ay + ky;
          if (inDiamond(nx + 24, ny + 54)) {
            ax = tx = nx;
            ay = ty = ny;
          }
          if (kx < 0) facingLeft = true;
          if (kx > 0) facingLeft = false;
          avatarEl.classList.add('walking');
          keepWalking = true;
        } else {
          const dx = tx - ax, dy = ty - ay;
          const dist = Math.hypot(dx, dy);
          if (dist > 2) {
            ax += (dx / dist) * 2.3;
            ay += (dy / dist) * 2.3;
            if (dx < -1) facingLeft = true;
            if (dx > 1) facingLeft = false;
            avatarEl.classList.add('walking');
            keepWalking = true;
          } else {
            avatarEl.classList.remove('walking');
          }
        }
        avatarEl.style.left = ax + 'px';
        avatarEl.style.top = ay + 'px';
        avatarEl.style.transform = facingLeft ? 'scaleX(-1)' : 'scaleX(1)';
      }
      if (keepWalking) {
        walkFrame = requestAnimationFrame(walkLoop);
      }
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (walkFrame !== null) cancelAnimationFrame(walkFrame);
        walkFrame = null;
      } else if (Math.hypot(tx - ax, ty - ay) > 2) {
        startWalkLoop();
      }
    });

    // =========================================================================
    // 7. INTERACTIVE PIXEL GRASS
    // =========================================================================
    (() => {
      const patch = document.getElementById('grass-patch');
      if (!patch) return;
      const blades = [];
      for (let i = 0; i < 42; i++) {
        let x, y;
        do {
          x = Math.random() * 88;
          y = Math.random() * 38;
        } while (Math.abs(x - 44) / 44 + Math.abs(y - 19) / 19 > 1);
        const b = document.createElement('div');
        b.className = 'blade';
        b.style.left = x + 'px';
        b.style.top = y + 'px';
        b.style.height = (8 + Math.random() * 5) + 'px';
        b.style.background = `rgb(${145 + Math.random()*35}, ${155 + Math.random()*65}, ${205 + Math.random()*25})`;
        b.dataset.base = (Math.random() * 14 - 7).toFixed(1);
        b.style.transform = `rotate(${b.dataset.base}deg)`;
        patch.appendChild(b);
        blades.push(b);
      }

      const brushGrass = (clientX, clientY) => {
        const rect = patch.getBoundingClientRect();
        const mx = clientX - rect.left, my = clientY - rect.top;
        blades.forEach(b => {
          const bx = parseFloat(b.style.left), by = parseFloat(b.style.top);
          const d = Math.hypot(mx - bx, my - by);
          const base = parseFloat(b.dataset.base);
          b.style.transform = d < 18
            ? `rotate(${base + ((18 - d) / 18 * 55) * Math.sign(mx - bx)}deg)`
            : `rotate(${base}deg)`;
        });
      };
      patch.addEventListener('mousemove', (e) => brushGrass(e.clientX, e.clientY));
      patch.addEventListener('touchmove', (e) => {
        const t = e.touches[0];
        if (t) brushGrass(t.clientX, t.clientY);
      }, { passive: true });
    })();

    // =========================================================================
    // 8. ANIMATED ANIME CAT (KURO-NEKO) + RPG-STYLE INBOX POPUP
    // =========================================================================
    const inboxMessages = [
      {
        subject: "[01] HELLO FROM UMANG",
        text: "Hey! Welcome to Quest Room (umangOS). I'm Kuro, your guide around the room. Umang Arvindbhai Raval moved from Gujarat to Paderborn, Germany to study for his M.Sc. in Computer Science."
      },
      {
        subject: "[02] WHAT HE BUILDS",
        text: "He builds full-stack web apps, backend systems, and AI automations using n8n, Gemini, TypeScript, Node.js, FastAPI, Next.js, Three.js, and PostgreSQL. His newest project is IronFlow, an AI-assisted 3D gym planner with live set logging and allergy-safe macros."
      },
      {
        subject: "[03] EXPLORE THE REALMS",
        text: "Click room objects to inspect builds, swap outfits, read his CV, or check out Realm I (Armory 3D) and Realm III (Lore Codex) from Fast Travel or the bottom dock."
      },
      {
        subject: "[04] SECRET NIGHT MODE",
        text: "Fun fact: after midnight in Paderborn (CET/CEST), Umang automatically heads to bed with a wake-up countdown. Flip the glowing wall switch whenever you want to wake him up."
      }
    ];

    let inboxIdx = 0;
    let typeTimer = null;
    let isTyping = false;
    let emoteTimer = null;

    function catReact(symbol = '!', duration = 1100) {
      const btn = document.getElementById('neko-btn');
      const emote = document.getElementById('cat-emote');
      if (!btn || !emote) return;
      emote.textContent = symbol;
      emote.classList.add('alert');
      btn.classList.remove('hop');
      void btn.offsetWidth;
      btn.classList.add('hop');
      clearTimeout(emoteTimer);
      emoteTimer = setTimeout(() => {
        emote.classList.remove('alert');
        emote.textContent = document.body.classList.contains('sleeping')
          ? 'zZ'
          : document.body.classList.contains('night-mode') ? '☾' : '?';
      }, duration);
    }

    function renderInboxMessage(idx) {
      inboxIdx = (idx + inboxMessages.length) % inboxMessages.length;
      const msg = inboxMessages[inboxIdx];
      const subjectEl = document.getElementById('rpg-subject');
      const textEl = document.getElementById('rpg-text');
      const counterEl = document.getElementById('rpg-counter');

      if (subjectEl) subjectEl.textContent = msg.subject;
      if (counterEl) counterEl.textContent = `MSG ${inboxIdx + 1} / ${inboxMessages.length}`;

      document.querySelectorAll('#rpg-tabs .rpg-tab').forEach((tab, i) => {
        tab.classList.toggle('active', i === inboxIdx);
      });

      clearInterval(typeTimer);
      if (!textEl) return;
      textEl.textContent = '';
      isTyping = true;
      let i = 0;
      typeTimer = setInterval(() => {
        textEl.textContent += msg.text.charAt(i);
        if (i % 4 === 0) playTone(520 + (i % 3) * 45, 0.02, 'square', 0.015);
        i++;
        if (i >= msg.text.length) {
          clearInterval(typeTimer);
          isTyping = false;
        }
      }, 18);
    }

    function selectInboxMsg(idx) {
      playTone(620, 0.04);
      renderInboxMessage(idx);
      catReact('★', 900);
    }

    function finishOrNextInbox() {
      if (isTyping) {
        clearInterval(typeTimer);
        isTyping = false;
        const textEl = document.getElementById('rpg-text');
        if (textEl) textEl.textContent = inboxMessages[inboxIdx].text;
        playTone(660, 0.03);
      } else {
        nextInboxMsg();
      }
    }

    let lastCatTrigger = null;
    function openCatIntro() {
      closeIsoPops();
      const box = document.getElementById('rpg-inbox');
      if (!box) return;
      lastCatTrigger = document.activeElement;
      box.classList.add('show');
      playTone(659.25, 0.06);
      catReact('♥', 1500);
      renderInboxMessage(0);
      setTimeout(() => box.querySelector('.rpg-tab.active')?.focus(), 60);
    }

    function nextInboxMsg() {
      playTone(587.33, 0.05);
      renderInboxMessage(inboxIdx + 1);
      catReact('★', 900);
    }

    function prevInboxMsg() {
      playTone(493.88, 0.05);
      renderInboxMessage(inboxIdx - 1);
      catReact('!', 900);
    }

    function closeCatIntro() {
      clearInterval(typeTimer);
      isTyping = false;
      const box = document.getElementById('rpg-inbox');
      if (!box?.classList.contains('show')) return;
      box.classList.remove('show');
      if (lastCatTrigger && typeof lastCatTrigger.focus === 'function') {
        lastCatTrigger.focus();
      }
      lastCatTrigger = null;
    }

    window.addEventListener('mousemove', (e) => {
      const pl = document.getElementById('neko-pupil-l');
      const pr = document.getElementById('neko-pupil-r');
      if (!pl || !pr) return;
      const dx = (e.clientX / window.innerWidth - 0.15);
      const dy = (e.clientY / window.innerHeight - 0.85);
      const ox = dx < -0.05 ? -1 : dx > 0.2 ? 1 : 0;
      const oy = dy < -0.25 ? -1 : dy > 0.05 ? 1 : 0;
      pl.setAttribute('x', 10 + ox);
      pr.setAttribute('x', 21 + ox);
      pl.setAttribute('y', 15 + oy);
      pr.setAttribute('y', 15 + oy);
    });

    // =========================================================================
    // 9. AUTOMATIC CLOCK-BASED SLEEP NIGHT MODE, FILTERS, TERMINAL & GUESTBOOK
    // =========================================================================
    function toggleHud() {
      const on = document.body.classList.toggle('hud-active');
      document.getElementById('hud-toggle')?.setAttribute('aria-pressed', String(on));
      playTone(on ? 783.99 : 440, 0.05);
      catReact(on ? '★' : '?', 1000);
      showToast(on ? '✨ showing all room labels' : 'labels hidden');
    }

    const germanyDateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Berlin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23'
    });

    function getGermanyDateParts(date) {
      return Object.fromEntries(
        germanyDateTimeFormatter.formatToParts(date)
          .filter(part => part.type !== 'literal')
          .map(part => [part.type, Number(part.value)])
      );
    }

    function germanyWallTimeToDate(parts) {
      const target = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
      let timestamp = target;

      // Resolve the Berlin UTC offset from the requested wall-clock time, including DST.
      for (let attempt = 0; attempt < 2; attempt++) {
        const local = getGermanyDateParts(new Date(timestamp));
        timestamp += target - Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute, local.second);
      }

      return new Date(timestamp);
    }

    function getNextGermanyWake(now) {
      const parts = getGermanyDateParts(now);
      if (parts.hour >= 6) {
        const nextDay = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1));
        parts.year = nextDay.getUTCFullYear();
        parts.month = nextDay.getUTCMonth() + 1;
        parts.day = nextDay.getUTCDate();
      }

      return germanyWallTimeToDate({ ...parts, hour: 6, minute: 0, second: 0 });
    }

    let germanyWakeTarget = null;
    function updateSleepCountdown() {
      const el = document.getElementById('sleep-countdown');
      if (!el) return;
      const now = new Date();
      if (!germanyWakeTarget || now >= germanyWakeTarget) {
        germanyWakeTarget = getNextGermanyWake(now);
      }
      const diff = germanyWakeTarget - now;
      const fmt = n => String(Math.floor(n)).padStart(2, '0');
      el.textContent = `${fmt(diff / 3600000)}:${fmt((diff % 3600000) / 60000)}:${fmt((diff % 60000) / 1000)}`;
    }
    setInterval(updateSleepCountdown, 1000);
    updateSleepCountdown();

    let manualThemeOverride = null;
    let manualSleepOverride = null;

    function applyNightMode(isNight, silent = false, isSleeping = false) {
      const wasNight = document.body.classList.contains('night-mode');
      document.documentElement.classList.toggle('night-mode', isNight);
      document.body.classList.toggle('night-mode', isNight);
      document.body.classList.toggle('sleeping', isSleeping);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        const onStartScreen = !document.getElementById('start-screen')?.classList.contains('booted');
        themeMeta.setAttribute('content', onStartScreen ? '#0d0e11' : (isNight ? '#101115' : '#f5f2ec'));
      }
      const themeToggle = document.getElementById('theme-toggle');
      if (themeToggle) {
        themeToggle.setAttribute('aria-pressed', String(isNight));
        themeToggle.title = isNight ? 'Turn light mode on' : 'Turn dark mode on';
      }
      const floor = document.getElementById('svg-floor');
      if (floor) floor.setAttribute('fill', isNight ? '#1e2129' : '#fcfaf6');
      const floorLeft = document.getElementById('svg-floor-left');
      if (floorLeft) floorLeft.setAttribute('fill', isNight ? '#303440' : '#ddd5c7');
      const floorRight = document.getElementById('svg-floor-right');
      if (floorRight) floorRight.setAttribute('fill', isNight ? '#252833' : '#c5bcb0');
      const emote = document.getElementById('cat-emote');
      if (emote && !emote.classList.contains('alert')) {
        emote.textContent = isSleeping ? 'zZ' : isNight ? '☾' : '?';
      }
      if (!silent && wasNight !== isNight) {
        playTone(isNight ? 330 : 587.33, 0.07);
        catReact(isSleeping ? 'zZ' : isNight ? '☾' : '☀', 1400);
        showToast(isNight
          ? isSleeping ? '☾ dark mode: umang is asleep in bed' : '☾ dark mode on, room is awake'
          : '☀ lights on, room is awake');
      }
    }

    function syncClockNightMode() {
      const hour = getGermanyDateParts(new Date()).hour;
      const isAfterMidnight = hour >= 0 && hour < 6;
      if (!isAfterMidnight) manualSleepOverride = null;
      const isDark = manualThemeOverride ?? isAfterMidnight;
      const isSleeping = isAfterMidnight && manualSleepOverride !== false;
      applyNightMode(isDark, true, isSleeping);
    }

    function toggleNightMode() {
      const next = !document.body.classList.contains('night-mode');
      const hour = getGermanyDateParts(new Date()).hour;
      manualThemeOverride = next;
      if (hour >= 0 && hour < 6) manualSleepOverride = false;
      applyNightMode(next, false, false);
    }

    function wakeUpFromToggle(e) {
      if (e) e.stopPropagation();
      manualThemeOverride = false;
      manualSleepOverride = false;
      applyNightMode(false, false, false);
      ax = tx = 196;
      ay = ty = 224;
      playTone(523.25, 0.06);
      setTimeout(() => playTone(659.25, 0.06), 70);
      setTimeout(() => playTone(783.99, 0.1), 140);
      showToast('☀️ good morning! umang is awake');
    }

    setInterval(syncClockNightMode, 30000);

    function filterProjects(cat, btn) {
      document.querySelectorAll('#win-projects .pill-btn').forEach(b => b.classList.remove('active'));
      if (btn) btn.classList.add('active');
      let shown = 0;
      document.querySelectorAll('.proj-item').forEach(card => {
        const cats = card.dataset.cat || '';
        const visible = cat === 'all' || cats.includes(cat);
        card.style.display = visible ? 'block' : 'none';
        if (visible) shown++;
      });
      const emptyEl = document.getElementById('proj-empty');
      if (emptyEl) emptyEl.hidden = shown > 0;
      playTone(540, 0.04);
    }

    function copyText(text) {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(() => {
          showToast(`copied: ${text}`);
        }).catch(() => fallbackCopyText(text));
        return;
      }
      fallbackCopyText(text);
    }

    function fallbackCopyText(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(`copied: ${text}`);
      } catch (e) {
        showToast('Could not copy automatically');
      }
      document.body.removeChild(ta);
    }

    function appendTerm(text, cls = '') {
      const out = document.getElementById('term-out');
      const div = document.createElement('div');
      div.className = 'term-line ' + cls;
      div.textContent = text;
      out.appendChild(div);
      out.scrollTop = out.scrollHeight;
    }

    function runTermCmd(e) {
      e.preventDefault();
      const input = document.getElementById('term-input');
      const raw = input.value.trim();
      if (!raw) return;
      input.value = '';
      appendTerm(`umang@paderborn:~$ ${raw}`, 'term-cmd');
      const cmd = raw.toLowerCase();

      if (cmd === 'help') {
        appendTerm('commands: whoami | cv | projects | skills | experience | education | contact | night | armory | codex | clear');
      } else if (cmd === 'cv' || cmd === 'resume') {
        appendTerm('opening /Umang-Raval-CV.pdf — M.Sc. CS @ Uni Paderborn | Backend, Full-Stack & AI | EN C1 / DE B1', 'term-acc');
        window.open('/Umang-Raval-CV.pdf', '_blank', 'noopener');
      } else if (cmd === 'armory' || cmd === 'v3') {
        appendTerm('warping to Realm I: Armory 3D (/v3/)...', 'term-acc');
        window.location.href = '/v3/';
      } else if (cmd === 'codex' || cmd === 'v5') {
        appendTerm('warping to Realm III: Lore Codex (/v5/)...', 'term-acc');
        window.location.href = '/v5/';
      } else if (cmd === 'whoami') {
        appendTerm('Umang Arvindbhai Raval | Software Engineer & AI Developer | M.Sc. Computer Science, University of Paderborn.');
      } else if (cmd === 'projects') {
        appendTerm('1. IronFlow (Next.js 16/Three.js/Supabase/Gemini)\n2. DentalFlow (n8n/Gemini/Notion/Next.js 15)\n3. SPURFRAME (Next.js/WebCrypto/523+ Tools)\n4. Arbeitslos (Next.js/Supabase RLS)\n5. InvoiceGuard AI (Azure DI/FastAPI/React)\n6. NeuraNews (TypeScript/React/Node.js)\n7. ResuScan (LLM JSON Pipeline)\n8. VirtuConnect (WebRTC/Socket.io)\n9. Estate Hub (MERN/JWT)');
      } else if (cmd === 'skills') {
        appendTerm('Langs: TS, JS, Python, Java, C/C++, SQL | Stack: Node.js, FastAPI, React, Next.js, PostgreSQL, MongoDB, Docker, Linux, Web Security, Azure OpenAI.');
      } else if (cmd === 'experience') {
        appendTerm('Web Developer Intern at Myriad Solutionz (01/2025 - 06/2025): Built REST APIs, RBAC & PostgreSQL schemas across 2 production systems (-60% manual processing time).');
      } else if (cmd === 'education') {
        appendTerm('M.Sc. Informatik, University of Paderborn (04/2026 - Present)\nB.Tech. Computer Engineering, Ganpat University (2021 - 2025, GPA 1.4)');
      } else if (cmd === 'contact') {
        appendTerm('Email: umangaraval@gmail.com | GitHub: github.com/DepresseDeeZ | LinkedIn: linkedin.com/in/umangraval365');
      } else if (cmd === 'night') {
        toggleNightMode();
        appendTerm('toggled sleep/night mode!', 'term-acc');
      } else if (cmd === 'clear') {
        document.getElementById('term-out').innerHTML = '';
      } else {
        appendTerm(`command not found: ${raw} (type 'help')`, 'term-err');
      }
    }

    const defaultNotes = [
      { name: 'Kuro-Neko', msg: 'welcome to Quest Room! click the folded hoodie for the sprue outfit rack.' }
    ];
    function renderGuestbook() {
      const list = document.getElementById('gb-list');
      if (!list) return;
      let notes = defaultNotes;
      try {
        const saved = JSON.parse(localStorage.getItem('umang_gb') || 'null');
        if (Array.isArray(saved)) notes = saved;
      } catch (e) {}
      if (!notes.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-note';
        empty.textContent = 'No guestbook notes yet. Leave the first message above.';
        list.replaceChildren(empty);
        return;
      }
      list.replaceChildren(...notes.map(note => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.cssText = 'padding:8px 10px; margin-bottom:8px;';
        const name = document.createElement('strong');
        name.textContent = String(note?.name ?? '');
        card.append(name, document.createTextNode(`: ${String(note?.msg ?? '')}`));
        return card;
      }));
    }

    function addGuestNote(e) {
      e.preventDefault();
      const nameEl = document.getElementById('gb-name');
      const msgEl = document.getElementById('gb-msg');
      const name = nameEl.value.trim();
      const msg = msgEl.value.trim();
      if (!name || !msg) return;
      let notes = [...defaultNotes];
      try {
        const saved = JSON.parse(localStorage.getItem('umang_gb') || 'null');
        if (Array.isArray(saved) && saved.length) notes = saved;
      } catch (err) {}
      notes.unshift({ name, msg });
      try { localStorage.setItem('umang_gb', JSON.stringify(notes.slice(0, 20))); } catch (err) {}
      nameEl.value = '';
      msgEl.value = '';
      renderGuestbook();
      playTone(740, 0.06);
      catReact('♥', 1200);
      showToast('note added to guestbook');
    }

    // =========================================================================
    // 10. HOMEPAGE-ONLY INTERACTIVE MOUSE PARTICLE FIELD
    // =========================================================================
    const startParticlesController = (() => {
      const canvas = document.getElementById('start-particles');
      const screen = document.getElementById('start-screen');
      if (!canvas || !screen) return { start() {}, stop() {} };
      const ctx = canvas.getContext('2d');
      if (!ctx) return { start() {}, stop() {} };

      let width = 0;
      let height = 0;
      let dpr = 1;
      let rafId = null;
      let particles = [];
      const mouse = { x: -9999, y: -9999, active: false };
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function initParticles() {
        const count = Math.min(62, Math.max(28, Math.round((width * height) / 22000)));
        particles = Array.from({ length: count }, () => {
          const isGold = Math.random() < 0.34;
          return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.32,
            vy: (Math.random() - 0.5) * 0.32,
            r: 1 + Math.random() * 1.8,
            gold: isGold,
            alpha: 0.25 + Math.random() * 0.45
          };
        });
      }

      function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = screen.clientWidth || window.innerWidth;
        height = screen.clientHeight || window.innerHeight;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        initParticles();
      }

      function drawFrame() {
        ctx.clearRect(0, 0, width, height);

        if (mouse.active) {
          const glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 200);
          glow.addColorStop(0, 'rgba(229, 169, 60, 0.14)');
          glow.addColorStop(0.55, 'rgba(245, 243, 239, 0.04)');
          glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, width, height);
        }

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (!reducedMotion) {
            if (mouse.active) {
              const dx = p.x - mouse.x;
              const dy = p.y - mouse.y;
              const dist = Math.hypot(dx, dy);
              if (dist > 4 && dist < 135) {
                const force = (135 - dist) / 135;
                p.vx += (dx / dist) * force * 0.09;
                p.vy += (dy / dist) * force * 0.09;
              }
            }
            p.vx *= 0.985;
            p.vy *= 0.985;
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.gold
            ? `rgba(229, 169, 60, ${p.alpha})`
            : `rgba(245, 243, 239, ${p.alpha * 0.72})`;
          ctx.fill();

          if (mouse.active) {
            const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
            if (md < 140) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(mouse.x, mouse.y);
              ctx.strokeStyle = `rgba(229, 169, 60, ${(1 - md / 140) * 0.24})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }

      function loop() {
        rafId = null;
        if (document.hidden || screen.classList.contains('booted')) return;
        drawFrame();
        if (!reducedMotion) {
          rafId = requestAnimationFrame(loop);
        }
      }

      function start() {
        if (screen.classList.contains('booted')) return;
        if (!width || !height) resize();
        drawFrame();
        if (!reducedMotion && rafId === null && !document.hidden) {
          rafId = requestAnimationFrame(loop);
        }
      }

      function stop() {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }

      screen.addEventListener('mousemove', (e) => {
        const rect = screen.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
        if (reducedMotion) drawFrame();
      });

      screen.addEventListener('mouseleave', () => {
        mouse.active = false;
      });

      window.addEventListener('resize', () => {
        if (!screen.classList.contains('booted')) {
          resize();
          if (reducedMotion) drawFrame();
        }
      });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else if (!screen.classList.contains('booted')) start();
      });

      resize();
      return { start, stop };
    })();

    (() => {
      syncClockNightMode();
      renderGuestbook();
      syncRouteFromPath();
      syncLayerInert();
      if (!document.getElementById('start-screen')?.classList.contains('booted')) {
        startParticlesController.start();
      }
      try {
        const savedKey = localStorage.getItem('umang_outfit_key');
        if (savedKey && Object.hasOwn(outfitConfigs, savedKey)) {
          equipOutfit(savedKey, true);
        }
      } catch (e) {}

    })();
