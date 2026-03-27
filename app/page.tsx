'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '@/components/dashboard-layout';
import DashboardView from '@/components/views/dashboard-view';
import HistoryView from '@/components/views/history-view';
import ProfileView from '@/components/views/profile-view';
import AdminView from '@/components/views/admin-view';
import AuthModal from '@/components/modals/auth-modal';
import VerificationModal from '@/components/modals/verification-modal';

export type ViewType = 'scan' | 'history' | 'profile' | 'admin';

export interface UserProfile {
  name: string;
  age: number;
  skinType: string;
  location: string;
  avatar: string;
  isRegistered: boolean;
}

export interface ScanResult {
  id: string;
  condition: string;
  confidence: number;
  timestamp: Date;
  image: string;
  recommendation: string;
}

export default function Home() {
  const [currentView, setCurrentView] = useState<ViewType>('scan');
  const [showAuth, setShowAuth] = useState<{ isOpen: boolean; view: 'login' | 'register' }>({ isOpen: false, view: 'login' });
  const [authenticatedUser, setAuthenticatedUser] = useState<{ username: string, role: string } | null>(null);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Initialize from localStorage
  useEffect(() => {
    const savedProfile = localStorage.getItem('userProfile');
    const savedScans = localStorage.getItem('scanHistory');
    const savedAdminAuth = localStorage.getItem('adminAuthenticated');
    const savedUser = localStorage.getItem('authenticatedUser');

    if (savedProfile) setUserProfile(JSON.parse(savedProfile));
    if (savedScans) setScanHistory(JSON.parse(savedScans));
    if (savedAdminAuth === 'true') setIsAdminAuthenticated(true);
    if (savedUser) setAuthenticatedUser(JSON.parse(savedUser));

    setIsHydrated(true);
  }, []);

  // Handle view change — intercept admin view to require login
  const handleViewChange = (view: ViewType) => {
    if (view === 'admin') {
      if (isAdminAuthenticated) {
        setCurrentView('admin');
      } else {
        setShowAuth({ isOpen: true, view: 'login' });
      }
      return;
    }
    setCurrentView(view);
  };

  // Handle scan completion
  const handleScanComplete = (result: ScanResult) => {
    setScanHistory((prev) => [result, ...prev]);
    localStorage.setItem('scanHistory', JSON.stringify([result, ...scanHistory]));
  };

  const handleRegistrationComplete = (profile: Omit<UserProfile, 'isRegistered'>, authData?: { username: string; email: string }) => {
    const fullProfile = { ...profile, isRegistered: true };
    setUserProfile(fullProfile);
    localStorage.setItem('userProfile', JSON.stringify(fullProfile));
    
    if (authData) {
      const user = { username: authData.username, role: 'user' };
      setAuthenticatedUser(user);
      localStorage.setItem('authenticatedUser', JSON.stringify(user));
    }
    
    setShowAuth({ isOpen: false, view: 'login' });
  };

  const handleProfileUpdate = (updatedProfile: UserProfile) => {
    setUserProfile(updatedProfile);
    localStorage.setItem('userProfile', JSON.stringify(updatedProfile));
  };

  const handleAdminAuthenticated = (username: string, role: string, token?: string) => {
    const user = { username, role };
    setAuthenticatedUser(user);
    setIsAdminAuthenticated(role === 'admin');
    localStorage.setItem('adminAuthenticated', role === 'admin' ? 'true' : 'false');
    localStorage.setItem('authenticatedUser', JSON.stringify(user));
    if (token) localStorage.setItem('token', token);
    
    // Also set a basic userProfile if not exists to satisfy Sidebar UI
    if (!userProfile) {
      const basicProfile: UserProfile = {
        name: username,
        age: 0,
        skinType: 'Normal',
        location: 'Unknown',
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
        isRegistered: true
      };
      setUserProfile(basicProfile);
      localStorage.setItem('userProfile', JSON.stringify(basicProfile));
    }
    
    setShowAuth({ isOpen: false, view: 'login' });
    if (role === 'admin') setCurrentView('admin');
    else setCurrentView('scan'); // Default redirect for users per PRD
  };

  const handleLogout = () => {
    setIsAdminAuthenticated(false);
    setAuthenticatedUser(null);
    setUserProfile(null);
    localStorage.removeItem('adminAuthenticated');
    localStorage.removeItem('authenticatedUser');
    localStorage.removeItem('token');
    localStorage.removeItem('userProfile');
    localStorage.removeItem('scanHistory');
    setScanHistory([]);
    setCurrentView('scan');
  };

  if (!isHydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
        />
      </div>
    );
  }

  return (
    <DashboardLayout
      currentView={currentView}
      onViewChange={handleViewChange}
      userProfile={userProfile}
      isAuthenticated={!!authenticatedUser}
      isAdminAuthenticated={isAdminAuthenticated}
      onLogout={handleLogout}
      onLogin={() => setShowAuth({ isOpen: true, view: 'login' })}
      onRegister={() => setShowAuth({ isOpen: true, view: 'register' })}
    >
      <AnimatePresence mode="wait">
        {currentView === 'scan' && (
          <motion.div key="scan" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            <DashboardView
              isRegistered={userProfile?.isRegistered || false}
              isAuthenticated={!!authenticatedUser}
              onLoginRequired={() => setShowAuth({ isOpen: true, view: 'login' })}
              username={authenticatedUser?.username || 'guest'}
              onScanComplete={handleScanComplete}
            />
          </motion.div>
        )}
        {currentView === 'history' && (
          <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            <HistoryView username={authenticatedUser?.username || 'guest'} />
          </motion.div>
        )}
        {currentView === 'profile' && (
          <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            <ProfileView userProfile={userProfile} onProfileUpdate={handleProfileUpdate} />
          </motion.div>
        )}
        {currentView === 'admin' && isAdminAuthenticated && (
          <motion.div key="admin" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }}>
            <AdminView />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAuth.isOpen && (
          <AuthModal
            initialView={showAuth.view}
            onAuthenticated={handleAdminAuthenticated}
            onRegistrationComplete={handleRegistrationComplete}
            onClose={() => setShowAuth({ isOpen: false, view: 'login' })}
          />
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
