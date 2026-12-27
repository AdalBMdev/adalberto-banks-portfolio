# Portafolio bilingüe de Giancarlo Pérez - Especificación de diseño

## Objetivo

Crear un portafolio profesional bilingüe para Giancarlo Pérez Paulino, orientado a reclutadores y clientes que evalúan experiencia backend, calidad de software y capacidad de llevar sistemas a producción. El sitio tomará de `hirok.io` su lectura sobria y técnica, pero tendrá una identidad propia: una secuencia de arranque retro que inicializa el perfil profesional antes de revelar una composición editorial.

El resultado será una aplicación web estática, rápida, accesible y responsive. No tendrá backend ni dependerá de APIs externas durante la visita.

## Decisiones aprobadas

- Dirección visual: `Editorial CLI`, con el detalle de arranque técnico de `Runtime Profile`.
- Paleta principal: negro cálido, texto marfil y verde clásico de consola WSL/Windows Terminal `#16C60C`.
- Stack: React + Vite + TypeScript.
- Idiomas: español e inglés mediante un switch visible, sin recargar la página.
- Introducción: barra de carga retro de dos segundos en cada carga completa del sitio.
- CV: botón de descarga directa del PDF original proporcionado por el usuario.
- Privacidad: el contenido visible del sitio no mostrará fecha de nacimiento, dirección ni teléfono. El usuario autorizó explícitamente publicar el CV original, que sí contiene esos datos.

## Dirección visual

### Dominio

La interfaz se construye desde conceptos propios del trabajo de Giancarlo: terminal, proceso de arranque, microservicios, despliegue, repositorios, pipeline, pruebas y producción.

### Mundo cromático

- `--canvas`: `#0B0B0A`, negro cálido de terminal.
- `--surface`: `#11110F`, elevación mínima para estados interactivos.
- `--ink`: `#EBE4D9`, marfil para lectura editorial.
- `--ink-secondary`: `#B9B1A5`, texto de apoyo.
- `--ink-muted`: `#9C958A`, metadatos y etiquetas.
- `--linux-green`: `#16C60C`, comandos, progreso, foco y acciones principales.
- `--line`: `#34312D`, separadores silenciosos.

El verde será el único acento. No se usarán naranja, gradientes decorativos, glassmorphism ni sombras dramáticas.

### Tipografía

- Titulares editoriales: `Newsreader`, serif expresiva y legible.
- Terminal, navegación, metadatos y datos técnicos: `IBM Plex Mono`.
- Cuerpo: `Newsreader` en peso regular, con ancho de lectura limitado para conservar legibilidad. La implementación usará únicamente `Newsreader` e `IBM Plex Mono`.

La jerarquía combinará escala, peso y espaciado, no solo tamaño. Los titulares serán amplios y editoriales; los comandos y metadatos serán compactos y monoespaciados.

### Profundidad y geometría

- Estrategia de profundidad: bordes y cambios mínimos de superficie, sin sombras.
- Radio contenido: 8-12 px solo para la ventana de terminal y controles; las secciones editoriales conservarán bordes rectos.
- Base de espaciado: 4 px, con separaciones principales de 24, 40, 64 y 96 px.
- Composición: columna editorial amplia con divisiones técnicas, evitando una cuadrícula genérica de tarjetas.

### Firma visual

La firma será la secuencia `boot -> trace -> profile`:

1. Barra retro de progreso durante exactamente dos segundos.
2. Estados sucesivos: `loading professional.profile`, `mounting 17 repositories`, `initializing locale.es_en` y `ready`.
3. Transición hacia la portada.
4. Las tres líneas de estado vuelven a imprimirse progresivamente sobre la portada.
5. El titular editorial aparece después de la traza de consola.

Esta firma también reaparecerá de forma discreta en los índices de proyecto, la cronología laboral, los estados de enlace y el pie de página.

## Experiencia de entrada y movimiento

### Secuencia inicial

- Se ejecuta en cada carga completa del documento.
- La barra avanza de 0 a 100% en 2.000 ms y actualiza su porcentaje de forma visible.
- Los mensajes cambian según el avance, sin esperar recursos de red.
- Al completar, la intro se desvanece y libera el foco del contenido principal.
- Cambiar de idioma o navegar por anclas no vuelve a ejecutar la intro.

### Tipado progresivo

- En la portada, las líneas `loading professional.profile`, `mounting 17 repositories` y `locale: ES / EN` aparecen en secuencia.
- La animación se limita a esta traza inicial para no ralentizar la lectura del resto de la página.
- El titular editorial aparece con una transición breve después de la última línea.

