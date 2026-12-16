// Site-wide settings. Contact details come from environment variables so nothing private lives in git.

export const site = {
  name: 'WorkPulse',
  company: 'ValGrow Labs',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://workpulse.example.com',
  title: 'WorkPulse: project hours and timesheets, without the timers',
  description:
    'WorkPulse turns the files, folders, apps and meetings your team already works in into accurate project hours and weekly timesheets. Nobody starts a timer.',
  /** Shown when the demo form can't send by itself: the visitor emails this address instead. */
  demoEmail: process.env.NEXT_PUBLIC_DEMO_EMAIL || '',
};

export const navLinks = [
  { label: 'Intro', href: '#top' },
  { label: 'How it works', href: '#how' },
  { label: 'Under the hood', href: '#inside' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'Rollout', href: '#rollout' },
] as const;

export const teamSizes = ['1-25 people', '26-100 people', '101-500 people', 'More than 500 people'] as const;
