import type { Patron } from '@dataxscape/shared';
import { ASSETS } from '@/constants/assets';

export type { Patron };

export const PATRONS: Patron[] = [
  {
    name: 'Dr. P Chinnadurai',
    role: 'Secretary & Correspondent',
    image: ASSETS.images.patrons.chinnadurai,
  },
  {
    name: 'Dr. C SakthiKumar',
    role: 'Director',
    image: ASSETS.images.patrons.sakthikumar,
  },
  {
    name: 'Mrs. C Vijayarajeswari',
    role: 'Director',
    image: ASSETS.images.patrons.vijayarajeswari,
  },
  {
    name: 'Dr. Saranya Sree Sakthi Kumar',
    role: 'Director',
    image: ASSETS.images.patrons.saranya,
  },
];

export const CO_PATRONS: Patron[] = [
  {
    name: 'Dr. K. Mani',
    role: 'Principal',
    image: ASSETS.images.patrons.mani,
  },
  {
    name: 'Dr. S. Prasanna Devi',
    role: 'Chief Academic Officer',
    image: ASSETS.images.patrons.prasannadevi,
  },
];

export const CONVENER: Patron = {
  name: 'Dr. S. Malathi, M.E., Ph.D',
  role: 'Convener',
  image: ASSETS.images.patrons.malathi,
};