### Accesibilidad del movimiento

- Con `prefers-reduced-motion: reduce`, la intro y el tipado se omiten y el contenido aparece inmediatamente.
- El progreso usa semántica `role="progressbar"` y actualiza `aria-valuenow`.
- El contenido oculto durante el arranque permanecerá fuera del orden de foco mediante `inert`.
- No habrá scroll-jacking, parallax ni animaciones continuas.

## Arquitectura de información

La experiencia será una sola página con navegación por anclas:

1. **Intro retro**: secuencia de arranque de dos segundos.
2. **Hero**: traza de consola, nombre, rol, propuesta profesional y acciones principales.
3. **Proyectos destacados**: tres casos reales con problema, solución técnica, stack y enlace al repositorio.
4. **Experiencia**: cronología laboral presentada como un registro de despliegues.
5. **Capacidades**: backend, entrega, datos, calidad y frontend, agrupadas por función.
6. **Educación**: formación en desarrollo de aplicaciones multiplataforma y cursos relevantes.
7. **Contacto**: email, GitHub, descarga de CV y llamada a conversar.
8. **Footer**: estado final del sistema y créditos mínimos.

La navegación fija o flotante será compacta y contendrá `Proyectos`, `Experiencia`, `Stack`, `Contacto` y el switch `ES / EN`. En móvil se reducirá a los destinos esenciales sin depender de hover.

## Contenido

### Hero

- Español: `Construyo sistemas backend que llegan a producción.`
- Inglés: `I build backend systems that make it to production.`
- Rol: `Desarrollador Backend Senior · QA mindset` / `Senior Backend Developer · QA mindset`.
- Apoyo: experiencia en microservicios, APIs REST, automatización, pruebas y despliegues sobre Azure.
- Acciones: `Ver proyectos` y `Descargar CV`.

### Proyectos destacados

1. **Health Monitor API**
   API en TypeScript para usuarios, consultas médicas, signos vitales, medicamentos y alertas. Usa MongoDB y caché Redis con fallback a la base principal.
   Repositorio: `https://github.com/GiancarloP1/NosqlSaludAPI`

2. **Hotel Booking API**
   Backend con Node.js, Express y MongoDB para registro, JWT, hoteles, reservas, pagos y cancelaciones.
   Repositorio: `https://github.com/GiancarloP1/BACKENDRESERVAPI`

3. **Availability Checker**
   Interfaz Angular y TailwindCSS para consultar disponibilidad de habitaciones por rango de fechas.
   Repositorio: `https://github.com/GiancarloP1/FrontAngularAvailability-Checker`

Se añadirá un enlace secundario para explorar los 17 repositorios públicos en `https://github.com/GiancarloP1?tab=repositories`. Las cifras y descripciones serán contenido estático verificado; el navegador no consultará la API de GitHub.

### Experiencia

- Noviembre 2024 - actualidad: Desarrollador Backend Senior, Grupo Ramos Corporativo.
- Julio 2024 - agosto 2024: desarrollo freelance de un SaaS de gestión para negocios, Vquantum Technology.
- Junio 2024: landing page y Shopify freelance, Eperez Consulting SRL.
- Febrero 2024 - mayo 2024: Desarrollador de Software, Ministerio de Agricultura.
- Septiembre 2022 - diciembre 2022: Soporte Técnico y Encargado de Polígono, Oficina Nacional de Estadística.
- 2021 - 2022: Encargado de Tecnología, Comercial Abreu Toribio SRL.

### Capacidades

- Backend: Node.js, TypeScript, JavaScript, C#, .NET, REST y microservicios.
- Datos: MongoDB, Redis, PostgreSQL y Oracle.
- Entrega: Azure DevOps, CI/CD, pases a producción, AWS y documentación.
- Calidad: QA manual, Postman, regresión, estrés, Python y Selenium.
- Frontend: React, Angular, HTML5, CSS y TailwindCSS.
- Complementarias: Scrum, Power BI, R, Figma, SAP y SAP ABAP.

### Educación

- TEP PUCMM, Desarrollo de Aplicaciones Multiplataformas, abril 2023 - 2025.
- Cursos relevantes de HTML5, JavaScript, CSS, C#/.NET, Node.js REST, MERN, Scrum, SAP, AWS, PostgreSQL, Oracle y Jira.

## Bilingüismo

- El contenido se almacenará en objetos TypeScript tipados para `es` y `en`.
- Español será el idioma inicial si no existe una preferencia guardada.
- El switch cambia el contenido sin recarga y persiste la elección en `localStorage`.
- Si `localStorage` no está disponible, el sitio seguirá funcionando en español.
- El atributo `<html lang>` y las etiquetas accesibles se actualizarán junto con el contenido.
- Nombres propios, tecnologías, fechas y URLs compartirán una fuente de datos para evitar divergencias entre idiomas.

