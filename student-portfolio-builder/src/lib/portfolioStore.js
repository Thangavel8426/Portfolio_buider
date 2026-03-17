const STORAGE_KEY = 'spb:portfolio:v1';

function safeJsonParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function stripHtmlToText(html) {
  const s = String(html || '');
  return s
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/p\s*>/gi, '\n\n')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

export function getDefaultPortfolio() {
  return {
    name: 'Student',
    headline: 'Aspiring developer',
    aboutText:
      'I am a motivated developer passionate about building useful products and learning fast.',
    skillsCsv: 'React, Node.js, MongoDB, Express, JavaScript, HTML, CSS',
    socials: {
      github: '',
      linkedin: '',
    },
    contact: {
      email: '',
      phone: '',
    },
    profileImageDataUrl: '',
    theme: 'modern', // 'modern' | 'minimal'
    projects: [],
    updatedAt: Date.now(),
  };
}

export function loadPortfolio() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeJsonParse(raw) : null;
  if (!parsed || typeof parsed !== 'object') return getDefaultPortfolio();
  const base = {
    ...getDefaultPortfolio(),
    ...parsed,
    projects: Array.isArray(parsed.projects) ? parsed.projects : [],
  };
  // Back-compat: migrate old HTML fields from WYSIWYG
  if (!base.aboutText && parsed.aboutHtml) base.aboutText = stripHtmlToText(parsed.aboutHtml);
  base.projects = base.projects.map((p) => {
    const next = { ...p };
    if (!next.descriptionText && next.descriptionHtml) next.descriptionText = stripHtmlToText(next.descriptionHtml);
    return next;
  });
  return base;
}

export function savePortfolio(data) {
  const next = { ...data, updatedAt: Date.now() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function clearPortfolio() {
  localStorage.removeItem(STORAGE_KEY);
}

