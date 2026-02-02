import { fetchJson, initials, byNewestFirst } from './data.js';

const membersGrid = document.getElementById('membersGrid');
const membersEmpty = document.getElementById('membersEmpty');
const projectsGrid = document.getElementById('projectsGrid');
const projectsEmpty = document.getElementById('projectsEmpty');
const memberFilter = document.getElementById('memberFilter');

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setupScrollReveal() {
  const nodes = document.querySelectorAll('.scroll-reveal');
  if (!nodes.length) return;

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    nodes.forEach(n => n.classList.add('is-visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  nodes.forEach(n => obs.observe(n));
}

function setupAnchorScrollOffset() {
  const links = document.querySelectorAll('a[href^="#"]');
  if (!links.length) return;

  const getOffset = () => {
    const nav = document.querySelector('.nav-glass');
    return nav ? nav.getBoundingClientRect().height + 10 : 0;
  };

  links.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;

      const id = href.slice(1);
      const target = document.getElementById(id);
      if (!target) return;

      e.preventDefault();
      const y = target.getBoundingClientRect().top + window.scrollY - getOffset();
      window.scrollTo({ top: y, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      history.pushState(null, '', href);
    });
  });
}

function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

function memberCard(member) {
  const slug = member.slug;
  const name = member.name;
  const role = member.role || '';
  const tagline = member.tagline || '';
  const photo = member.photo || '';

  return el(`
    <div class="col-12 col-md-6 col-lg-4 scroll-reveal">
      <a class="text-decoration-none" href="members/${encodeURIComponent(slug)}/">
        <div class="card card-hover h-100">
          <div class="card-body d-flex gap-3">
            <div class="avatar" aria-hidden="true">${photo ? `<img class="avatar-img" src="${escapeAttr(photo)}" alt="Foto de ${escapeAttr(name)}" loading="lazy" decoding="async" />` : initials(name)}</div>
            <div class="flex-grow-1">
              <div class="d-flex align-items-center justify-content-between gap-2">
                <h3 class="h6 mb-0 text-dark">${escapeHtml(name)}</h3>
                ${role ? `<span class="badge text-bg-light border">${escapeHtml(role)}</span>` : ''}
              </div>
              ${tagline ? `<div class="text-secondary small mt-1">${escapeHtml(tagline)}</div>` : `<div class="text-secondary small mt-1">Ver perfil</div>`}
            </div>
          </div>
        </div>
      </a>
    </div>
  `);
}

function projectCard(project, membersBySlug) {
  const title = project.title;
  const desc = project.description || '';
  const url = project.url || '';
  const repo = project.repo || '';
  const owner = membersBySlug.get(project.owner);

  const ownerLabel = owner ? owner.name : project.owner;
  const tags = Array.isArray(project.tags) ? project.tags : [];

  return el(`
    <div class="col-12 col-md-6 col-lg-4 scroll-reveal">
      <div class="card card-hover h-100">
        <div class="card-body">
          <div class="d-flex align-items-start justify-content-between gap-2">
            <h3 class="h6 mb-1">${escapeHtml(title)}</h3>
            <span class="badge text-bg-light border">${escapeHtml(ownerLabel)}</span>
          </div>
          ${desc ? `<p class="text-secondary small mb-2">${escapeHtml(desc)}</p>` : ''}
          ${tags.length ? `<div class="d-flex flex-wrap gap-1 mb-3">${tags.map(t => `<span class="badge text-bg-secondary">${escapeHtml(t)}</span>`).join('')}</div>` : '<div class="mb-3"></div>'}
          <div class="d-flex gap-2 flex-wrap">
            ${url ? `<a class="btn btn-sm btn-primary" target="_blank" rel="noreferrer" href="${escapeAttr(url)}">Demo</a>` : ''}
            ${repo ? `<a class="btn btn-sm btn-outline-secondary" target="_blank" rel="noreferrer" href="${escapeAttr(repo)}">Repo</a>` : ''}
            ${!url && !repo ? `<span class="text-secondary small">Sin links</span>` : ''}
          </div>
        </div>
      </div>
    </div>
  `);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll('`', '&#96;');
}

function setEmptyState(containerEmpty, isEmpty) {
  containerEmpty.classList.toggle('d-none', !isEmpty);
}

async function main() {
  setupScrollReveal();
  setupAnchorScrollOffset();
  document.getElementById('year').textContent = String(new Date().getFullYear());

  const [members, projects] = await Promise.all([
    fetchJson('data/members.json'),
    fetchJson('data/projects.json')
  ]);

  const membersBySlug = new Map((members || []).map(m => [m.slug, m]));

  membersGrid.replaceChildren(...(members || []).map(memberCard));
  setEmptyState(membersEmpty, !(members || []).length);

  // Aplica reveal también a contenido dinámico
  setupScrollReveal();

  const sortedProjects = byNewestFirst(projects || []);

  memberFilter.replaceChildren(
    el('<option value="">Todos</option>'),
    ...(members || []).map(m => el(`<option value="${escapeAttr(m.slug)}">${escapeHtml(m.name)}</option>`))
  );

  const renderProjects = () => {
    const selected = memberFilter.value;
    const filtered = selected ? sortedProjects.filter(p => p.owner === selected) : sortedProjects;
    projectsGrid.replaceChildren(...filtered.map(p => projectCard(p, membersBySlug)));
    setEmptyState(projectsEmpty, !filtered.length);

    setupScrollReveal();
  };

  memberFilter.addEventListener('change', renderProjects);
  renderProjects();
}

main().catch(err => {
  console.error(err);
  membersEmpty.classList.remove('d-none');
  membersEmpty.textContent = 'Error cargando datos. Revisá los archivos JSON en /data.';
  projectsEmpty.classList.remove('d-none');
  projectsEmpty.textContent = 'Error cargando datos. Revisá los archivos JSON en /data.';
});