## Descarga del CV

- El PDF original se copiará a `public/giancarlo-perez-cv.pdf` durante la implementación.
- El botón usará un enlace directo con el atributo `download`.
- Etiquetas: `Descargar CV` / `Download CV`.
- El mismo enlace estará en el hero y en contacto, con jerarquía visual consistente.
- El build verificará que el archivo exista para evitar entregar un enlace roto.
- El documento descargable conserva teléfono, dirección y fecha de nacimiento por autorización explícita del usuario. Esos datos no se reproducirán en el HTML visible ni en metadatos del sitio.

## Arquitectura técnica

### Aplicación

- React + Vite + TypeScript.
- Una sola ruta y navegación por anclas.
- Contenido estático local; sin backend, CMS, autenticación ni llamadas de red en runtime.
- Tokens visuales y responsive en una hoja CSS principal.
- Animaciones implementadas con CSS y un controlador React pequeño; no se añadirá una librería de movimiento solo para la intro.

### Componentes

- `App`: estado global mínimo de idioma y arranque.
- `BootScreen`: progreso, mensajes y transición de dos segundos.
- `SiteHeader`: navegación, estado activo y selector de idioma.
- `Hero`: traza tipada, titular, descripción y acciones.
- `FeaturedProjects`: casos de estudio y enlaces externos.
- `ExperienceLog`: cronología laboral.
- `Capabilities`: grupos de tecnologías y prácticas.
- `Education`: formación y cursos.
- `Contact`: email, GitHub y descarga del CV.
- `SiteFooter`: cierre y estado del sistema.

Cada componente recibirá contenido ya localizado y no conocerá la implementación de persistencia del idioma.

### Estado y flujo

1. La aplicación lee la preferencia de idioma con fallback a `es`.
2. Si no se solicita movimiento reducido, inicia `BootScreen` y bloquea el contenido principal con `inert`.
3. A los dos segundos, revela el sitio y ejecuta la traza tipada.
4. El switch actualiza el idioma, `<html lang>` y `localStorage`.
5. La navegación mueve el foco y scroll hacia secciones semánticas.
6. Los enlaces de proyecto abren GitHub y el enlace del CV descarga el PDF local.

## Estados y manejo de fallos

- Fallo o bloqueo de `localStorage`: español sin persistencia.
- Preferencia de movimiento reducido: contenido inmediato y completo.
- Error inesperado durante la intro: temporizador de seguridad que revela el contenido.
- JavaScript deshabilitado: mensaje `noscript` con email, GitHub y enlace directo al CV.
- Enlaces externos: indicadores visuales y atributos seguros cuando abran otra pestaña.
- Foco: todos los enlaces y botones tendrán un estado verde visible; no se eliminará el outline sin reemplazo.

## Responsive

- 375 px: una columna, navegación compacta, proyectos apilados y titular fluido sin recorte.
- 768 px: lectura editorial amplia, proyectos en una o dos columnas según contenido.
- 1024-1440 px: composición asimétrica controlada y divisiones de proyecto en línea.
- No habrá scroll horizontal. Los objetivos táctiles medirán al menos 44 x 44 px.

## Verificación

- `npm run build` sin errores de TypeScript.
- Lint sin errores.
- Comprobación de enlaces y existencia del PDF.
- Pruebas del selector de idioma, persistencia y actualización de `<html lang>`.
- Prueba de la secuencia de arranque y del bypass por movimiento reducido.
- Navegación completa por teclado y foco visible.
- Revisión visual en 375, 768, 1024 y 1440 px.
- Revisión de contraste WCAG AA, overflow, recortes, estados hover/focus y consola del navegador.
- Confirmación de que el contenido profesional coincide con el CV y los repositorios enlazados.

## Criterios de aceptación

- La intro retro dura dos segundos y utiliza verde WSL `#16C60C`.
- Las líneas de perfil se generan progresivamente al revelar la portada.
- El sitio mantiene la composición editorial aprobada y no deriva a una cuadrícula genérica de tarjetas.
- Todo el contenido principal existe en español e inglés y el switch funciona sin recarga.
- Los tres proyectos destacados enlazan a repositorios reales.
- El CV original se descarga desde un botón visible en hero y contacto.
- El sitio es usable con teclado, responsive y respetuoso de movimiento reducido.
- La versión de producción no depende de APIs ni servicios externos para renderizar contenido profesional.
