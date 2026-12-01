import type React from "react";
import { Calendar, Code, FileText, UserCheck, Trophy, Globe } from "lucide-react";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";
import type { Step } from "@/components/ui/how-it-works";
import type { VerticalTimelinePhase } from "@/components/ui/vertical-timeline";

export type { TimelineItem, Step, VerticalTimelinePhase };

export interface HackathonMilestone {
  id: string;
  stepNumber: string;
  phase: string;
  tag: string;
  title: string;
  date: string;
  scheduleBadge: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  statusLabel: string;
  description: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}

// Master Hackathon Milestone Roadmap for DataXscape 2.0
export const TIMELINE_MILESTONES: HackathonMilestone[] = [
  {
    id: "step-1",
    stepNumber: "01",
    phase: "PHASE 01",
    tag: "REGISTRATION",
    title: "Registration Opens",
    date: "Nov 30, 2026",
    scheduleBadge: "Starts Nov 30",
    status: "in-progress",
    statusLabel: "Registration Live",
    description: "Online registration opens on November 30 for innovators and engineering students across all colleges to form squads and register on the official portal.",
    highlights: [
      "Registration Begins: Nov 30, 2026",
      "Team Size: 3 to 4 Members",
      "Free Registration for Shortlisted Teams",
    ],
    icon: Calendar,
  },
  {
    id: "step-2",
    stepNumber: "02",
    phase: "PHASE 02",
    tag: "PRELIMINARY ROUND",
    title: "Prelims Evaluation",
    date: "Dec 15, 2026",
    scheduleBadge: "Prelims • Dec 15",
    status: "upcoming",
    statusLabel: "Screening Round",
    description: "Preliminary round takes place on December 15. Academic and industry mentors evaluate team abstracts, problem domain choices, and technical feasibility.",
    highlights: [
      "Preliminary Round Date: Dec 15, 2026",
      "AI & Data Science Domain Track Reviews",
      "Architecture & Idea Feasibility Screening",
    ],
    icon: FileText,
  },
  {
    id: "step-3",
    stepNumber: "03",
    phase: "PHASE 03",
    tag: "FINALIST SELECTION",
    title: "Shortlisted Teams",
    date: "Dec 18, 2026",
    scheduleBadge: "Results • Dec 18",
    status: "upcoming",
    statusLabel: "Finalist Announcement",
    description: "Official list of shortlisted finalist squads is published on December 18 along with confirmed domain tracks and orientation briefing kits.",
    highlights: [
      "Shortlist Announcement: Dec 18, 2026",
      "Official Finalist Roster Published",
      "Orientation & Finale Briefing Kits",
    ],
    icon: UserCheck,
  },
  {
    id: "step-4",
    stepNumber: "04",
    phase: "PHASE 04",
    tag: "THE 24-HOUR SPRINT",
    title: "24-Hour Hackathon Kick-off",
    date: "Jan 19, 2027",
    scheduleBadge: "24-Hour Non-Stop Hack",
    status: "upcoming",
    statusLabel: "Main Event",
    description: "Grand on-campus inauguration, opening keynotes by tech partners, followed by the non-stop 24-hour building marathon at Panimalar Engineering College.",
    highlights: [
      "24-Hour Continuous Coding Marathon",
      "Dedicated High-Speed Wi-Fi & Power Desks",
      "Midnight Mentorship Checkpoints & Refreshments",
    ],
    icon: Code,
  },
  {
    id: "step-5",
    stepNumber: "05",
    phase: "PHASE 05",
    tag: "VALEDICTORY & HONORS",
    title: "Grand Finale & Prize Ceremony",
    date: "Jan 20, 2027",
    scheduleBadge: "Closing Gala",
    status: "upcoming",
    statusLabel: "Champions Crowned",
    description: "Live prototype demos before an elite industry jury, followed by the felicitation ceremony and distribution of the ₹1,50,000+ prize pool.",
    highlights: [
      "₹1,50,000+ Total Cash Prize Pool",
      "Exclusive Trophy Honors & Merit Certificates",
      "Internship & Incubation Opportunities",
    ],
    icon: Trophy,
  },
];

