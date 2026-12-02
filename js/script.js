'use strict';

/* ==========================================================
   Loading the portfolio data
   Every piece of portfolio content comes from this JSON file.
   The path is relative so it also works under a GitHub Pages subpath.
   ========================================================== */
const DATA_URL = 'data/portfolio.json';

const statusEl = document.getElementById('status');
const mainEl = document.getElementById('main');

// The projects are kept here so the filter and the viewer can use them later.
let projects = [];

async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL);

    // fetch() only rejects on network failure, so a 404 or 500 has to be checked by hand.
    if (!response.ok) {
      throw new Error(`The server answered ${response.status} ${response.statusText}.`);
    }

    const data = await response.json();
    renderPortfolio(data);

    statusEl.innerHTML = '';
    mainEl.setAttribute('aria-busy', 'false');
    setupFeatures();
  } catch (error) {
    showError(error);
  }
}

function showLoading() {
  statusEl.innerHTML = `
    <div class="spinner" aria-hidden="true"></div>
    <p class="status-title">Loading portfolio…</p>
  `;
}

function showError(error) {
  // Opening index.html straight from the disk blocks fetch(), so explain that case.
  const openedFromDisk = location.protocol === 'file:';
  const hint = openedFromDisk
    ? 'This page was opened as a file. Run it through a local server, such as VS Code Live Server, so it can load its data.'
    : 'Check your connection and try again.';

  statusEl.innerHTML = `
    <p class="status-title">The portfolio couldn't load.</p>
    <p class="status-message">${hint}</p>
    <p class="status-detail">${escapeHTML(error.message)}</p>
    <button class="button button-primary" type="button" id="retry">Try again</button>
  `;
  document.getElementById('retry').addEventListener('click', loadPortfolio);
  mainEl.setAttribute('aria-busy', 'false');
}

/* ==========================================================
   Rendering
   Each function turns one part of the JSON into HTML.
   Repeating items are built with map(), so adding an item to the
   JSON adds it to the page without touching this code.
   ========================================================== */
function renderPortfolio(data) {
  const info = data.personalInfo;

  document.title = `${info.fullName} | ${info.title}`;
  document.querySelector('meta[name="description"]').setAttribute('content', data.site.description);

  renderNav(data.sections, info.nickname);
  renderHero(info);
  renderSectionHeaders(data.sections);
  renderAbout(data.about);
  renderSkills(data.skills);
  renderProjects(data.projects);
  renderEducation(data.education);
  renderContact(info.email, data.contact, data.socialLinks);
  renderFooter(data.footer, data.site);

  // The sections start hidden so nothing half-empty shows while loading.
  document.querySelectorAll('main > section[hidden], #footer').forEach((element) => {
    element.hidden = false;
  });
}

function renderNav(sections, nickname) {
  document.getElementById('nav-logo').textContent = nickname;

  // Only link to sections that exist on the page.
  const links = sections
    .filter((section) => document.getElementById(section.id))
    .map((section) => `<li><a href="#${section.id}">${escapeHTML(section.label)}</a></li>`);

  document.getElementById('nav-links').innerHTML = links.join('');
}

function renderHero(info) {
  document.getElementById('hero-text').innerHTML = `
    <p class="eyebrow">${escapeHTML(info.nickname)} / ${escapeHTML(info.title)}</p>
    <h1 class="hero-name" id="hero-name">${escapeHTML(info.fullName)}</h1>
    <p class="hero-tagline">${escapeHTML(info.tagline)}</p>
    <p class="hero-summary">${escapeHTML(info.summary)}</p>
    <div class="hero-actions">
      <a class="button button-primary" href="${escapeHTML(info.primaryAction.href)}">${escapeHTML(info.primaryAction.label)}</a>
      <a class="button button-ghost" href="${escapeHTML(info.secondaryAction.href)}">${escapeHTML(info.secondaryAction.label)}</a>
    </div>
  `;

  document.getElementById('hero-portrait').innerHTML = `
    <img src="${escapeHTML(info.profileImage)}" alt="${escapeHTML(info.profileImageAlt)}" width="600" height="600">
  `;
}

