// Site-wide settings. Contact details come from environment variables so nothing private lives in git.

export const site = {
  name: 'WorkPulse',
  company: 'ValGrow Labs',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://workpulse.example.com',
  title: 'WorkPulse: project hours and timesheets, without the timers',
  description:
    'WorkPulse turns the files, folders, apps and meetings your team already works in into accurate project hours and weekly timesheets. Nobody starts a timer.',
  /** "Book a demo" opens a WhatsApp chat with this number. */
  whatsapp: '+94 76 222 7770',
};

/** Every "Book a demo" button opens WhatsApp with this link. */
export const demoHref = `https://wa.me/94762227770?text=${encodeURIComponent("Hi, I'd like to book a WorkPulse demo.")}`;

export const navLinks = [
  { label: 'Intro', href: '#top' },
  { label: 'How it works', href: '#how' },
  { label: 'Under the hood', href: '#inside' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Rollout', href: '#rollout' },
] as const;
