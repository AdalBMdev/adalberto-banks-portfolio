export type Locale = 'es' | 'en'

export type ProjectTech = {
  name: string
  color: string
}

export type Project = {
  index: string
  domain: string
  title: string
  subtitle: string
  description: string
  longDescription: string
  image: string
  gallery: string[]
  features: string[]
  technologies: ProjectTech[]
  typeIcon: 'globe' | 'repo' | 'gear'
  layout?: 'mobile' | 'desktop'
  liveUrl?: string
  repoUrl?: string
  status?: string
  figmaAdminUrl?: string
  figmaMobileUrl?: string
}

export type ExperienceItem = {
  period: string
  role: string
  company: string
  summary: string
  achievements: string[]
  active?: boolean
}

export type HighlightItem = {
  title: string
  description: string
  image?: string
  video?: string
  videoPoster?: string
  links: { label: string; url: string }[]
}

export type PortfolioCopy = {
  meta: {
    title: string
    description: string
  }
  nav: {
    certifications: string
    projects: string
    experience: string
    stack: string
    education: string
    contact: string
  }
  common: {
    skipToContent: string
    viewProjects: string
    downloadCv: string
    openRepository: string
    viewAllRepositories: string
    current: string
    viewBadge: string
    verifiedCredly: string
    closeModal: string
    inspectProject: string
  }
  hero: {
    intro: string
    headline: string
    role: string
    summary: string
    statusLabel: string
    statusValue: string
  }
  certifications: {
    eyebrow: string
    title: string
    intro: string
    viewAllCredly: string
  }
  projects: {
    eyebrow: string
    title: string
    intro: string
    clickPrompt: string
    items: Project[]
  }
  experience: {
    eyebrow: string
    title: string
    intro: string
    items: ExperienceItem[]
  }
  capabilities: {
    eyebrow: string
    title: string
    intro: string
    supportingLabel: string
    supporting: string
  }
  highlights: {
    eyebrow: string
    title: string
    intro: string
    items: HighlightItem[]
  }
  education: {
    eyebrow: string
    title: string
    items: {
      period: string
      degree: string
      school: string
      status?: string
      logo?: string
      skills?: string[]
    }[]
  }
  contact: {
    eyebrow: string
    title: string
    body: string
    emailLabel: string
    githubLabel: string
    linkedinLabel: string
    credlyLabel: string
  }
  footer: {
    status: string
    builtWith: string
    backToTop: string
  }
}

export const sharedUrls = {
  github: 'https://github.com/AdalBMdev',
  linkedin: 'https://www.linkedin.com/in/adalberto-banks-mendoza-a24983276/',
  credly: 'https://www.credly.com/users/adalberto-banks-mendoza/badges/credly',
  email: 'adalbertobanks.dev@gmail.com',
  phone: '(829)-781-1167',
  listinDiarioRef: 'https://listindiario.com',
  itlaRef: 'https://itla.edu.do',
}