function renderSectionHeaders(sections) {
  sections.forEach((section, index) => {
    const header = document.querySelector(`#${section.id} [data-section-header]`);
    if (!header) return;

    const number = String(index + 1).padStart(2, '0');
    header.innerHTML = `
      <p class="eyebrow">${number} / ${escapeHTML(section.label)}</p>
      <h2 class="section-title" id="${section.id}-title">${escapeHTML(section.title)}</h2>
    `;
  });
}

function renderAbout(about) {
  document.getElementById('about-content').innerHTML = `
    <p class="lead">${escapeHTML(about.introduction)}</p>
    <p class="muted">${escapeHTML(about.background)}</p>
    <div class="about-lists">
      <div>
        <h3 class="list-title">Interests</h3>
        <ul class="plain-list">${listItems(about.interests)}</ul>
      </div>
      <div>
        <h3 class="list-title">Goals</h3>
        <ul class="plain-list">${listItems(about.goals)}</ul>
      </div>
    </div>
  `;
}

function renderSkills(skills) {
  document.getElementById('skills-list').innerHTML = skills
    .map((group) => `
      <article class="skill-card">
        <h3>${escapeHTML(group.category)}</h3>
        <ul class="tags">${listItems(group.items)}</ul>
      </article>
    `)
    .join('');
}

function renderProjects(projectList) {
  projects = projectList;

  // The filter buttons come from the categories used in the JSON.
  const categories = ['All', ...new Set(projects.map((project) => project.category))];
  document.getElementById('project-filters').innerHTML = categories
    .map((category, index) => `
      <button class="filter-button" type="button" data-filter="${escapeHTML(category)}" aria-pressed="${index === 0}">
        ${escapeHTML(category)}
      </button>
    `)
    .join('');

  document.getElementById('projects-list').innerHTML = projects
    .map((project, index) => `
      <article class="project-card" data-category="${escapeHTML(project.category)}">
        <button class="project-image-button" type="button" data-open="${index}" aria-label="View details for ${escapeHTML(project.title)}">
          <img src="${escapeHTML(project.image)}" alt="${escapeHTML(project.imageAlt || project.title)}" loading="lazy">
        </button>
        <div class="project-body">
          <p class="project-meta">
            <span>${escapeHTML(project.category)}${project.role ? ` · ${escapeHTML(project.role)}` : ''}</span>
            ${project.status ? `<span class="project-status">${escapeHTML(project.status)}</span>` : ''}
          </p>
          <h3>${escapeHTML(project.title)}</h3>
          <p class="project-description">${escapeHTML(project.description)}</p>
          <ul class="tags">${listItems(project.technologies)}</ul>
          <div class="project-actions">
            <a class="text-link" href="${escapeHTML(project.link)}" target="_blank" rel="noopener">${escapeHTML(project.linkLabel || 'View project')} &nearr;</a>
            <button class="details-button" type="button" data-open="${index}">Details</button>
          </div>
        </div>
      </article>
    `)
    .join('');
}

function renderEducation(education) {
  document.getElementById('education-list').innerHTML = education
    .map((record) => `
      <li class="timeline-item">
        <span class="timeline-dot" aria-hidden="true"></span>
        <h3>${escapeHTML(record.institution)}</h3>
        <p class="timeline-program">${escapeHTML(record.program)}</p>
        <p class="timeline-years">${escapeHTML(record.years)}</p>
        <p class="muted">${escapeHTML(record.description)}</p>
      </li>
    `)
    .join('');
}

function renderContact(email, contact, socialLinks) {
  const emailRow = email
    ? `
      <div class="email-row">
        <a class="email-link" href="mailto:${escapeHTML(email)}">${escapeHTML(email)}</a>
        <button class="button button-ghost" type="button" id="copy-email" data-email="${escapeHTML(email)}">Copy email</button>
      </div>
    `
    : '';

  const links = socialLinks
    .map((link) => `
      <li>
        <a href="${escapeHTML(link.url)}" target="_blank" rel="noopener">
          ${ICONS[link.icon] || ICONS.link}
          <span>${escapeHTML(link.platform)}</span>
        </a>
      </li>
    `)
    .join('');

  document.getElementById('contact-content').innerHTML = `
    <p class="lead">${escapeHTML(contact.message)}</p>
    ${emailRow}
    <ul class="social-list">${links}</ul>
  `;
}

