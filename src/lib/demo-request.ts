// The "Book a demo" request: one set of rules, used by the form and the API route.

import { teamSizes } from './site';

export interface DemoRequest {
  name: string;
  email: string;
  company: string;
  size: string;
  industry: string;
  message: string;
}

export const OTHER_INDUSTRY = 'Something else';
export const industryOptions = [
  'Engineering & architecture',
  'Software & IT',
  'Consulting & finance',
  'Agencies & creative',
  'Legal & accounting',
  OTHER_INDUSTRY,
];
export const MESSAGE_MAX = 1000;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Checks a request body; returns the clean request or a message per field that needs fixing. */
export function parseDemoRequest(body: unknown): { request: DemoRequest } | { errors: Partial<Record<keyof DemoRequest, string>> } {
  const b = (body ?? {}) as Record<string, unknown>;
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  // Single-line fields never carry line breaks (they end up in email headers).
  const line = (v: unknown, max: number) => text(typeof v === 'string' ? v.replace(/[\r\n\t]+/g, ' ') : v, max);
  const request: DemoRequest = {
    name: line(b.name, 120),
    email: line(b.email, 200),
    company: line(b.company, 160),
    size: line(b.size, 60),
    industry: line(b.industry, 80),
    message: text(b.message, MESSAGE_MAX),
  };
  const errors: Partial<Record<keyof DemoRequest, string>> = {};
  if (!request.name) errors.name = 'Enter your name.';
  if (!EMAIL_RE.test(request.email)) errors.email = 'Enter a work email address, like name@company.com.';
  if (!request.company) errors.company = 'Enter your company’s name.';
  if (!(teamSizes as readonly string[]).includes(request.size)) errors.size = 'Choose your team size.';
  if (!industryOptions.includes(request.industry)) errors.industry = 'Choose your industry.';
  return Object.keys(errors).length > 0 ? { errors } : { request };
}

/** The email the team receives. Plain text, so it reads well in any inbox. */
export function demoEmailText(r: DemoRequest): string {
  return [
    `New demo request from the WorkPulse site`,
    ``,
    `Name: ${r.name}`,
    `Email: ${r.email}`,
    `Company: ${r.company}`,
    `Team size: ${r.size}`,
    `Industry: ${r.industry}`,
    ``,
    r.message ? `Message:\n${r.message}` : 'No message.',
  ].join('\n');
}