export const portfolioCopy: Record<Locale, PortfolioCopy> = {
  es: {
    meta: {
      title: 'Adalberto Banks · Backend & Automation Engineer',
      description:
        'Portafolio profesional de Adalberto Banks Mendoza, especializado en desarrollo Backend .NET, C#, Python, SQL Server, automatización de procesos y ETLs.',
    },
    nav: {
      certifications: 'Certificaciones',
      projects: 'Proyectos',
      experience: 'Experiencia',
      stack: 'Stack',
      education: 'Educación',
      contact: 'Contacto',
    },
    common: {
      skipToContent: 'Saltar al contenido',
      viewProjects: 'Ver proyectos',
      downloadCv: 'Descargar CV',
      openRepository: 'Ver Repositorio',
      viewAllRepositories: 'Explorar repositorios en GitHub',
      current: 'Actualidad',
      viewBadge: 'Ver Credencial',
      verifiedCredly: 'Verificado en Credly',
      closeModal: 'Cerrar [ESC]',
      inspectProject: 'Inspeccionar Proyecto',
    },
    hero: {
      intro: 'Hola, soy Adalberto Banks Mendoza.',
      headline: 'Construyo arquitecturas backend y automatizo procesos de misión crítica.',
      role: 'Técnico en Desarrollo de Software · Backend & Automation Engineer',
      summary:
        'Desarrollador backend con experiencia en automatización de procesos, pruebas de calidad y despliegue de aplicaciones. Manejo .NET, C#, Python y SQL Server aplicando arquitectura limpia.',
      statusLabel: 'Estado actual',
      statusValue: 'Ingeniero en Desarrollo de Aplicaciones · Helados BON',
    },
    certifications: {
      eyebrow: '01 / insignias & credenciales',
      title: 'Certificaciones Profesionales Respaldadas.',
      intro:
        'Acreditaciones oficiales validadas en plataformas globales que respaldan mis competencias en Cloud, metodologías ágiles e ingeniería de software.',
      viewAllCredly: 'Ver perfil completo en Credly',
    },
    projects: {
      eyebrow: '02 / TRABAJO SELECCIONADO',
      title: 'Sistemas con una responsabilidad clara.',
      intro:
        'Una selección de repositorios públicos donde backend, datos y experiencia de uso se encuentran.',
      clickPrompt: 'Haz clic en una fila para abrir el detalle técnico',
      items: [
        {
          index: '01',
          domain: 'smart-city / iot',
          title: 'Ozama Smart Place',
          subtitle: 'Plaza Urbana Digital & Gemelo Digital 3D para la Región Ozama',
          description:
            'Plaza Urbana Digital desarrollada durante el Hackathon Nacional CREARD para gestionar, visualizar y actuar sobre el entorno urbano en tiempo real (tránsito, servicios, reportes georreferenciados y Gemelo Digital 3D).',
          longDescription:
            'Durante el reciente Hackathon Nacional del Ministerio de la Juventud CREARD, junto a mi equipo desarrollé Ozama Smart Place: una Plaza Urbana Digital centrada en la Región Ozama, donde vive más del 35% de la población dominicana.\n\n' +
            'Plaza Urbana Digital que permite tanto a ciudadanos como instituciones públicas gestionar, visualizar y actuar sobre su entorno urbano en tiempo real.\n\n' +
            'Funciones destacadas para ciudadanos:\n' +
            '• Rutas multimodales: combinación de Metro, OMSA, corredores y caminata.\n' +
            '• Ver congestión del Metro y llegada de autobuses en tiempo real.\n' +
            '• Reportar fallas urbanas (apagones, basura, baches, fugas de agua) con ubicación y fotos.\n' +
            '• Acceder a servicios públicos desde una sola app.\n\n' +
            'Para instituciones públicas (INTRANT, MOPC, CAASD, EDE, ADN):\n' +
            '• Panel administrativo con reportes ciudadanos georreferenciados.\n' +
            '• Mapas de calor por tipo de incidencia.\n' +
            '• Gemelo digital urbano 3D para simular escenarios (tránsito, agua, energía, desechos y seguridad).\n\n' +
            'Para esta Fase 1, el gemelo digital 3D fue desarrollado con InfraWorks, simulando la intersección entre Calle Camino Juan López y Amaury Villalba como zona piloto.',
          image: '/images/projects/ozama_smart_place/cover.png',
          gallery: [
            '/images/projects/ozama_smart_place/cover.png',
            '/images/projects/ozama_smart_place/5.png',
            '/images/projects/ozama_smart_place/6.png',
            '/images/projects/ozama_smart_place/7.png',
            '/images/projects/ozama_smart_place/8.png',
            '/images/projects/ozama_smart_place/9.png',
            '/images/projects/ozama_smart_place/10.png',
            '/images/projects/ozama_smart_place/11.png',
          ],
          features: [
            'Plaza Urbana Digital en tiempo real para la Región Ozama (35%+ población).',
            'Rutas multimodales combinando Metro, OMSA, corredores y caminata.',
            'Gemelo Digital Urbano 3D desarrollado en InfraWorks (Zona piloto Camino Juan López & Amaury Villalba).',
            'Reportes ciudadanos georreferenciados con mapas de calor para INTRANT, MOPC, CAASD, EDE y ADN.',
            'Simulación interactiva de tránsito, energía, distribución de agua y residuos sólidos.',
            'Prototipos oficiales interactivos en Web App Vercel, Figma Administrativo y Figma Mobile Usuario.',
          ],
          technologies: [
            { name: 'React / Next.js', color: '#61DAFB' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: 'InfraWorks 3D', color: '#0696D7' },
            { name: 'Figma', color: '#F24E1E' },
            { name: 'Tailwind CSS', color: '#38BDF8' },
          ],
          typeIcon: 'globe',
          liveUrl: 'https://ozama-smart-place-kc5z.vercel.app/',
          figmaAdminUrl:
            'https://www.figma.com/proto/7oWuX4G8TFo2EcpCKv616m/OSP-Administrativo?page-id=0%3A1&node-id=43-2932&p=f&viewport=223%2C590%2C0.18&t=dy1rDwW1mrBbbMki-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=43%3A2932',
          figmaMobileUrl:
            'https://www.figma.com/proto/kV4m56YdAbaV6s1jjFLouQ/OSP-Mobile?page-id=0%3A1&node-id=3-3742&p=f&viewport=-3014%2C180%2C0.7&t=I0aKMIIHgubRgmB9-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=3%3A14&show-proto-sidebar=1',
        },
        {
          index: '02',
          domain: 'fintech / mobile',
          title: 'Bankash',
          subtitle: 'Gestión de Finanzas Personales & Notificaciones Automáticas',
          description:
            'Aplicación móvil para gestionar finanzas personales. Reúne cuentas bancarias, tarjetas y movimientos en un solo lugar, importando transacciones automáticamente desde las notificaciones por correo.',
          longDescription:
            'Bankash es la aplicación móvil para gestionar las finanzas personales. Reúne cuentas bancarias, tarjetas y movimientos en un solo lugar, importando transacciones automáticamente desde las notificaciones recibidas por correo.\n\n' +
            'Permite categorizar gastos, crear presupuestos, consultar reportes y visualizar hábitos financieros. También ofrece grupos para compartir determinadas cuentas y movimientos con familiares u otras personas, manteniendo límites claros sobre la información compartida.',
          image: '/images/projects/bankash/bankash_5.jpg',
          gallery: [
            '/images/projects/bankash/bankash_5.jpg',
            '/images/projects/bankash/bankash_1.jpg',
            '/images/projects/bankash/bankash_6.jpg',
            '/images/projects/bankash/bankash_2.jpg',
            '/images/projects/bankash/bankash_3.jpg',
            '/images/projects/bankash/bankash_4.jpg',
          ],
          features: [
            'Importación automática de transacciones desde correos y notificaciones.',
            'Consolidación de cuentas bancarias, tarjetas y movimientos en un solo lugar.',
            'Categorización inteligente de gastos, presupuestos y hábitos financieros.',
            'Grupos compartidos para administrar finanzas familiares con límites de privacidad.',
            'Monitoreo en tiempo real de presupuesto y control de gastos.',
          ],
          technologies: [
            { name: 'React Native', color: '#61DAFB' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: '.NET C#', color: '#512BD4' },
            { name: 'SQL Server', color: '#CC292B' },
            { name: 'Email Parsing API', color: '#10B981' },
          ],
          typeIcon: 'gear',
          layout: 'mobile',
          liveUrl: 'https://halloom.xyz',
        },
        {
          index: '03',
          domain: 'health / wellness',
          title: 'MeStats',
          subtitle: 'Seguimiento Personal, Salud, Rutinas & Conexión Renpho Bluetooth',
          description:
            'Aplicación de seguimiento personal enfocada en salud y bienestar. Registra peso, composición corporal, fotos de evolución, entrenamientos y conexión con balanzas Renpho mediante Bluetooth.',
          longDescription:
            'MeStats es una aplicación de seguimiento personal enfocada en salud y bienestar. Permite registrar peso, composición y medidas corporales, definir metas, visualizar la evolución con fotos y estadísticas, gestionar perfiles y conectarse con balanzas Renpho mediante Bluetooth.\n\n' +
            'También incluye herramientas para crear rutinas de gimnasio, registrar entrenamientos y controlar hábitos diarios. Funciona incluso sin conexión, guarda los datos localmente y los sincroniza de forma segura con una cuenta cuando vuelve a haber internet.',
          image: '/images/projects/mestats/mestats_8.jpg',
          gallery: [
            '/images/projects/mestats/mestats_8.jpg',
            '/images/projects/mestats/mestats_6.jpg',
            '/images/projects/mestats/mestats_5.jpg',
            '/images/projects/mestats/mestats_4.jpg',
            '/images/projects/mestats/mestats_7.jpg',
            '/images/projects/mestats/mestats_1.jpg',
            '/images/projects/mestats/mestats_2.jpg',
            '/images/projects/mestats/mestats_3.jpg',
          ],
          features: [
            'Conexión Bluetooth en tiempo real con balanzas inteligentes Renpho.',
            'Registro de composición corporal (peso, porcentaje de grasa, músculo) y medidas.',
            'Seguimiento de evolución física con galería de fotos y gráficas estadísticas.',
            'Creador de rutinas de gimnasio, registro de entrenamientos y hábitos diarios.',
            'Funcionamiento Offline-First con sincronización segura en la nube al reconectarse.',
          ],
          technologies: [
            { name: 'React Native', color: '#61DAFB' },
            { name: 'Bluetooth LE', color: '#0082FC' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: 'Offline-First Sync', color: '#F59E0B' },
            { name: 'Python Analytics', color: '#3572A5' },
          ],
          typeIcon: 'repo',
          layout: 'mobile',
          liveUrl: 'https://mestats.halloom.xyz',
        },
      ],
    },
    experience: {
      eyebrow: '03 / trayectoria laboral',
      title: 'Experiencia orientada a eficiencia y calidad.',
      intro:
        'Trayectoria construida optimizando procesos, eliminando tareas manuales y desarrollando código escalable.',
      items: [
        {
          period: 'ENERO 2026 — ACTUALIDAD',
          role: 'Ingeniero en Desarrollo de Aplicaciones y Analíticas',
          company: 'Helados BON',
          active: true,
          summary:
            'Liderando la automatización de procesos internos y la analítica de datos operativa.',
          achievements: [
            'Desarrollo de aplicaciones low-code con Google AppScript para agilizar flujos departamentales.',
            'Desarrollo de servicios background y pipelines ETL para procesamiento masivo de datos inter-plataforma.',
            'Desarrollo e implementación de sistemas de reportería ejecutiva para diversas áreas del negocio.',
          ],
        },
        {
          period: 'OCT 2024 — ENERO 2026',
          role: 'Desarrollador de Aplicaciones',
          company: 'INTEC',
          summary:
            'Construcción de arquitectura backend de alta disponibilidad y soluciones de reportería.',
          achievements: [
            'Desarrollo backend en .NET aplicando arquitectura limpia, principios SOLID y patrones de diseño.',
            'Desarrollo de reportes complejos utilizando SQL Server y SQL Server Reporting Services (SSRS).',
            'Implementación de sistemas que eliminan tareas manuales operativas y despliegues continuos en IIS.',
          ],
        },
        {
          period: 'FEB 2024 — OCT 2024',
          role: 'Analista de Calidad & FrontEnd',
          company: 'Ezzynetworks',
          summary:
            'Automatización de pruebas, web scraping masivo y mantenimiento de sitios web.',
          achievements: [
            'Automatización de procesos con Python y Selenium (scraping dinámico, publicaciones programadas y extracción de datos).',
            'Ejecución de pruebas manuales/E2E y seguimiento riguroso de bugs en Jira.',
            'Desarrollo, personalización y mantenimiento activo de sitios web institucionales en WordPress.',
          ],
        },
        {
          period: 'NOV 2023 — FEB 2024',
          role: 'Desarrollador BackEnd & Tester',
          company: 'Nelmix',
          summary:
            'Desarrollo de APIs REST, lógica de negocio y pruebas unitarias de soporte a QA.',
          achievements: [
            'Desarrollo de APIs y lógica de negocio en .NET y Entity Framework.',
            'Ejecución de pruebas unitarias y soporte en QA.',
            'Documentación y mantenimiento del backend.',
          ],
        },
      ],
    },
    capabilities: {
      eyebrow: '04 / stack técnico',
      title: 'Herramientas y tecnologías aplicadas.',
      intro:
        'Dominio técnico enfocado en arquitectura sólida, datos relacionales y automatización.',
      supportingLabel: 'Metodologías y competencias clave',
      supporting:
        'Arquitectura limpia, Patrones de diseño, Principios SOLID, Metodologías Ágiles (Scrum), ETLs, Reporting Services (SSRS), Scraping y Pruebas de calidad.',
    },
    highlights: {
      eyebrow: '05 / contribuciones & prensa',
      title: 'Logros y divulgación técnica.',
      intro:
        'Experiencias destacadas en formación tecnológica y participación en medios nacionales.',
      items: [
        {
          title: 'Periodistas del Listín Diario reciben capacitación del ITLA en Inteligencia Artificial',
          description:
            'Taller técnico especializado en Inteligencia Artificial impartido al cuerpo periodístico del periódico Listín Diario y representantes de medios nacionales como El Día, El Nacional y Hoy.',
          image: '/images/highlights/listin_diario_ia.jpg',
          links: [
            {
              label: 'Ver artículo en Listín Diario',
              url: 'https://listindiario.com/la-republica/20231115/periodistas-listin-diario-reciben-capacitacion-itla-inteligencia-artificial_782702.html',
            },
            {
              label: 'Ver publicación oficial en Instagram (ITLA)',
              url: 'https://www.instagram.com/p/CzrRFz5LORB/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA%3D%3D',
            },
          ],
        },
        {
          title: 'Abinader respalda creatividad juvenil en Hackathon de Ciudades Inteligentes y Movilidad Urbana',
          description:
            'Presentación y defensa técnica del proyecto tecnológico seleccionado en el Hackathon de Ciudades Inteligentes, con presencia en portadas de prensa nacional y video de demostración.',
          image: '/images/highlights/hackathon_diariolibre.jpg',
          video: '/videos/hackathon_presentation.mp4',
          links: [
            {
              label: 'Ver nota en El Nuevo Diario',
              url: 'https://elnuevodiario.com.do/abinader-respalda-creatividad-juvenil-en-hackathon-de-ciudades-inteligentes-y-movilidad-urbana/',
            },
            {
              label: 'Ver reportaje de portada en Diario Libre',
              url: 'https://www.diariolibre.com/actualidad/educacion/2025/08/23/hackathon-presentan-proyectos-para-lograr-una-ciudad-inteligente/3222322',
            },
          ],
        },
      ],
    },
    education: {
      eyebrow: '06 / educación',
      title: 'Formación académica continua.',
      items: [
        {
          period: 'Sept 2024 — Actualidad',
          degree: 'Ingeniería en Tecnologías Computacionales',
          school: 'UNIBE (Universidad Iberoamericana)',
          status: 'En Curso',
          logo: '/images/education/unibe_logo.png',
          skills: ['Arquitectura de Software', 'Base de Datos', 'Algoritmos'],
        },
        {
          period: 'Ene 2022 — Abril 2024',
          degree: 'Tecnólogo en Desarrollo de Software',
          school: 'ITLA (Instituto Tecnológico de Las Américas)',
          status: 'Graduado',
          logo: '/images/education/itla_logo.png',
          skills: ['Desarrollo Multiplataforma', 'C# & .NET', 'POO'],
        },
        {
          period: 'Sept 2016 — Oct 2021',
          degree: 'Bachiller en Humanidades y Lenguas Modernas',
          school: 'CENSFE',
          status: 'Graduado',
          skills: ['Humanidades', 'Lenguas Modernas'],
        },
      ],
    },
    contact: {
      eyebrow: '07 / contacto',
      title: '¿Tienes un proyecto backend o requerimiento de automatización?',
      body:
        'Estoy disponible para discutir oportunidades de desarrollo backend, integraciones de datos, automatización de sistemas o colaboración profesional.',
      emailLabel: 'Correo Electrónico',
      githubLabel: 'Perfil de GitHub',
      linkedinLabel: 'Perfil de LinkedIn',
      credlyLabel: 'Badges en Credly',
    },
    footer: {
      status: 'AdalBMdev · Profile Active & Systems Online',
      builtWith: 'Diseñado y construido con React + TypeScript.',
      backToTop: 'Volver arriba',
    },
  },
  en: {
    meta: {
      title: 'Adalberto Banks · Backend & Automation Engineer',
      description:
        'Professional portfolio of Adalberto Banks Mendoza, specialized in .NET Backend development, C#, Python, SQL Server, process automation, and ETLs.',
    },
    nav: {
      certifications: 'Certifications',
      projects: 'Projects',
      experience: 'Experience',
      stack: 'Stack',
      education: 'Education',
      contact: 'Contact',
    },
    common: {
      skipToContent: 'Skip to content',
      viewProjects: 'View Projects',
      downloadCv: 'Download CV',
      openRepository: 'View Repository',
      viewAllRepositories: 'Explore Repositories on GitHub',
      current: 'Present',
      viewBadge: 'View Credential',
      verifiedCredly: 'Verified on Credly',
      closeModal: 'Close [ESC]',
      inspectProject: 'Inspect Project',
    },
    hero: {
      intro: "Hi, I'm Adalberto Banks Mendoza.",
      headline: 'I build backend architectures and automate mission-critical processes.',
      role: 'Software Development Technician · Backend & Automation Engineer',
      summary:
        'Backend developer with experience in process automation, quality assurance, and application deployment. Proficient in .NET, C#, Python, and SQL Server using clean architecture principles.',
      statusLabel: 'Current Status',
      statusValue: 'Application Development Engineer · Helados BON',
    },
    certifications: {
      eyebrow: '01 / badges & credentials',
      title: 'Backed Professional Certifications.',
      intro:
        'Official accredited badges validated on global platforms supporting my competencies in Cloud, agile practices, and software engineering.',
      viewAllCredly: 'View complete Credly profile',
    },
    projects: {
      eyebrow: '02 / selected work',
      title: 'Systems built with precision and clear responsibility.',
      intro:
        'Click on any project to launch the interactive terminal console with architecture, screenshots, and technical specs.',
      clickPrompt: 'Click on a row to open technical inspection',
      items: [
        {
          index: '01',
          domain: 'smart-city / iot',
          title: 'Ozama Smart Place',
          subtitle: 'Digital Urban Hub & 3D Digital Twin for the Ozama Region',
          description:
            'Digital Urban Hub developed during the National CREARD Hackathon to manage, visualize, and act on the urban environment in real-time (transit, services, georeferenced reports, and 3D Digital Twin).',
          longDescription:
            'During the recent National Hackathon organized by the Ministry of Youth (CREARD), together with my team, I developed Ozama Smart Place: a Digital Urban Hub centered on the Ozama Region, home to over 35% of the Dominican population.\n\n' +
            'A Digital Urban Hub allowing citizens and public institutions to manage, visualize, and interact with their urban environment in real-time.\n\n' +
            'Key Citizen Features:\n' +
            '• Multimodal routing: Metro, OMSA buses, transit corridors, and walking.\n' +
            '• Real-time Metro congestion monitoring and bus arrival tracking.\n' +
            '• Report urban incidents (blackouts, trash, potholes, water leaks) with photos and geolocation.\n' +
            '• Single-app access to municipal public services.\n\n' +
            'For Public Agencies (INTRANT, MOPC, CAASD, EDE, ADN):\n' +
            '• Administrative dashboard with georeferenced citizen reports.\n' +
            '• Incident heatmaps.\n' +
            '• 3D Urban Digital Twin to simulate scenarios (transit, water, energy, waste, and security).\n\n' +
            'For Phase 1, the 3D Digital Twin was developed using InfraWorks, simulating the Camino Juan López & Amaury Villalba intersection as a pilot zone.',
          image: '/images/projects/ozama_smart_place/cover.png',
          gallery: [
            '/images/projects/ozama_smart_place/cover.png',
            '/images/projects/ozama_smart_place/5.png',
            '/images/projects/ozama_smart_place/6.png',
            '/images/projects/ozama_smart_place/7.png',
            '/images/projects/ozama_smart_place/8.png',
            '/images/projects/ozama_smart_place/9.png',
            '/images/projects/ozama_smart_place/10.png',
            '/images/projects/ozama_smart_place/11.png',
          ],
          features: [
            'Real-time Digital Urban Hub for the Ozama Region (35%+ population).',
            'Multimodal routing combining Metro, OMSA buses, corridors, and walking.',
            '3D Urban Digital Twin built with InfraWorks (Pilot Zone: Camino Juan López & Amaury Villalba).',
            'Georeferenced citizen reporting with incident heatmaps for INTRANT, MOPC, CAASD, EDE, and ADN.',
            'Interactive simulation of transit, energy, water distribution, and solid waste.',
            'Official interactive prototypes in Vercel Web App, Admin Figma, and Mobile User Figma.',
          ],
          technologies: [
            { name: 'React / Next.js', color: '#61DAFB' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: 'InfraWorks 3D', color: '#0696D7' },
            { name: 'Figma', color: '#F24E1E' },
            { name: 'Tailwind CSS', color: '#38BDF8' },
          ],
          typeIcon: 'globe',
          liveUrl: 'https://ozama-smart-place-kc5z.vercel.app/',
          figmaAdminUrl:
            'https://www.figma.com/proto/7oWuX4G8TFo2EcpCKv616m/OSP-Administrativo?page-id=0%3A1&node-id=43-2932&p=f&viewport=223%2C590%2C0.18&t=dy1rDwW1mrBbbMki-1&scaling=min-zoom&content-scaling=fixed&starting-point-node-id=43%3A2932',
          figmaMobileUrl:
            'https://www.figma.com/proto/kV4m56YdAbaV6s1jjFLouQ/OSP-Mobile?page-id=0%3A1&node-id=3-3742&p=f&viewport=-3014%2C180%2C0.7&t=I0aKMIIHgubRgmB9-1&scaling=scale-down&content-scaling=fixed&starting-point-node-id=3%3A14&show-proto-sidebar=1',
        },
        {
          index: '02',
          domain: 'fintech / mobile',
          title: 'Bankash',
          subtitle: 'Personal Finance Management & Automatic Notifications',
          description:
            'Mobile app to manage personal finances. Consolidates bank accounts, cards, and transactions in one place, automatically importing transactions from email notifications.',
          longDescription:
            'Bankash is the mobile app for managing personal finances. It brings together bank accounts, cards, and transactions in one place, automatically importing transactions from email notifications.\n\n' +
            'It allows you to categorize expenses, create budgets, check reports, and visualize financial habits. It also offers groups to share specific accounts and transactions with family members or others, maintaining clear boundaries on shared information.',
          image: '/images/projects/bankash/bankash_5.jpg',
          gallery: [
            '/images/projects/bankash/bankash_5.jpg',
            '/images/projects/bankash/bankash_1.jpg',
            '/images/projects/bankash/bankash_6.jpg',
            '/images/projects/bankash/bankash_2.jpg',
            '/images/projects/bankash/bankash_3.jpg',
            '/images/projects/bankash/bankash_4.jpg',
          ],
          features: [
            'Automatic transaction import from emails and notifications.',
            'Consolidation of bank accounts, cards, and transactions in one place.',
            'Smart expense categorization, budgets, and financial habits tracking.',
            'Shared groups for family finance management with privacy boundaries.',
            'Real-time budget monitoring and spending control.',
          ],
          technologies: [
            { name: 'React Native', color: '#61DAFB' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: '.NET C#', color: '#512BD4' },
            { name: 'SQL Server', color: '#CC292B' },
            { name: 'Email Parsing API', color: '#10B981' },
          ],
          typeIcon: 'gear',
          layout: 'mobile',
          liveUrl: 'https://halloom.xyz',
        },
        {
          index: '03',
          domain: 'health / wellness',
          title: 'MeStats',
          subtitle: 'Personal Tracking, Health, Routines & Renpho Bluetooth Connection',
          description:
            'Personal tracking app focused on health and wellness. Records weight, body composition, progress photos, workouts, and connects to Renpho scales via Bluetooth.',
          longDescription:
            'MeStats is a personal tracking app focused on health and wellness. It allows you to record weight, body composition and measurements, set goals, visualize progress with photos and statistics, manage profiles, and connect to Renpho scales via Bluetooth.\n\n' +
            'It also includes tools to create gym routines, log workouts, and track daily habits. It works even offline, saving data locally and syncing securely with your account when internet connectivity is restored.',
          image: '/images/projects/mestats/mestats_8.jpg',
          gallery: [
            '/images/projects/mestats/mestats_8.jpg',
            '/images/projects/mestats/mestats_6.jpg',
            '/images/projects/mestats/mestats_5.jpg',
            '/images/projects/mestats/mestats_4.jpg',
            '/images/projects/mestats/mestats_7.jpg',
            '/images/projects/mestats/mestats_1.jpg',
            '/images/projects/mestats/mestats_2.jpg',
            '/images/projects/mestats/mestats_3.jpg',
          ],
          features: [
            'Real-time Bluetooth connection with Renpho smart scales.',
            'Body composition tracking (weight, fat percentage, muscle) and measurements.',
            'Physical progress tracking with photo gallery and statistical charts.',
            'Gym routine creator, workout logging, and daily habit tracking.',
            'Offline-First operation with secure cloud sync on reconnection.',
          ],
          technologies: [
            { name: 'React Native', color: '#61DAFB' },
            { name: 'Bluetooth LE', color: '#0082FC' },
            { name: 'TypeScript', color: '#3178C6' },
            { name: 'Offline-First Sync', color: '#F59E0B' },
            { name: 'Python Analytics', color: '#3572A5' },
          ],
          typeIcon: 'repo',
          layout: 'mobile',
          liveUrl: 'https://mestats.halloom.xyz',
        },
      ],
    },
    experience: {
      eyebrow: '03 / work experience',
      title: 'Experience focused on efficiency and quality.',
      intro:
        'A path built on optimizing processes, eliminating manual work, and delivering maintainable code.',
      items: [
        {
          period: 'JAN 2026 — PRESENT',
          role: 'Application & Analytics Development Engineer',
          company: 'Helados BON',
          active: true,
          summary:
            'Leading internal process automation and operational data analytics.',
          achievements: [
            'Development of low-code applications using Google AppScript to streamline departmental workflows.',
            'Development of background services and ETL pipelines for inter-platform data processing.',
            'Implementation of executive reporting systems for various business units.',
          ],
        },
        {
          period: 'OCT 2024 — JAN 2026',
          role: 'Applications Developer',
          company: 'INTEC',
          summary:
            'Building high-availability backend architecture and reporting solutions.',
          achievements: [
            '.NET backend development using clean architecture, SOLID principles, and design patterns.',
            'Complex reporting development using SQL Server and SQL Server Reporting Services (SSRS).',
            'Implementation of systems eliminating manual tasks and automated IIS deployments.',
          ],
        },
        {
          period: 'FEB 2024 — OCT 2024',
          role: 'QA & FrontEnd Analyst',
          company: 'Ezzynetworks',
          summary:
            'Test automation, mass web scraping, and website maintenance.',
          achievements: [
            'Process automation with Python and Selenium (dynamic scraping, scheduled publishing, data extraction).',
            'Manual/E2E testing execution and strict bug tracking using Jira.',
            'Development and maintenance of corporate WordPress websites.',
          ],
        },
        {
          period: 'NOV 2023 — FEB 2024',
          role: 'BackEnd Developer & Tester',
          company: 'Nelmix',
          summary:
            'REST API development, business logic, and unit testing supporting QA.',
          achievements: [
            'API and business logic development in .NET and Entity Framework.',
            'Unit test execution and QA support.',
            'Technical documentation and backend codebase maintenance.',
          ],
        },
      ],
    },
    capabilities: {
      eyebrow: '04 / technical stack',
      title: 'Applied tools and technologies.',
      intro:
        'Technical domain focused on solid architecture, relational data, and automation.',
      supportingLabel: 'Core methodologies & competencies',
      supporting:
        'Clean Architecture, Design Patterns, SOLID Principles, Agile (Scrum), ETLs, SSRS Reporting, Web Scraping, and Quality Assurance.',
    },
    highlights: {
      eyebrow: '05 / press & contributions',
      title: 'Key achievements and technical outreach.',
      intro:
        'Notable experiences in technical training and press engagement.',
      items: [
        {
          title: 'Listín Diario Journalists Receive Artificial Intelligence Training from ITLA',
          description:
            'Specialized AI technical workshop delivered to the Listín Diario newsroom and national press representatives from El Día, El Nacional, and Hoy.',
          image: '/images/highlights/listin_diario_ia.jpg',
          links: [
            {
              label: 'Read Listín Diario Article',
              url: 'https://listindiario.com/la-republica/20231115/periodistas-listin-diario-reciben-capacitacion-itla-inteligencia-artificial_782702.html',
            },
            {
              label: 'View Official ITLA Instagram Post',
              url: 'https://www.instagram.com/p/CzrRFz5LORB/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA%3D%3D',
            },
          ],
        },
        {
          title: 'Presidency Backs Youth Innovation in Smart Cities & Urban Mobility Hackathon',
          description:
            'Presentation and technical defense of the selected technology solution in the Smart Cities Hackathon, featured on national press front pages with video demonstration.',
          image: '/images/highlights/hackathon_diariolibre.jpg',
          video: '/videos/hackathon_presentation.mp4',
          links: [
            {
              label: 'Read El Nuevo Diario News Feature',
              url: 'https://elnuevodiario.com.do/abinader-respalda-creatividad-juvenil-en-hackathon-de-ciudades-inteligentes-y-movilidad-urbana/',
            },
            {
              label: 'Read Diario Libre Cover Story',
              url: 'https://www.diariolibre.com/actualidad/educacion/2025/08/23/hackathon-presentan-proyectos-para-lograr-una-ciudad-inteligente/3222322',
            },
          ],
        },
      ],
    },
    education: {
      eyebrow: '06 / education',
      title: 'Continuous academic background.',
      items: [
        {
          period: 'Sept 2024 — Present',
          degree: 'Computer Technologies Engineering',
          school: 'UNIBE (Universidad Iberoamericana)',
          status: 'In Progress',
          logo: '/images/education/unibe_logo.png',
          skills: ['Software Architecture', 'Databases', 'Algorithms'],
        },
        {
          period: 'Jan 2022 — April 2024',
          degree: 'Software Development Technologist',
          school: 'ITLA (Instituto Tecnológico de Las Américas)',
          status: 'Graduated',
          logo: '/images/education/itla_logo.png',
          skills: ['Multiplatform Development', 'C# & .NET', 'OOP'],
        },
        {
          period: 'Sept 2016 — Oct 2021',
          degree: 'High School Diploma in Modern Languages',
          school: 'CENSFE',
          status: 'Graduated',
          skills: ['Humanities', 'Modern Languages'],
        },
      ],
    },
    contact: {
      eyebrow: '07 / contact',
      title: 'Have a backend project or automation requirement?',
      body:
        'I am open to discussing backend engineering opportunities, data integrations, system automation, or technical collaboration.',
      emailLabel: 'Email Address',
      githubLabel: 'GitHub Profile',
      linkedinLabel: 'LinkedIn Profile',
      credlyLabel: 'Credly Badges',
    },
    footer: {
      status: 'AdalBMdev · Profile Active & Systems Online',
      builtWith: 'Designed and built with React + TypeScript.',
      backToTop: 'Back to top',
    },
  },
}
