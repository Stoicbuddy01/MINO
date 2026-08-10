// Platform V3 Shell Layout
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { PlatformHeader } from './PlatformHeader';
import { PlatformSidebar } from './PlatformSidebar';
import { CommandCenterModal } from '../command/CommandCenterModal';
import { NotificationCenterModal } from '../notifications/NotificationCenterModal';
import { PersonalizationProvider } from '../personalization/context/PersonalizationContext';

export const PlatformLayout: React.FC = () => {
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <PersonalizationProvider>
      <div className="flex h-screen bg-slate-950 text-slate-100 font-sans overflow-hidden antialiased selection:bg-blue-600 selection:text-white">
        <PlatformSidebar />

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <PlatformHeader
            onOpenCommandCenter={() => setIsCommandOpen(true)}
            onOpenNotifications={() => setIsNotificationOpen(true)}
          />

          <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-950/80">
            <Outlet />
          </main>
        </div>

        <CommandCenterModal
          isOpen={isCommandOpen}
          onClose={() => setIsCommandOpen(false)}
        />
        <NotificationCenterModal
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
        />
      </div>
    </PersonalizationProvider>
  );
};

export default PlatformLayout;