// Vertical Scroll-Reactive Timeline Data (Matches Event Timeline Vertical layout)
export const VERTICAL_TIMELINE_DATA: VerticalTimelinePhase[] = [
  {
    id: "phase-1",
    when: "Nov 30 – Dec 14",
    title: "Registration",
    summary: "Form a squad of 3 to 4 innovators and register your team on the official portal.",
    icon: UserCheck,
    schedule: [
      { time: "30 Nov", label: "Registration opens on the portal" },
      { time: "10 Dec", label: "Domain & problem statement lock-in" },
      { time: "14 Dec", label: "Registration & team edits close" },
    ],
  },
  {
    id: "phase-2",
    when: "Dec 15",
    title: "Prelims Round",
    summary: "Preliminary screening and idea evaluation by academic & industry mentors.",
    icon: Globe,
    schedule: [
      { time: "9:00 AM", label: "Preliminary abstract & deck review" },
      { time: "1:30 PM", label: "Architecture & feasibility evaluation" },
      { time: "5:00 PM", label: "Jury moderation & scoring" },
    ],
  },
  {
    id: "phase-3",
    when: "Dec 18",
    title: "Shortlisted Teams",
    summary: "Official finalist squads are announced along with confirmed tracks and briefing kits.",
    icon: FileText,
    schedule: [
      { time: "Dec 18", label: "Shortlisted finalist teams announced" },
      { time: "Dec 19", label: "Orientation & rules briefing kit released" },
      { time: "Dec 22", label: "Finalist RSVP & campus pass confirmation" },
    ],
  },
  {
    id: "phase-4",
    when: "Jan 19, 2027 · 9:00 AM",
    title: "24-Hour Kick-off",
    summary: "The clock starts at Panimalar Engineering College. Build, test, and ship before it stops.",
    icon: Code,
    schedule: [
      { time: "9:00 AM", label: "Opening keynote & inauguration" },
      { time: "10:00 AM", label: "24-hour coding marathon begins" },
      { time: "2:00 AM", label: "Midnight mentor checkpoint" },
      { time: "9:00 AM", label: "Code freeze & final submission" },
    ],
  },
  {
    id: "phase-5",
    when: "Jan 20, 2027 · 5:00 PM",
    title: "Grand Finale",
    summary: "Live demos before industry judges and the awards ceremony for the ₹1,50,000+ prize pool.",
    icon: Trophy,
    isFinale: true,
    schedule: [
      { time: "10:00 AM", label: "Live prototype demos & jury evaluation" },
      { time: "5:00 PM", label: "Finalist stage presentations" },
      { time: "6:30 PM", label: "Awards ceremony & prize distribution" },
    ],
  },
];

// Steps for the HowItWorks Roadmap Component
export const HOW_IT_WORKS_STEPS: Step[] = [
  {
    title: "Registration Opens",
    date: "NOV 30",
    description:
      "Registration begins on Nov 30. Form a squad of 3 to 4 innovators and submit your team details on the official portal.",
    colorTheme: "blue",
    colors: {
      bg: "bg-cyan-50 dark:bg-cyan-500/10",
      text: "text-cyan-600 dark:text-cyan-400",
      border: "border-cyan-100 dark:border-cyan-500/25",
    },
  },
  {
    title: "Prelims Round",
    date: "DEC 15",
    description:
      "Preliminary screening takes place on Dec 15. Present your problem statement, data pipeline, and solution architecture to the jury.",
    colorTheme: "blue",
  },
  {
    title: "Shortlisted Teams",
    date: "DEC 18",
    description:
      "Shortlisted finalist teams are announced on Dec 18 along with confirmed domain tracks and finale onboarding details.",
    colorTheme: "purple",
  },
  {
    title: "24-Hour Kick-off",
    date: "JAN 19, 2027",
    description:
      "Grand on-campus inauguration at Panimalar Engineering College followed by 24 hours of non-stop building and mentorship.",
    colorTheme: "blue",
    colors: {
      bg: "bg-cyan-50 dark:bg-cyan-500/10",
      text: "text-cyan-600 dark:text-cyan-400",
      border: "border-cyan-100 dark:border-cyan-500/25",
    },
  },
  {
    title: "Grand Finale & Awards",
    date: "JAN 20, 2027",
    description:
      "Live prototype demos, final jury evaluation, and the closing ceremony awarding the ₹1,50,000+ prize pool and honors.",
    colorTheme: "orange",
  },
];

