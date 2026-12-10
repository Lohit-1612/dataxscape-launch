import React from 'react';
import { ParticleBackground } from '@/components/organisms/ParticleBackground';
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';
import { BackgroundMusic } from '@/components/organisms/BackgroundMusic';
import { LoadingScreen } from '@/components/organisms/LoadingScreen';

export interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => (
  <div className="relative min-h-screen w-full max-w-full overflow-x-clip bg-[#020617] text-white selection:bg-cyan-500 selection:text-black">
    <LoadingScreen />
    <ParticleBackground />
    <BackgroundMusic compact />
    <Navbar />
    <main className="relative z-10 flex flex-col overflow-x-clip">{children}</main>
    <Footer />
  </div>
);
