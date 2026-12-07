import React from 'react';
import { ThemeProvider } from './ThemeProvider';
import { SiteDataProvider } from './SiteDataProvider';

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider>
    <SiteDataProvider>{children}</SiteDataProvider>
  </ThemeProvider>
);
