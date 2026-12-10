import type { SiteConfig } from '@/types/portfolio';

export const siteConfig: SiteConfig = {
  title: 'Vipul Adlak — Portfolio',
  description:
    'Portfolio of Vipul Adlak — Computer Science graduate building full-stack web applications, REST APIs, and interactive software experiences.',
  brandMark: 'VA',
  studioLabel: 'PORTFOLIO',
  resume: {
    available: true,
    url: null, // Set to '/Vipul_Adlak_Resume.pdf' when a static PDF is placed in public/
    fileName: 'Vipul_Adlak_Resume.pdf',
    fallbackNote:
      'A direct PDF download is not attached in this build yet. Below is the verified summary from Vipul Adlak’s résumé — or you can request the PDF directly via email.',
  },
};
