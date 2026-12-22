/*
 * The site in Spanish (at the root) and English (under /en/). The fixed texts are here; each project's,
 * in both languages, are in projects.ts.
 */
export type Lang = 'es' | 'en';

/** Paths of the same page in each language (without the leading slash) */
export type Alternates = Record<Lang, string>;

export const site = { url: 'https://games.dgonmej.com/', lang: 'es' as Lang, author: 'Diego González' };

export const languageNames: Record<Lang, string> = { es: 'Español', en: 'English' };
export const ogLocales: Record<Lang, string> = { es: 'es_ES', en: 'en_GB' };

export const homePath: Alternates = { es: '', en: 'en/' };
/** The legal page is the shared one on dgonmej.com */
export const legalUrl: Record<Lang, string> = { es: 'https://dgonmej.com/legal/', en: 'https://dgonmej.com/en/legal/' };

export const ui = {
  es: {
    home: 'inicio',
    title: 'Juegos y prototipos de 2018, rehechos',
    description: 'Ocho juegos y prototipos web que Diego González hizo entre 2017 y 2018, rehechos uno a uno en 2026 sin jQuery ni Bootstrap.',
    heading: 'Ocho proyectos de cuando empezaba, otra vez desde cero',
    lead: 'Los hice entre diciembre de 2017 y marzo de 2018, casi todos con jQuery y mucha sombra en los textos. En 2026 los he rehecho uno a uno. Los originales siguen en línea, para que se note la diferencia.',
    progress: (done: number, total: number) => (done === 0 ? 'Cada pieza es un proyecto y se rellena al rehacerlo.' : `Cada pieza es un proyecto: ${done} de ${total} rehechos.`),
    projects: 'Los proyectos',
    allProjects: 'Todos los proyectos',
    status: { pending: 'Por rehacer', done: 'Rehecho' },
    compare: 'Antes y ahora',
    playYear: (year: string) => `Jugar a la de ${year}`,
    openYear: (year: string) => `Abrir la de ${year}`,
    compareAlt: (name: string, year: string) => `${name} en ${year}`,
    original: 'Abrir el original',
    originalBroken: 'Ver el original averiado',
    code: 'Código del original',
    madeThen: 'Con qué se hizo',
    was: 'Qué era',
    keeps: 'Qué se queda',
    changes: 'Qué cambia',
    imageAlt: (name: string) => `Captura de la versión original de ${name}`,
    caption: (date: string) => `Así era en ${date}.`,
    next: 'Siguiente',
    previous: 'Anterior',
    pager: 'Otros proyectos',
    madeWith: 'Hecho con',
    love: 'amor',
    by: 'por',
    legal: 'Legal y privacidad',
    toTop: 'Volver arriba',
    ogTitle: 'Ocho proyectos, otra vez',
    ogSub: 'Juegos y prototipos de 2018, rehechos uno a uno',
  },
  en: {
    home: 'home',
    title: 'Games and prototypes from 2018, rebuilt',
    description: 'Eight web games and prototypes that Diego González made between 2017 and 2018, rebuilt one by one in 2026 without jQuery or Bootstrap.',
    heading: 'Eight projects from when I was starting out, from scratch again',
    lead: 'I made them between December 2017 and March 2018, most of them with jQuery and a lot of text shadow. In 2026 I rebuilt them one by one. The originals are still online, so you can see the difference.',
    progress: (done: number, total: number) => (done === 0 ? 'Each piece is a project, filled in once it’s rebuilt.' : `Each piece is a project: ${done} of ${total} rebuilt.`),
    projects: 'The projects',
    allProjects: 'All projects',
    status: { pending: 'To be rebuilt', done: 'Rebuilt' },
    compare: 'Then and now',
    playYear: (year: string) => `Play the ${year} one`,
    openYear: (year: string) => `Open the ${year} one`,
    compareAlt: (name: string, year: string) => `${name} in ${year}`,
    original: 'Open the original',
    originalBroken: 'See the broken original',
    code: 'Original code',
    madeThen: 'What it was made with',
    was: 'What it was',
    keeps: 'What stays',
    changes: 'What changes',
    imageAlt: (name: string) => `Screenshot of the original version of ${name}`,
    caption: (date: string) => `What it looked like in ${date}. The original is in Spanish.`,
    next: 'Next',
    previous: 'Previous',
    pager: 'Other projects',
    madeWith: 'Made with',
    love: 'love',
    by: 'by',
    legal: 'Legal and privacy',
    toTop: 'Back to top',
    ogTitle: 'Eight projects, once again',
    ogSub: 'Games and prototypes from 2018, rebuilt one by one',
  },
} satisfies Record<Lang, unknown>;
