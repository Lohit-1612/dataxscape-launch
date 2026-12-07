import React from 'react';

export const RemoteLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="min-h-screen bg-[#020617] text-white">{children}</div>
);
