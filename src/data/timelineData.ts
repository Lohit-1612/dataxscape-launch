import { Calendar, Code, FileText, UserCheck, Trophy, Sparkles, Clock, CheckCircle2, Zap } from "lucide-react";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";

export type { TimelineItem };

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
    date: "Portal Active",
    scheduleBadge: "Online Registration Open",
    status: "completed",
    statusLabel: "Phase Active",
    description: "Online registration opens for innovators and engineering students across all colleges to form teams and register on the official portal.",
    highlights: [
      "Free Registration for All Shortlisted Squads",
      "Team Size: 2 to 4 Members",
      "Inter-College Teams Fully Eligible",
    ],
    icon: Calendar,
  },
  {
    id: "step-2",
    stepNumber: "02",
    phase: "PHASE 02",
    tag: "SCRUTINY & SELECTION",
    title: "Idea Submission & Shortlisting",
    date: "Evaluation Round",
    scheduleBadge: "Jury Review Period",
    status: "completed",
    statusLabel: "Submissions Screened",
    description: "Academic & industry mentors evaluate registered teams, technical problem domain choices, and project abstracts to select finalist squads.",
    highlights: [
      "AI & Data Science Domain Track Assignments",
      "Official Finalist List Published",
      "Orientation & Rules Briefing Kits",
    ],
    icon: FileText,
  },
  {
    id: "step-3",
    stepNumber: "03",
    phase: "PHASE 03",
    tag: "THE 24-HOUR SPRINT",
    title: "24-Hour Hackathon Kick-off",
    date: "Main Event Flag-off",
    scheduleBadge: "24-Hour Non-Stop Hack",
    status: "in-progress",
    statusLabel: "Live Sprint Ahead",
    description: "Grand on-campus inauguration, opening keynotes by tech partners, followed by the non-stop 24-hour building marathon at Panimalar Engineering College.",
    highlights: [
      "24-Hour Continuous Coding Marathon",
      "Dedicated High-Speed Wi-Fi & Power Desks",
      "Midnight Mentorship Checkpoints & Refreshments",
    ],
    icon: Code,
  },
  {
    id: "step-4",
    stepNumber: "04",
    phase: "PHASE 04",
    tag: "EVALUATION ROUNDS",
    title: "Judging & Project Demos",
    date: "Demo Day",
    scheduleBadge: "Final Evaluations",
    status: "upcoming",
    statusLabel: "Jury Presentation",
    description: "Finalists pitch live interactive prototypes, present data architectures, and answer technical Q&A before an elite panel of industry judges.",
    highlights: [
      "Live Software & AI Model Demonstration",
      "Codebase & Scalability Verification",
      "Direct Jury Feedback & Scoring Rounds",
    ],
    icon: UserCheck,
  },
  {
    id: "step-5",
    stepNumber: "05",
    phase: "PHASE 05",
    tag: "VALEDICTORY & HONORS",
    title: "Grand Finale & Prize Ceremony",
    date: "Award Ceremony",
    scheduleBadge: "Closing Gala",
    status: "upcoming",
    statusLabel: "Champions Crowned",
    description: "Felicitation ceremony celebrating outstanding projects, distribution of the ₹1,50,000 cash prize pool, certificates, and trophy awards.",
    highlights: [
      "₹1,50,000 Total Cash Prize Pool",
      "Exclusive Trophy Honors & Merit Certificates",
      "Internship & Incubation Opportunities",
    ],
    icon: Trophy,
  },
];

// Fallback Radial Orbital Timeline Data (Kept for compatibility)
export const RADIAL_TIMELINE_DATA: TimelineItem[] = [
  {
    id: 1,
    title: "Registration Opens",
    date: "Phase 01",
    content: "Sign up individually or as a squad on the portal to reserve your spot for DataXscape 2.0.",
    category: "Registration",
    icon: Calendar,
    relatedIds: [2],
    status: "completed",
    energy: 100,
  },
  {
    id: 2,
    title: "Team Shortlisting",
    date: "Phase 02",
    content: "Shortlisted teams and problem domain assignments are published by the academic jury.",
    category: "Selection",
    icon: FileText,
    relatedIds: [1, 3],
    status: "completed",
    energy: 85,
  },
  {
    id: 3,
    title: "24-Hour Kick-off",
    date: "Phase 03",
    content: "Grand inauguration, orientation by tech partners, and the non-stop 24-hour building marathon starts.",
    category: "Sprint",
    icon: Code,
    relatedIds: [2, 4],
    status: "in-progress",
    energy: 95,
  },
  {
    id: 4,
    title: "Judging & Demos",
    date: "Phase 04",
    content: "Live demo evaluations, codebase review by industry experts, and architecture scorecards.",
    category: "Evaluation",
    icon: UserCheck,
    relatedIds: [3, 5],
    status: "pending",
    energy: 40,
  },
  {
    id: 5,
    title: "Grand Finale",
    date: "Phase 05",
    content: "Closing ceremony, ₹1,50,000 prize distribution, and felicitation of champion innovators.",
    category: "Awards",
    icon: Trophy,
    relatedIds: [4],
    status: "pending",
    energy: 15,
  },
];

// Fallback legacy list
export const TIMELINE_DATA = [
  {
    id: 'step-1',
    phase: 'Phase 01',
    title: 'Registration Opens',
    description: 'Sign up individually or as a team to secure your spot.',
    icon: 'badge',
    align: 'left',
  },
  {
    id: 'step-2',
    phase: 'Phase 02',
    title: 'Students Shortlisted',
    description: 'The list of shortlisted students for the hackathon will be announced.',
    icon: 'calendar',
    align: 'right',
  },
  {
    id: 'step-3',
    phase: 'Phase 03',
    title: 'Hackathon Kick-off',
    description: 'Opening ceremony, keynotes, and the official start of the 24-hour hack.',
    icon: 'mic',
    align: 'left',
  },
  {
    id: 'step-4',
    phase: 'Phase 04',
    title: 'Submission Deadline & Judging',
    description: 'Final projects are submitted, and judging begins.',
    icon: 'trophy',
    align: 'right',
  },
  {
    id: 'step-5',
    phase: 'Phase 05',
    title: 'Winners Announcement',
    description: 'Closing ceremony and announcement of the hackathon winners.',
    icon: 'flag',
    align: 'left',
  },
];
