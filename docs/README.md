# Portfolio del Equipo (estático)

Sitio estático para presentar:
- El equipo (integrantes)
- Los proyectos (del equipo y por integrante)
- Un perfil por integrante con libertad de diseño

## Estructura

- `index.html`: home del equipo
- `data/members.json`: lista de integrantes
- `data/projects.json`: lista de proyectos (con `owner` = `slug` del integrante)
- `members/<slug>/index.html`: perfil del integrante (cada uno puede diseñar el suyo)
- `members/template/index.html`: plantilla base para copiar

## Cómo agregar un integrante

1. Crear carpeta: `members/<slug>/` (ej: `members/ana/`)
2. Copiar `members/template/index.html` dentro y editar:
   - Cambiar el atributo: `<body data-member="ana">`
   - Cambiar el `<title>`
   - (Opcional) agregar CSS/JS propio
3. Agregarlo en `data/members.json` con el mismo `slug`.

## Cómo agregar proyectos

En `data/projects.json` agregar objetos con:
- `owner`: el `slug` del integrante
- `title`: nombre del proyecto
- `description`: descripción corta
- `tags`: array de tecnologías
- `date`: `YYYY-MM-DD` (para ordenar)
- `url` y/o `repo`

## Publicar en GitHub Pages

Opción simple (recomendada):
1. Subir este repo a GitHub
2. Ir a **Settings → Pages**
3. En **Build and deployment** elegir:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / `root`
4. Esperar a que genere el enlace

> Nota: Si el repo es privado, GitHub Pages puede requerir plan. Si es público, funciona sin problema.

## Previsualizar localmente

Como el sitio carga JSON con `fetch()`, conviene verlo con un servidor HTTP (no abriendo el HTML como archivo).

- Con Python: `python -m http.server 5500`
- Luego abrir: `http://localhost:5500/`

## Siguiente mejora (opcional)

- Migrar JS a TypeScript
- Agregar buscador de proyectos
- Agregar vista de proyectos por tags