function renderFooter(footer, site) {
  const year = new Date().getFullYear();
  document.getElementById('footer').innerHTML = `
    <div class="container">
      <div class="footer-inner">
        <p>&copy; ${year} ${escapeHTML(footer.copyrightName)}. ${escapeHTML(site.name)}.</p>
        <p>${escapeHTML(footer.note)}</p>
      </div>
      <p class="footer-wordmark" aria-hidden="true">${escapeHTML(site.name)}</p>
    </div>
  `;
}

/* ==========================================================
   Helpers
   ========================================================== */

// Turns an array of strings into <li> items.
function listItems(items) {
  return items.map((item) => `<li>${escapeHTML(item)}</li>`).join('');
}

// JSON text goes into innerHTML, so characters like < and & are escaped
// first. That way the data is always shown as text, never run as HTML.
function escapeHTML(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

// Small inline icons for the social links, keyed by the "icon" value in the JSON.
const ICONS = {
  github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>',
  linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2ZM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2ZM7.1 20.5H3.6V9h3.5v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z"/></svg>',
  vimeo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 6.4c-.1 2.3-1.7 5.5-4.9 9.6-3.3 4.2-6 6.4-8.3 6.4-1.4 0-2.6-1.3-3.6-3.9L5.3 11.4c-.7-2.6-1.5-3.9-2.3-3.9-.2 0-.8.4-1.9 1.1L0 7.2l3.5-3.1C5.1 2.8 6.3 2 7.1 2c1.9-.2 3 1.1 3.4 3.8.5 3 .8 4.8 1 5.5.5 2.5 1.1 3.7 1.8 3.7.5 0 1.3-.8 2.3-2.4s1.5-2.8 1.6-3.6c.1-1.4-.4-2.1-1.6-2.1-.6 0-1.2.1-1.8.4 1.2-3.9 3.4-5.8 6.8-5.6 2.5 0 3.6 1.7 3.5 4.8"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l4-4a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0ZM7 19a4 4 0 0 1-2.8-6.8l2.5-2.5a1 1 0 0 1 1.4 1.4l-2.5 2.5A2 2 0 0 0 8.4 16.4l2.5-2.5a1 1 0 0 1 1.4 1.4l-2.5 2.5A4 4 0 0 1 7 19Zm8.9-4.3a1 1 0 0 1-.7-1.7l2.5-2.5a2 2 0 0 0-2.8-2.8l-2.5 2.5a1 1 0 1 1-1.4-1.4l2.5-2.5a4 4 0 0 1 5.6 5.6l-2.5 2.5a1 1 0 0 1-.7.3Z"/></svg>'
};

/* ==========================================================
   Interactive features
   These run once, after the content has been rendered.
   ========================================================== */
let featuresReady = false;

function setupFeatures() {
  if (featuresReady) return;
  featuresReady = true;

  setupMobileMenu();
  setupActiveNav();
  setupProjectFilter();
  setupProjectViewer();
  setupScrollFeatures();
  setupCopyEmail();
  setupMusic();
  setupReveal();
}

// Feature 1: the menu button on small screens opens and closes the navigation.
function setupMobileMenu() {
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    links.classList.toggle('is-open', open);
  }

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // Close it after choosing a link, pressing Escape, or clicking elsewhere.
  links.addEventListener('click', (event) => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setOpen(false);
  });

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav')) setOpen(false);
  });
}

