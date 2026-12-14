# Perticas — revamp de la landing

Web actual: https://perticas.com/ (landing + web app en el mismo dominio; la app vive en /login, /signup…).
Objetivo: mantener estructura y copy (lo han pensado ellas), cambiar la estética (hoy se ve "hecha con IA": Playfair italic + Raleway, kicker en mayúsculas, numeración 01/02/03, líneas de progreso).

## Referencias
- **intercomm.gr** (GSAP + ScrollSmoother): hero a sangre que al hacer scroll se encoge a tarjeta con radio; tarjetas que escalan al entrar; "page tuck": el contenido es una hoja blanca con radio que se levanta y deja ver el footer oscuro debajo. Aeonik Pro + Roboto Condensed para botones.
- **sequel.co** (Astro): titulares sans con UNA palabra en serif italic (Visuelt Pro + Bradford); textos que aparecen palabra a palabra desde blur; manifiesto sticky que pasa de tarjeta insertada a pantalla completa cambiando de frase; dos tarjetas foto con CTA en píldora blanca; footer con titular gigante.

## Sistema
- Sans: General Sans (Fontshare) ≈ Visuelt/Aeonik. Accento: Newsreader italic (Google) ≈ Bradford.
- Colores (del CSS de Perticas): paper #fbfaf7, paper-2 #f2f0eb, ink #161513, sage #767a68, sage-lite #aeb39d, blush #f1e7e1, line #e3e0d8, muted #6c6a63.
- Lenis (scroll suave) + GSAP 3.13 ScrollTrigger (CDN).

## Estructura (igual que la actual)
Barra newsletter −20 % · nav · hero (armario/looks/calendario) · Cómo funciona (sube prendas → crea looks IA / elige tú → calendario + colecciones) · testimonios (foto real + look) · planes Gratis / Inspira · prueba 14 días · FAQs · CTA final · newsletter · footer.

## Assets
Todo bajado de perticas.com a `site/assets/` (prendas recortadas, looks, vídeos de la app, fotos de clientas).
