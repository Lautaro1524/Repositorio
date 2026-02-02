import { fetchJson, initials, byNewestFirst } from '../../assets/js/data.js';

function resolveMemberAssetPath(path) {
  if (!path) return '';

  // URLs absolutas o data URIs
  if (/^(https?:)?\/\//.test(path) || path.startsWith('data:')) return path;

  // Si el usuario ya pasó una ruta relativa para la página de perfil, no tocarla
  if (path.startsWith('../') || path.startsWith('./')) return path;

  // Desde /members/<slug>/ hay que subir 2 niveles al root del sitio
  if (path.startsWith('assets/') || path.startsWith('img/')) return `../../${path}`;

  return path;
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

function el(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html.trim();
  return tpl.content.firstElementChild;
}

function renderMember(member) {
  const avatar = document.getElementById('avatar');
  const name = document.getElementById('name');
  const role = document.getElementById('role');
  const bio = document.getElementById('bio');
  const links = document.getElementById('links');

  const photo = member.photo || '';
  avatar.replaceChildren();
  if (photo) {
    const img = document.createElement('img');
    img.className = 'avatar-img';
    img.src = resolveMemberAssetPath(photo);
    img.alt = `Foto de ${member.name}`;
    img.loading = 'lazy';
    img.decoding = 'async';
    avatar.appendChild(img);
  } else {
    avatar.textContent = initials(member.name);
  }
  name.textContent = member.name;
  role.textContent = member.role || '';
  bio.textContent = member.bio || '';

  const items = [];
  if (member.links?.github) items.push({ label: 'GitHub', url: member.links.github });
  if (member.links?.linkedin) items.push({ label: 'LinkedIn', url: member.links.linkedin });
  if (member.links?.website) items.push({ label: 'Web', url: member.links.website });

  links.replaceChildren(
    ...items.map(i => el(`<a class="btn btn-sm btn-outline-secondary" target="_blank" rel="noreferrer" href="${escapeAttr(i.url)}">${escapeHtml(i.label)}</a>`))
  );
}

function renderProjects(projects) {
  const grid = document.getElementById('projectsGrid');
  const empty = document.getElementById('projectsEmpty');

  if (!projects.length) {
    empty.classList.remove('d-none');
    grid.replaceChildren();
    return;
  }

  empty.classList.add('d-none');
  grid.replaceChildren(
    ...projects.map(p => el(`
      <div class="col-12 col-md-6 col-lg-4">
        <div class="card h-100">
          <div class="card-body">
            <h3 class="h6 mb-1">${escapeHtml(p.title)}</h3>
            ${p.description ? `<p class="text-secondary small mb-2">${escapeHtml(p.description)}</p>` : ''}
            ${Array.isArray(p.tags) && p.tags.length ? `<div class="d-flex flex-wrap gap-1 mb-3">${p.tags.map(t => `<span class="badge text-bg-secondary">${escapeHtml(t)}</span>`).join('')}</div>` : '<div class="mb-3"></div>'}
            <div class="d-flex gap-2 flex-wrap">
              ${p.url ? `<a class="btn btn-sm btn-primary" target="_blank" rel="noreferrer" href="${escapeAttr(p.url)}">Demo</a>` : ''}
              ${p.repo ? `<a class="btn btn-sm btn-outline-secondary" target="_blank" rel="noreferrer" href="${escapeAttr(p.repo)}">Repo</a>` : ''}
              ${!p.url && !p.repo ? `<span class="text-secondary small">Sin links</span>` : ''}
            </div>
          </div>
        </div>
      </div>
    `))
  );
}

async function main() {
  const slug = document.body.dataset.member;
  if (!slug) throw new Error('Falta data-member en <body>');

  const [members, projects] = await Promise.all([
    fetchJson('../../data/members.json'),
    fetchJson('../../data/projects.json')
  ]);

  const member = (members || []).find(m => m.slug === slug);
  if (!member) throw new Error(`No existe el integrante con slug: ${slug}`);

  renderMember(member);

  const myProjects = byNewestFirst((projects || []).filter(p => p.owner === slug));
  renderProjects(myProjects);
}

main().catch(err => {
  console.error(err);
  const errorBox = document.getElementById('errorBox');
  if (errorBox) {
    errorBox.classList.remove('d-none');
    errorBox.textContent = 'Error cargando el perfil. Revisá data/members.json y data/projects.json.';
  }
});