// Feature 2: the navigation highlights the section currently on screen.
function setupActiveNav() {
  const links = document.querySelectorAll('#nav-links a');

  // A section counts as active when it crosses the middle of the screen.
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((link) => {
        const isActive = link.getAttribute('href') === `#${entry.target.id}`;
        link.classList.toggle('is-active', isActive);
        if (isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-50% 0px -50% 0px' });

  document.querySelectorAll('main > section').forEach((section) => observer.observe(section));
}

// Feature 3: the category buttons show only the matching projects.
function setupProjectFilter() {
  const filters = document.getElementById('project-filters');
  const count = document.getElementById('project-count');

  filters.addEventListener('click', (event) => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;

    const category = button.dataset.filter;
    filters.querySelectorAll('[data-filter]').forEach((other) => {
      other.setAttribute('aria-pressed', String(other === button));
    });

    let shown = 0;
    document.querySelectorAll('.project-card').forEach((card) => {
      const matches = category === 'All' || card.dataset.category === category;
      card.hidden = !matches;
      if (matches) shown += 1;
    });

    // Screen readers hear how many projects are now listed.
    count.textContent = `Showing ${shown} ${shown === 1 ? 'project' : 'projects'}.`;
  });
}

// Feature 4: a project viewer that opens full details in a dialog, with
// Previous and Next buttons and the arrow keys moving between projects.
function setupProjectViewer() {
  const dialog = document.getElementById('viewer');
  let order = [];
  let position = 0;

  function show() {
    const project = projects[order[position]];
    const image = document.getElementById('viewer-image');
    image.src = project.image;
    image.alt = project.imageAlt || project.title;

    document.getElementById('viewer-meta').textContent =
      [project.category, project.role, project.status].filter(Boolean).join(' · ');
    document.getElementById('viewer-title').textContent = project.title;
    document.getElementById('viewer-description').textContent = project.description;
    document.getElementById('viewer-tags').innerHTML = listItems(project.technologies);

    const link = document.getElementById('viewer-link');
    link.href = project.link;
    link.textContent = `${project.linkLabel || 'View project'} ↗`;

    document.getElementById('viewer-counter').textContent = `${position + 1} / ${order.length}`;
  }

  function step(direction) {
    position = (position + direction + order.length) % order.length;
    show();
  }

  document.getElementById('projects-list').addEventListener('click', (event) => {
    const opener = event.target.closest('[data-open]');
    if (!opener) return;

    // Move only between the projects the current filter shows.
    order = [...document.querySelectorAll('.project-card:not([hidden]) .details-button')]
      .map((button) => Number(button.dataset.open));
    position = order.indexOf(Number(opener.dataset.open));
    show();
    dialog.showModal();
  });

  document.getElementById('viewer-prev').addEventListener('click', () => step(-1));
  document.getElementById('viewer-next').addEventListener('click', () => step(1));
  document.getElementById('viewer-close').addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') step(-1);
    if (event.key === 'ArrowRight') step(1);
  });

  // Clicking the dark area outside the box closes it.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}

// Feature 5: a progress line at the top, and a back-to-top button
// that appears once the visitor has scrolled down.
function setupScrollFeatures() {
  const progress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');
  let ticking = false;

  function update() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
    progress.style.transform = `scaleX(${amount})`;
    backToTop.classList.toggle('is-visible', window.scrollY > 600);
    ticking = false;
  }

  // requestAnimationFrame keeps this to one update per frame while scrolling.
  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0 });
    document.getElementById('nav-logo').focus({ preventScroll: true });
  });

  update();
}

// Feature 6: copy the email address with one click.
function setupCopyEmail() {
  const button = document.getElementById('copy-email');
  if (!button) return;

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      button.textContent = 'Copied!';
    } catch {
      button.textContent = 'Copy failed';
    }
    setTimeout(() => {
      button.textContent = 'Copy email';
    }, 2000);
  });
}

// Feature 7: background music that only starts when the visitor asks for it.
function setupMusic() {
  const music = document.getElementById('music');
  const button = document.getElementById('music-toggle');
  button.hidden = false;

  button.addEventListener('click', async () => {
    if (music.paused) {
      try {
        await music.play();
        button.setAttribute('aria-pressed', 'true');
        button.setAttribute('aria-label', 'Pause music');
      } catch {
        // The browser refused to play, so the button simply stays on play.
      }
    } else {
      music.pause();
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', 'Play music');
    }
  });
}

// Feature 8: content fades up as it scrolls into view.
function setupReveal() {
  const targets = document.querySelectorAll(
    '.section-header, .section-body, .skill-card, .project-card, .timeline-item'
  );

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
      // Remove the classes afterwards so hover effects keep their own speed.
      setTimeout(() => entry.target.classList.remove('reveal', 'is-visible'), 1000);
    });
  }, { rootMargin: '0px 0px -10% 0px' });

  targets.forEach((target) => {
    target.classList.add('reveal');
    observer.observe(target);
  });
}

/* ==========================================================
   Animated background
   A starfield and a black hole drawn with the Canvas 2D API, a
   plain JavaScript version of the Three.js scene on KaeloSpace.
   ========================================================== */
