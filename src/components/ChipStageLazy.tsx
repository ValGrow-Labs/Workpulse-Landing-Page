'use client';

import dynamic from 'next/dynamic';

/** The 3D stage loads after the page's words, and never on the server. */
const ChipStage = dynamic(() => import('./ChipStage'), { ssr: false });

export default ChipStage;
