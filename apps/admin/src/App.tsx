import React from 'react';

export const AdminApp: React.FC = () => (
  <main className="min-h-screen flex items-center justify-center bg-[#020617] text-white p-8">
    <div className="max-w-lg text-center">
      <h1 className="text-3xl font-black text-cyan-400 mb-2">DataXscape Admin Portal</h1>
      <p className="text-slate-300 text-sm">
        Standalone admin app workspace placeholder. Currently served from apps/web at /#admin.
      </p>
    </div>
  </main>
);

export default AdminApp;