function startSpace() {
  const canvas = document.getElementById('space');
  const context = canvas.getContext('2d');
  if (!context) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0;
  let height = 0;
  let stars = [];
  let pointerX = 0;
  let pointerY = 0;
  let parallaxX = 0;
  let parallaxY = 0;

  function resize() {
    // Draw at the screen's pixel density, capped at 2x to save work.
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const count = Math.round((width * height) / 2600);
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.1 + 0.2,
      depth: Math.random() * 0.8 + 0.2,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function drawStars(time) {
    stars.forEach((star) => {
      const twinkle = 0.55 + Math.sin(time * 1.5 + star.phase) * 0.35;
      context.globalAlpha = twinkle * star.depth;
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.arc(star.x + parallaxX * star.depth, star.y + parallaxY * star.depth, star.size, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
  }

  function drawDisk(radius, startAngle, endAngle, time) {
    // A wide ring drawn as one thick arc, then streaks that slide around it.
    context.lineWidth = radius * 0.5;
    context.strokeStyle = 'rgba(111, 115, 210, 0.55)';
    context.setLineDash([]);
    context.beginPath();
    context.arc(0, 0, radius * 1.55, startAngle, endAngle);
    context.stroke();

    context.lineWidth = radius * 0.14;
    context.strokeStyle = 'rgba(154, 157, 224, 0.75)';
    context.setLineDash([radius * 0.5, radius * 0.8]);
    context.lineDashOffset = -time * radius * 0.5;
    context.beginPath();
    context.arc(0, 0, radius * 1.5, startAngle, endAngle);
    context.stroke();
    context.setLineDash([]);
  }

  // Where to draw the black hole: centered on the profile picture once the
  // content has loaded, so its ring orbits the photo and scrolls away with
  // the hero. Before that, it sits to the side of the loading message.
  function blackHolePosition() {
    const hero = document.getElementById('home');
    const portrait = document.querySelector('.hero-portrait img');
    if (portrait && !hero.hidden) {
      const box = portrait.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2, radius: box.width * 0.45 };
    }
    const wide = width / height > 1.1;
    return {
      x: (wide ? width * 0.76 : width * 0.5) + parallaxX,
      y: (wide ? height * 0.5 : height * 0.82) + parallaxY,
      radius: wide ? Math.min(width, height) * 0.12 : width * 0.16
    };
  }

  function drawBlackHole(time) {
    const { x, y, radius } = blackHolePosition();
    if (y < -radius * 4) return;

    // Soft purple glow behind everything.
    const glow = context.createRadialGradient(x, y, radius * 0.6, x, y, radius * 4.5);
    glow.addColorStop(0, 'rgba(154, 157, 224, 0.45)');
    glow.addColorStop(0.35, 'rgba(111, 115, 210, 0.18)');
    glow.addColorStop(1, 'rgba(111, 115, 210, 0)');
    context.fillStyle = glow;
    context.fillRect(x - radius * 5, y - radius * 5, radius * 10, radius * 10);

    context.save();
    context.translate(x, y);
    context.rotate(-0.12);
    context.scale(1, 0.24);
    // The far half of the disk goes behind the black hole...
    drawDisk(radius, Math.PI, Math.PI * 2, time);
    context.restore();

    // ...the event horizon covers it...
    context.fillStyle = '#000000';
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = 'rgba(154, 157, 224, 0.5)';
    context.lineWidth = 1.5;
    context.stroke();

    // ...and the near half passes in front of it.
    context.save();
    context.translate(x, y);
    context.rotate(-0.12);
    context.scale(1, 0.24);
    drawDisk(radius, 0, Math.PI, time);
    context.restore();
  }

  function frame(now) {
    const time = now / 1000;
    // Ease the parallax toward the pointer instead of jumping.
    parallaxX += (pointerX - parallaxX) * 0.05;
    parallaxY += (pointerY - parallaxY) * 0.05;

    context.clearRect(0, 0, width, height);
    drawStars(time);
    drawBlackHole(time);

    if (!reduceMotion) requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    resize();
    if (reduceMotion) frame(0);
  });

  window.addEventListener('pointermove', (event) => {
    pointerX = (event.clientX / width - 0.5) * -24;
    pointerY = (event.clientY / height - 0.5) * -24;
  });

  // With reduced motion, redraw only when scrolling moves the black hole.
  if (reduceMotion) {
    window.addEventListener('scroll', () => frame(0), { passive: true });
  }

  resize();
  requestAnimationFrame(frame);
}

/* ==========================================================
   Start
   The background starts right away; the content follows once
   the JSON has loaded.
   ========================================================== */
startSpace();
loadPortfolio();
