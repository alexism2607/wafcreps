# Coffee Waf & Crep’s

Carta interactiva en verde salvia con un waffle en 3D, siete productos editables y una galería de ocho fotografías. El proyecto usa HTML, CSS y JavaScript y se abre directamente en un navegador.

## Abrir en tu equipo

Descomprime el proyecto y abre `index.html`. Mantén la carpeta `assets/` junto al archivo principal.

## Subir a GitHub

1. Crea un repositorio en GitHub.
2. Sube el contenido descomprimido, incluida la carpeta `assets/`, y confirma los cambios. En la pantalla principal del repositorio deben aparecer `index.html`, `README.md` y `assets/` al mismo nivel.

## Publicar la página

En **Settings → Pages**, selecciona **Deploy from a branch**, elige la rama que contiene los archivos (normalmente `main`) y la carpeta **/(root)**. Pulsa **Save**. Cuando termine la publicación, GitHub mostrará el enlace del sitio en esa pantalla. [Guía oficial de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Cambiar nombres y precios

Abre `editar-carta.html` en tu equipo, modifica los productos y pulsa **Guardar carta.js**. Reemplaza el archivo `carta.js` de la carpeta con el nuevo, revisa el resultado en `index.html` y sube el cambio al repositorio. El editor también permite quitar el aviso de precios de ejemplo cuando hayas introducido tus precios definitivos.

## Archivos del proyecto

| Archivo | Contenido |
| --- | --- |
| `index.html` | Portada, carta y galería |
| `estilos.css` | Diseño y adaptación a móviles |
| `carta.js` | Productos, descripciones, precios y moneda |
| `editar-carta.html` | Editor de nombres y precios |
| `pagina.js` | Filtros, fichas y navegación de fotos |
| `escena.js` y `visor.js` | Geometría del waffle, renderizado y controles de giro |
| `assets/` | Logo, fotos, imágenes, fuentes y licencias tipográficas |
