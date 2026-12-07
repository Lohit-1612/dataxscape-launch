import { Code, FileText, Globe, Trophy, UserCheck } from 'lucide-react';
import type { VerticalTimelinePhase } from '@/components/molecules/TimelineItem/VerticalTimeline';

export type { VerticalTimelinePhase };

export const VERTICAL_TIMELINE_DATA: VerticalTimelinePhase[] = [
  {
    id: 'phase-1',
    when: 'Nov 30 – Dec 14',
    title: 'Registration',
    summary: 'Form a squad of 3 to 4 innovators and register your team on the official portal.',
    icon: UserCheck,
    schedule: [
      { time: '30 Nov', label: 'Registration opens on the portal' },
      { time: '10 Dec', label: 'Domain & problem statement lock-in' },
      { time: '14 Dec', label: 'Registration & team edits close' },
    ],
  },
  {
    id: 'phase-2',
    when: 'Dec 15',
    title: 'Prelims Round',
    summary: 'Preliminary screening and idea evaluation by academic & industry mentors.',
    icon: Globe,
    schedule: [
      { time: '9:00 AM', label: 'Preliminary abstract & deck review' },
      { time: '1:30 PM', label: 'Architecture & feasibility evaluation' },
      { time: '5:00 PM', label: 'Jury moderation & scoring' },
    ],
  },
  {
    id: 'phase-3',
    when: 'Dec 18',
    title: 'Shortlisted Teams',
    summary: 'Official finalist squads are announced along with confirmed tracks and briefing kits.',
    icon: FileText,
    schedule: [
      { time: 'Dec 18', label: 'Shortlisted finalist teams announced' },
      { time: 'Dec 19', label: 'Orientation & rules briefing kit released' },
      { time: 'Dec 22', label: 'Finalist RSVP & campus pass confirmation' },
    ],
  },
  {
    id: 'phase-4',
    when: 'Jan 19, 2027 · 9:00 AM',
    title: '24-Hour Kick-off',
    summary: 'The clock starts at Panimalar Engineering College. Build, test, and ship before it stops.',
    icon: Code,
    schedule: [
      { time: '9:00 AM', label: 'Opening keynote & inauguration' },
      { time: '10:00 AM', label: '24-hour coding marathon begins' },
      { time: '2:00 AM', label: 'Midnight mentor checkpoint' },
      { time: '9:00 AM', label: 'Code freeze & final submission' },
    ],
  },
  {
    id: 'phase-5',
    when: 'Jan 20, 2027 · 5:00 PM',
    title: 'Grand Finale',
    summary: 'Live demos before industry judges and the awards ceremony for the ₹1,50,000+ prize pool.',
    icon: Trophy,
    isFinale: true,
    schedule: [
      { time: '10:00 AM', label: 'Live prototype demos & jury evaluation' },
      { time: '5:00 PM', label: 'Finalist stage presentations' },
      { time: '6:30 PM', label: 'Awards ceremony & prize distribution' },
    ],
  },
];
