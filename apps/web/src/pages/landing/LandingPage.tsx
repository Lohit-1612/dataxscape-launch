import React from 'react';
import { MainLayout } from '@/templates/MainLayout';
import { Hero } from '@/components/organisms/Hero';
import { About } from '@/components/organisms/About';
import { Timeline } from '@/components/organisms/Timeline';
import { Gallery3D } from '@/components/organisms/Gallery';
import { Sponsors } from '@/components/organisms/Sponsors';
import { Patrons } from '@/components/organisms/Patrons';
import { Prizes } from '@/components/organisms/Prizes';
import { Faq } from '@/components/organisms/FAQ';

export const LandingPage: React.FC = () => (
  <MainLayout>
    <Hero />
    <About />
    <Timeline />
    <Gallery3D />
    <Sponsors />
    <Patrons />
    <Prizes />
    <Faq />
  </MainLayout>
);
