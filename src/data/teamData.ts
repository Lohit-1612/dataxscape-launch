export type TeamCategory = 'ALL' | 'CORE' | 'TECH' | 'DESIGN' | 'OPERATIONS';

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  category: Exclude<TeamCategory, 'ALL'>;
  initials: string;
  image?: string;
  linkedin?: string;
  github?: string;
  email?: string;
}

export const TEAM_CATEGORIES: { key: TeamCategory; label: string }[] = [
  { key: 'ALL', label: 'All Members' },
  { key: 'CORE', label: 'Core Leads' },
  { key: 'TECH', label: 'Tech & AI' },
  { key: 'DESIGN', label: 'Design & Media' },
  { key: 'OPERATIONS', label: 'Operations' },
];

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-1',
    name: 'Hariharan S',
    role: 'Club President & Lead Organizer',
    department: 'Dept. of AI & DS',
    category: 'CORE',
    initials: 'HS',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
  },
  {
    id: 'team-2',
    name: 'Priyadharshini R',
    role: 'Vice President & Event Head',
    department: 'Dept. of AI & DS',
    category: 'CORE',
    initials: 'PR',
    linkedin: 'https://linkedin.com',
  },
  {
    id: 'team-3',
    name: 'Karthik Raja M',
    role: 'Technical & Platform Architect',
    department: 'Dept. of AI & DS',
    category: 'TECH',
    initials: 'KR',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
  },
  {
    id: 'team-4',
    name: 'Swetha K',
    role: 'AI/ML & Problem Track Lead',
    department: 'Dept. of AI & DS',
    category: 'TECH',
    initials: 'SK',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
  },
  {
    id: 'team-5',
    name: 'Vishal V',
    role: 'Creative & UI/UX Lead',
    department: 'Dept. of AI & DS',
    category: 'DESIGN',
    initials: 'VV',
    linkedin: 'https://linkedin.com',
  },
  {
    id: 'team-6',
    name: 'Ananya S',
    role: 'Media & Outreach Lead',
    department: 'Dept. of AI & DS',
    category: 'DESIGN',
    initials: 'AS',
    linkedin: 'https://linkedin.com',
  },
  {
    id: 'team-7',
    name: 'Praveen Kumar D',
    role: 'Sponsorship & Industry Relations',
    department: 'Dept. of AI & DS',
    category: 'OPERATIONS',
    initials: 'PK',
    linkedin: 'https://linkedin.com',
  },
  {
    id: 'team-8',
    name: 'Divya Bharathi N',
    role: 'Logistics & Hospitality Head',
    department: 'Dept. of AI & DS',
    category: 'OPERATIONS',
    initials: 'DB',
    linkedin: 'https://linkedin.com',
  },
];
