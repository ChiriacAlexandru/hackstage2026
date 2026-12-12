import {
  AI_MATCHING_COST_CREDITS,
  AI_STATIC_COST_CREDITS,
  AI_VIDEO_COST_CREDITS,
  MESSAGE_COST_CREDITS,
  PLATFORM_COMMISSION_RATE,
} from './app';

/**
 * Prețuri și comisioane — SURSĂ UNICĂ pentru modulul Public (/pricing) și Brand Dashboard (/brand/credits).
 * Valori demonstrative pentru prototip.
 */
export interface CreditPackConfig {
  id: string;
  name: string;
  credits: number;
  bonus: number;
  priceRon: number;
  popular: boolean;
  note: string;
  description: string;
}

export const CREDIT_PACKS: CreditPackConfig[] = [
  {
    id: 'pack-s',
    name: 'Starter',
    credits: 50,
    bonus: 0,
    priceRon: 249,
    popular: false,
    note: 'Ideal pentru testare',
    description: 'Ideal pentru testare: ~10 conversații inițiate sau 3 reclame video AI.',
  },
  {
    id: 'pack-m',
    name: 'Growth',
    credits: 150,
    bonus: 20,
    priceRon: 690,
    popular: true,
    note: 'Cel mai ales de branduri active',
    description: 'Cel mai ales de branduri active: campanii recurente și generare AI.',
  },
  {
    id: 'pack-l',
    name: 'Scale',
    credits: 400,
    bonus: 80,
    priceRon: 1690,
    popular: false,
    note: 'Pentru echipe și agenții',
    description: 'Pentru echipe de marketing și agenții cu volum mare de reclame.',
  },
];

export const CREDIT_COSTS: Array<{ action: string; credits: number; note: string }> = [
  {
    action: 'Inițiere conversație cu un creator',
    credits: MESSAGE_COST_CREDITS,
    note: 'Plătit o singură dată per conversație; mesajele următoare sunt gratuite.',
  },
  {
    action: 'Generare reclamă video AI (9:16 sau 4:5)',
    credits: AI_VIDEO_COST_CREDITS,
    note: 'Necesită licență activă; reclama se trimite automat spre aprobarea creatorului.',
  },
  {
    action: 'Generare vizual static AI (1:1 sau banner)',
    credits: AI_STATIC_COST_CREDITS,
    note: 'Include marcaj automat „Generat cu AI”.',
  },
  {
    action: 'Re-analiză AI Matching pe brief nou',
    credits: AI_MATCHING_COST_CREDITS,
    note: 'Returnează explicații transparente ale potrivirii, fără garanții false.',
  },
  {
    action: 'Mesaj de follow-up după 7 zile fără răspuns',
    credits: 0,
    note: 'Dacă creatorul nu răspunde în 7 zile, creditele de inițiere se returnează automat.',
  },
];

export const COMMISSIONS = [
  {
    label: 'Colaborări clasice',
    value: `${PLATFORM_COMMISSION_RATE}%`,
    who: 'comision platformă din valoarea colaborării',
    detail: 'Plata e ținută în escrow până la livrare și aprobarea materialelor.',
  },
  {
    label: 'Licențiere imagine / voce (reclame AI)',
    value: `${PLATFORM_COMMISSION_RATE}%`,
    who: 'comision platformă din valoarea licenței',
    detail: 'Creatorul încasează 85% după semnarea consimțământului și aprobarea reclamelor.',
  },
  {
    label: 'Conversații plătite',
    value: `${PLATFORM_COMMISSION_RATE}%`,
    who: 'comision platformă din creditele de inițiere',
    detail: 'Restul ajunge în soldul creatorului pentru timpul acordat răspunsului.',
  },
];

export const CREATOR_PLAN = {
  price: 0,
  features: [
    'Profil public și analiză AI a conținutului și audienței',
    'Venit din conversații plătite de branduri',
    'Licențiere imagine și voce, opțională și revocabilă',
    'Categorii blocate și aprobare obligatorie pe fiecare reclamă',
  ],
};
