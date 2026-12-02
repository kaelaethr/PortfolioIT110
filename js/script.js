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
  renderContact(info.email, data.socialLinks);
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

function renderContact(email, socialLinks) {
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
    <p class="lead">Tell me what you're working on, what you're trying to solve, or what you'd like to bring to life.</p>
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
  vimeo: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 6.4c-.1 2.3-1.7 5.5-4.9 9.6-3.3 4.2-6 6.4-8.3 6.4-1.4 0-2.6-1.3-3.6-3.9L5.3 11.4c-.7-2.6-1.5-3.9-2.3-3.9-.2 0-.8.4-1.9 1.1L0 7.2l3.5-3.1C5.1 2.8 6.3 2 7.1 2c1.9-.2 3 1.1 3.4 3.8.5 3 .8 4.8 1 5.5.5 2.5 1.1 3.7 1.8 3.7.5 0 1.3-.8 2.3-2.4s1.5-2.8 1.6-3.6c.1-1.4-.4-2.1-1.6-2.1-.6 0-1.2.1-1.8.4 1.2-3.9 3.4-5.8 6.8-5.6 2.5 0 3.6 1.7 3.5 4.8"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 1 0-1.4l4-4a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0ZM7 19a4 4 0 0 1-2.8-6.8l2.5-2.5a1 1 0 0 1 1.4 1.4l-2.5 2.5A2 2 0 0 0 8.4 16.4l2.5-2.5a1 1 0 0 1 1.4 1.4l-2.5 2.5A4 4 0 0 1 7 19Zm8.9-4.3a1 1 0 0 1-.7-1.7l2.5-2.5a2 2 0 0 0-2.8-2.8l-2.5 2.5a1 1 0 1 1-1.4-1.4l2.5-2.5a4 4 0 0 1 5.6 5.6l-2.5 2.5a1 1 0 0 1-.7.3Z"/></svg>'
};

/* ==========================================================
   Start
   ========================================================== */
loadPortfolio();
