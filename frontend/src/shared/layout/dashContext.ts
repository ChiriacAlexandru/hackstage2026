import { createContext, useContext } from 'react';

/** Where the user is inside the dashboard: feeds the "02 / SECTION" eyebrow shown by PageHeader and the top bar. */
export interface DashSection { index: number; label: string; page: string; role: 'brand' | 'creator'; }
export const DashSectionContext = createContext<DashSection | null>(null);
export const useDashSection = () => useContext(DashSectionContext);
