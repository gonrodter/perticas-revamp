# Perticas — revamp de la landing

Propuesta de rediseño de https://perticas.com/ (solo la landing; la web app sigue en /login, /signup…).
Mismo contenido y estructura que la actual; estética nueva inspirada en intercomm.gr y sequel.co.

- `site/` — estático: `index.html`, `assets/css/style.css`, `assets/js/main.js`, imágenes y vídeos bajados de perticas.com.
- `research/BRIEF.md` — análisis de las referencias, sistema tipográfico y de color.

Publicado: https://perticas-revamp.vercel.app (Vercel, proyecto perticas-revamp, raíz `site/`, despliega solo al hacer push a `main` de github.com/gonrodter/perticas-revamp).

Ver en local: `cd site && python3 -m http.server 8765` → http://localhost:8765
(los enlaces a /signup, /login, /planes… apuntan a rutas de su app y dan 404 en local).

## Qué cambia
- Tipografía: General Sans + palabra acento en Newsreader italic (en lugar de Playfair + Raleway). Logo en Archivo condensada.
- Hero: las prendas flotan y, al hacer scroll, vuelan al armario del móvil mientras el hero se encoge a tarjeta (zoom-out de Intercomm). Pestañas Tu armario / Tus looks / Tu calendario en HTML.
- Titulares con aparición palabra a palabra desde blur (Sequel). Scroll suave con Lenis + GSAP ScrollTrigger (CDN).
- Cómo funciona: subnav pegajosa por capítulos, móvil fijo con vídeo real de la app + pasos que se iluminan, comparador antes/después del chaleco, dos demos interactivas (IA y Elige tú), paneles apilados de calendario y colecciones.
- Testimonios: carrusel horizontal anclado al scroll; cada foto lleva superpuesto en una esquina el look creado en Perticas.
- Prueba de 14 días como franja compacta (titular, 3 garantías, barra Hoy / 14 días / Día 15 y botón). En móvil, los paneles de «Organiza» se apilan igual que en escritorio.
- Planes, prueba de 14 días, FAQs con acordeón animado, CTA final con carrusel de looks, footer que se descubre debajo de la página.
- Móvil (≤640 px): título del hero en 3 líneas y mockup visible de entrada; prendas en fila en abanico simétrico entre CTA y móvil; las piezas de «Tus looks» y «Tu calendario» salen en esa fila y, al aterrizar, alrededor del móvil; títulos de sección centrados; tarjetas de «Crea tus looks» caben en una pantalla; «Sube tus prendas», «Crea tus looks» y Planes pasan a carruseles horizontales con snap (pestañas o puntos, `data-rail` en main.js); paneles de «Organiza» con móvil y pasos lado a lado; footer sin efecto de descubrirse.
- Aviso de newsletter −20 % pasa a píldora flotante abajo (se puede cerrar y lo recuerda con la misma clave de localStorage que la web actual).

## Pendientes
- Prueba de 14 días: se quitó el párrafo largo («Usas Inspira completo durante 14 días…»); su contenido queda en las 3 garantías, la barra y la FAQ de la prueba. Confirmar con ellas.
- Newsletter: el formulario solo valida en el front. Conectarlo a su endpoint actual (`PerticasNewsletterConfig.endpoint` en su newsletter.js, función Supabase `subscribe-newsletter`) o reutilizar su script.
- Banner de cookies y Google Analytics (G-YJ50W8CYN1): no están incluidos; reutilizar los suyos al integrar.
- Logo vectorial: ahora es texto en Archivo 800; sustituir por su SVG si lo tienen.
- Meta OG/Twitter, favicon definitivo, JSON-LD.
- Testimonios: corregidas dos erratas de los mensajes («enseñaros», «encantada»); confirmar que les parece bien.
- Integración en su stack (la web actual parece Lovable/Vite): portar secciones o servir este estático en `/`.
