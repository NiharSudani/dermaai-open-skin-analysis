'use client';

import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './sidebar';
import MobileBottomBar from './mobile-bottom-bar';
import { useIsMobile } from '@/hooks/use-mobile';
import type { ViewType, UserProfile } from '@/app/page';

interface DashboardLayoutProps {
  children: ReactNode;
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  userProfile: UserProfile | null;
  isAdminAuthenticated: boolean;
  isAuthenticated: boolean;
  onLogout: () => void;
  onLogin?: () => void;
  onRegister?: () => void;
}

export default function DashboardLayout({
  children,
  currentView,
  onViewChange,
  userProfile,
  isAdminAuthenticated,
  isAuthenticated,
  onLogout,
  onLogin,
  onRegister,
}: DashboardLayoutProps) {
  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen bg-white overflow-hidden">
      {/* Desktop Sidebar */}
      {!isMobile && (
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="hidden md:flex"
        >
          <Sidebar
            currentView={currentView}
            onViewChange={onViewChange}
            userProfile={userProfile}
            isAdminAuthenticated={isAdminAuthenticated}
            isAuthenticated={isAuthenticated}
            onLogout={onLogout}
            onLogin={onLogin}
            onRegister={onRegister}
          />
        </motion.div>
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-8 md:px-8 md:py-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="max-w-6xl mx-auto px-4 py-6 md:p-0"
        >
          {children}
        </motion.div>
      </main>

      {/* Mobile Bottom Navigation */}
      {isMobile && (
        <MobileBottomBar
          currentView={currentView}
          onViewChange={onViewChange}
          isAdminAuthenticated={isAdminAuthenticated}
        />
      )}
    </div>
  );
}
