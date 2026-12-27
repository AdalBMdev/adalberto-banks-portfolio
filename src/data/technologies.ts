import type { IconType } from 'react-icons'
import {
  SiCss,
  SiDocker,
  SiDotnet,
  SiFigma,
  SiGit,
  SiGithub,
  SiGoogleappsscript,
  SiHtml5,
  SiJavascript,
  SiJira,
  SiLinux,
  SiMysql,
  SiPostman,
  SiPython,
  SiReact,
  SiSelenium,
  SiSharp,
  SiTailwindcss,
  SiTypescript,
  SiWordpress,
} from 'react-icons/si'
import { VscAzure, VscAzureDevops, VscBrowser, VscDatabase, VscGear, VscGraphLine, VscServerEnvironment, VscSymbolMethod, VscWand } from 'react-icons/vsc'

export type Technology = {
  name: string
  icon: IconType
  group: 'backend' | 'data' | 'delivery' | 'quality' | 'frontend'
}

export const technologies: Technology[] = [
  // 1. Backend, Languages & AI
  { name: 'C#', icon: SiSharp, group: 'backend' },
  { name: '.NET', icon: SiDotnet, group: 'backend' },
  { name: 'Python', icon: SiPython, group: 'backend' },
  { name: 'TypeScript', icon: SiTypescript, group: 'backend' },
  { name: 'LLMs & IA Generativa', icon: VscWand, group: 'backend' },
  { name: 'JavaScript', icon: SiJavascript, group: 'backend' },

  // 2. Data & Analytics
  { name: 'SQL Server', icon: VscDatabase, group: 'data' },
  { name: 'MySQL', icon: SiMysql, group: 'data' },
  { name: 'Power BI', icon: VscGraphLine, group: 'data' },
  { name: 'AppScript', icon: SiGoogleappsscript, group: 'data' },

  // 3. Quality Assurance & Automation Testing
  { name: 'Selenium', icon: SiSelenium, group: 'quality' },
  { name: 'Playwright', icon: VscBrowser, group: 'quality' },
  { name: 'Postman', icon: SiPostman, group: 'quality' },
  { name: 'Jira Software', icon: SiJira, group: 'quality' },

  // 4. Infrastructure, DevOps & Power Platform
  { name: 'Docker', icon: SiDocker, group: 'delivery' },
  { name: 'Azure DevOps', icon: VscAzureDevops, group: 'delivery' },
  { name: 'Azure Cloud', icon: VscAzure, group: 'delivery' },
  { name: 'IIS Server', icon: VscServerEnvironment, group: 'delivery' },
  { name: 'Power Automate', icon: VscGear, group: 'delivery' },
  { name: 'Power Apps', icon: VscSymbolMethod, group: 'delivery' },
  { name: 'Git', icon: SiGit, group: 'delivery' },
  { name: 'GitHub', icon: SiGithub, group: 'delivery' },
  { name: 'Linux', icon: SiLinux, group: 'delivery' },

  // 5. Frontend & UI/UX Design
  { name: 'React', icon: SiReact, group: 'frontend' },
  { name: 'React Native', icon: SiReact, group: 'frontend' },
  { name: 'Tailwind CSS', icon: SiTailwindcss, group: 'frontend' },
  { name: 'Figma', icon: SiFigma, group: 'frontend' },
  { name: 'HTML5', icon: SiHtml5, group: 'frontend' },
  { name: 'CSS3', icon: SiCss, group: 'frontend' },
  { name: 'WordPress', icon: SiWordpress, group: 'frontend' },
]
