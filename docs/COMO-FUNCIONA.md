# Cómo funciona el repo (guía por archivo)

Este proyecto es un **sitio estático** pensado para publicarse en **GitHub Pages**.
No hay backend: los datos salen de archivos JSON en `/data` y se renderizan con JavaScript.

## Mapa rápido

- Home del equipo: `index.html`
- Datos editables: `data/members.json`, `data/projects.json`
- JS de la home: `assets/js/site.js`
- JS de perfiles: `assets/js/member-page.js`
- Helpers JS: `assets/js/data.js`
- Estilos mínimos globales: `assets/css/styles.css`
- Perfiles: `members/<slug>/index.html`
- Plantilla de perfil: `members/template/index.html`

## Flujo de datos (lo importante)

1. La home (`index.html`) carga `assets/js/site.js`.
2. `site.js` hace `fetch()` de:
   - `data/members.json`
   - `data/projects.json`
3. Con esos datos:
   - Pinta tarjetas de integrantes y las linkea a `members/<slug>/`.
   - Pinta tarjetas de proyectos.
   - Permite filtrar proyectos por integrante.
4. Cada perfil (`members/<slug>/index.html`) carga `assets/js/member-page.js`.
5. `member-page.js` vuelve a leer los mismos JSON y:
   - Encuentra el integrante por `slug`.
   - Muestra sus datos.
   - Filtra proyectos con `owner === slug`.

> Nota: para que `fetch()` funcione en local, hay que abrir el sitio con un servidor HTTP (ver README).

---

## Archivos y carpetas (explicación uno por uno)

### `index.html`

**Qué es:** la página principal del portfolio.

**Qué hace:**
- Define el layout base (navbar, secciones “Integrantes”, “Proyectos”, “Contacto”).
- Deja contenedores vacíos que el JS completa:
  - `#membersGrid` (tarjetas de integrantes)
  - `#projectsGrid` (tarjetas de proyectos)
  - `#memberFilter` (select para filtrar)
  - `#membersEmpty` y `#projectsEmpty` (mensajes cuando no hay data)
- Incluye:
  - Bootstrap (CDN)
  - `assets/css/styles.css`
  - `assets/js/site.js` (como módulo)


### `assets/css/styles.css`

**Qué es:** estilos globales mínimos para darle identidad (sin quitar libertad a cada perfil).

**Qué contiene:**
- Un par de utilidades visuales (`.hero`, `.brand-badge`, `.avatar`).
- Efecto hover (`.card-hover`).

**Regla del repo:**
- Esto debería quedarse como “base común”.
- Cada integrante puede sumar su estilo dentro de su propia página.


### `assets/js/data.js`

**Qué es:** helpers reutilizables.

**Funciones:**
- `fetchJson(path)`: carga JSON con `fetch()` y falla con error si no hay respuesta OK.
- `initials(name)`: devuelve iniciales para el avatar (ej: "Lautaro Arias" → "LA").
- `byNewestFirst(items)`: ordena por fecha descendente usando `item.date`.


### `assets/js/site.js`

**Qué es:** el script de la home.

**Qué hace:**
- Carga `members.json` y `projects.json` en paralelo.
- Construye un `Map` (`membersBySlug`) para resolver el nombre del owner rápidamente.
- Renderiza:
  - Cards de integrantes (`memberCard()`), linkeadas a `members/<slug>/`.
  - Cards de proyectos (`projectCard()`), mostrando owner, tags y botones Demo/Repo.
- Maneja el filtro por integrante con el `<select id="memberFilter">`.
- Tiene sanitizado básico para evitar inyectar HTML desde el JSON:
  - `escapeHtml()` / `escapeAttr()`.

**Dependencias/contrato:**
- Espera que exista `member.slug` en `members.json`.
- Espera que `project.owner` en `projects.json` coincida con un `slug`.


### `assets/js/member-page.js`

**Qué es:** el script compartido para *todas* las páginas de perfil.

**Contratos (muy importante):**

1) En el HTML del perfil debe existir el atributo:

- `<body data-member="<slug>">`

2) En el HTML del perfil deben existir estos IDs (si querés usar este script tal cual):

- `#avatar`
- `#name`
- `#role`
- `#bio`
- `#links`
- `#projectsGrid`
- `#projectsEmpty`
- `#errorBox` (opcional, para mostrar errores)

**Qué hace:**
- Lee el `slug` desde `document.body.dataset.member`.
- Carga `members.json` y `projects.json`.
- Busca al integrante con `members.find(m => m.slug === slug)`.
- Renderiza sus datos (incluyendo links si existen).
- Filtra proyectos: `projects.filter(p => p.owner === slug)` y los ordena por fecha.


### `data/members.json`

**Qué es:** la fuente de verdad de integrantes.

**Formato esperado (por integrante):**
- `slug` (string, único, sin espacios: se usa en URLs)
- `name` (string)
- `role` (string, opcional)
- `tagline` (string, opcional)
- `bio` (string, opcional)
- `links` (objeto opcional): `github`, `linkedin`, `website`

**Notas:**
- El `slug` se usa para:
  - La ruta del perfil: `members/<slug>/`
  - Relacionar proyectos: `owner`.


### `data/projects.json`

**Qué es:** la fuente de verdad de proyectos.

**Formato esperado (por proyecto):**
- `owner` (string = `slug` del integrante)
- `title` (string)
- `description` (string opcional)
- `tags` (array de strings)
- `date` (string `YYYY-MM-DD`, para ordenar)
- `url` (string opcional, demo)
- `repo` (string opcional, repositorio)


### `members/template/index.html`

**Qué es:** una plantilla de perfil (para copiar y crear un integrante nuevo).

**Qué hace:**
- Incluye Bootstrap + `assets/css/styles.css`.
- Tiene los IDs que `assets/js/member-page.js` necesita.
- Ya viene con `data-member="ejemplo"` como placeholder.

**Cómo se usa:**
- Copiás esta carpeta/archivo a `members/<slug>/index.html`.
- Cambiás el `data-member` y el título.
- Editás el diseño libremente.


### `members/ejemplo/index.html`

**Qué es:** un perfil de ejemplo.

**Qué hace:**
- Demuestra que cada integrante puede personalizar el diseño.
- Sigue el contrato de `member-page.js` (IDs + `data-member`).


### `README.md`

**Qué es:** guía rápida de uso.

**Qué contiene:**
- Estructura del repo.
- Cómo agregar integrantes y proyectos.
- Cómo publicar en GitHub Pages.
- Cómo previsualizar en local con un server.

---

## FAQ / Problemas comunes

### “Abro el HTML y no carga nada”

Es normal: `fetch()` suele bloquearse cuando abrís el archivo como `file:///`.
Solución: levantar un servidor local.

- `python -m http.server 5500`
- Abrir `http://localhost:5500/`

### “Me lleva al perfil pero sale error”

Causas típicas:
- Falta la carpeta `members/<slug>/`.
- El `<body data-member="...">` no coincide con el `slug` del JSON.
- El JSON tiene un typo (coma, comillas, etc.).

---

## Extensión recomendada (opcional)

Si quieren una regla para que cada uno tenga assets propios sin mezclar todo:

- `members/<slug>/assets/css/styles.css`
- `members/<slug>/assets/js/custom.js`

Y los importan solo en su perfil (sin afectar al resto).
