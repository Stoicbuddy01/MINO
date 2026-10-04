// Platform V4 Shell Layout
import React from 'react';
import { Outlet } from 'react-router-dom';
import { PlatformHeader } from './PlatformHeader';
import { PlatformSidebar } from './PlatformSidebar';

export const PlatformLayout: React.FC = () => {
  return (
    <div className="flex h-screen bg-background text-foreground font-sans overflow-hidden antialiased selection:bg-primary/30 selection:text-primary-foreground relative z-0">
      {/* Subtle global textures */}
      <div className="absolute inset-0 bg-mesh opacity-20 pointer-events-none -z-10" />
      <div className="absolute inset-0 grain-overlay pointer-events-none -z-10" />

      <PlatformSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        <PlatformHeader />

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default PlatformLayout;
