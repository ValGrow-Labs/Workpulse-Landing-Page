/**
 * The rules WorkPulse uses to put work on a project, in the order they are checked, with made-up examples in plain
 * words. The first rule that fits names the project. Written for people who have never seen the product.
 */
export const RULES = [
  { name: 'The name of the meeting', example: '“Veron weekly review” in Teams' },
  { name: 'The folder the file is saved in', example: 'Any file in the Halden folder' },
  { name: 'The name of the file', example: '“Kestrel Tower pitch.pptx”' },
  { name: 'Client names you add', example: 'A letter that mentions Veron' },
  { name: 'What your team did before', example: 'Last week this folder was Kestrel Tower' },
  { name: 'The app itself', example: 'Outlook counts as Email & admin' },
] as const;

/** The made-up projects used across the page, from three different kinds of work. */
export const PROJECTS = {
  HAL: { name: 'Halden rebrand' },
  VRN: { name: 'Veron audit' },
  KTW: { name: 'Kestrel Tower' },
  ADMIN: { name: 'Email & admin' },
} as const;