// Radial Orbital Timeline Data (Kept synchronized with updated dates)
export const RADIAL_TIMELINE_DATA: TimelineItem[] = [
  {
    id: 1,
    title: "Registration Opens",
    date: "Nov 30, 2026",
    content: "Registration opens on Nov 30. Sign up as a squad on the portal to reserve your spot for DataXscape 2.0.",
    category: "Registration",
    icon: Calendar,
    relatedIds: [2],
    status: "in-progress",
    energy: 100,
  },
  {
    id: 2,
    title: "Prelims Round",
    date: "Dec 15, 2026",
    content: "Preliminary evaluation round on Dec 15 where technical abstracts and domain solutions are reviewed by mentors.",
    category: "Prelims",
    icon: FileText,
    relatedIds: [1, 3],
    status: "pending",
    energy: 85,
  },
  {
    id: 3,
    title: "Shortlisted Teams",
    date: "Dec 18, 2026",
    content: "Shortlisted finalist teams and problem domain assignments are announced on Dec 18 by the jury.",
    category: "Selection",
    icon: UserCheck,
    relatedIds: [2, 4],
    status: "pending",
    energy: 70,
  },
  {
    id: 4,
    title: "24-Hour Kick-off",
    date: "Jan 19, 2027",
    content: "Grand inauguration, orientation by tech partners, and the non-stop 24-hour building marathon starts.",
    category: "Sprint",
    icon: Code,
    relatedIds: [3, 5],
    status: "pending",
    energy: 50,
  },
  {
    id: 5,
    title: "Grand Finale",
    date: "Jan 20, 2027",
    content: "Live demo evaluations, closing ceremony, ₹1,50,000+ prize distribution, and felicitation of champion innovators.",
    category: "Awards",
    icon: Trophy,
    relatedIds: [4],
    status: "pending",
    energy: 25,
  },
];

// Fallback legacy list
export const TIMELINE_DATA = [
  {
    id: 'step-1',
    phase: 'Nov 30',
    title: 'Registration Opens',
    description: 'Registration begins on Nov 30. Form your team and secure your spot.',
    icon: 'badge',
    align: 'left',
  },
  {
    id: 'step-2',
    phase: 'Dec 15',
    title: 'Prelims Round',
    description: 'Preliminary evaluation and idea screening on Dec 15.',
    icon: 'calendar',
    align: 'right',
  },
  {
    id: 'step-3',
    phase: 'Dec 18',
    title: 'Shortlisted Teams',
    description: 'The official list of shortlisted teams will be announced on Dec 18.',
    icon: 'mic',
    align: 'left',
  },
  {
    id: 'step-4',
    phase: 'Jan 19, 2027',
    title: 'Hackathon Kick-off',
    description: 'Opening ceremony, keynotes, and the official start of the 24-hour hack.',
    icon: 'trophy',
    align: 'right',
  },
  {
    id: 'step-5',
    phase: 'Jan 20, 2027',
    title: 'Grand Finale & Winners',
    description: 'Live demos, judging, closing ceremony, and announcement of the hackathon winners.',
    icon: 'flag',
    align: 'left',
  },
];
