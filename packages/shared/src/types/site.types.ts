import type { CountdownSettings } from './countdown.types';
import type { GalleryPhoto } from './gallery.types';

export type TeamCategory = 'ALL' | 'CORE' | 'TECH' | 'DESIGN' | 'OPERATIONS' | (string & {});

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  category: string;
  initials: string;
  order?: number;
  image?: string;
  linkedin?: string;
  github?: string;
  email?: string;
}

export interface Patron {
  name: string;
  role: string;
  image: string;
}

export interface SponsorItem {
  id: string;
  title: string;
  artist?: string;
  year?: string;
  image: string;
  aspect?: number;
  frame?: 'black' | 'oak' | 'white';
  mat?: boolean;
  drop?: number;
  tag?: string;
  details?: string[];
}

export interface SponsorSettings {
  hudSponsorPrefix: string;
  hudSponsorName: string;
  titleSponsorName: string;
  sponsorLogoUrl?: string;
  sponsorTagline: string;
  items: SponsorItem[];
}

export interface SiteData {
  countdown: CountdownSettings;
  gallery: GalleryPhoto[];
  galleryIntervalSeconds: number;
  aboutPhotos: string[];
  aboutIntervalSeconds: number;
  sponsors: SponsorSettings;
  teamMembers?: TeamMember[];
  communityUrl?: string;
  registrationUrl?: string;
}
