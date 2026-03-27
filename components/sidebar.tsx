import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Camera, History, User, Beaker, ShieldCheck, LogOut, LogIn, UserPlus } from 'lucide-react';
import type { ViewType, UserProfile } from '@/app/page';
import { useToast } from '@/hooks/use-toast';

interface SidebarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  userProfile: UserProfile | null;
  isAdminAuthenticated?: boolean;
  isAuthenticated?: boolean;
  onLogout?: () => void;
  onLogin?: () => void;
  onRegister?: () => void;
}

export default function Sidebar({
  currentView,
  onViewChange,
  userProfile,
  isAdminAuthenticated,
  isAuthenticated,
  onLogout,
  onLogin,
  onRegister,
}: SidebarProps) {
  const { toast } = useToast();
  const isUserAuthenticated = userProfile?.isRegistered || isAdminAuthenticated || isAuthenticated;

  const navItems = [
    { id: 'scan', label: 'Scan', icon: Camera },
    { id: 'history', label: 'History', icon: History },
    ...(isUserAuthenticated ? [{ id: 'profile', label: 'Profile', icon: User }] : []),
    ...(isAdminAuthenticated ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
  ] as const;

  const handleNavClick = (id: string) => {
    if (!isUserAuthenticated && (id === 'scan' || id === 'history')) {
      toast({
        title: "Authentication Required",
        description: "Please login to access this feature.",
        variant: "destructive",
      });
      onLogin?.();
      return;
    }
    onViewChange(id as ViewType);
  };

  return (
    <motion.aside
      initial={{ x: -100 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.3 }}
      className="w-72 bg-white border-r border-gray-100 flex flex-col h-screen"
    >
      {/* Header */}
      <div className="p-6 border-b border-gray-100">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="flex items-center gap-3"
        >
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
            <Beaker className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">DermaAI</h1>
            <p className="text-xs text-gray-500">Skin Analysis</p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-6 space-y-3">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const isAdmin = item.id === 'admin';

          return (
            <motion.button
              key={item.id}
              initial={{ x: -50, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.3, delay: 0.1 + index * 0.05 }}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all duration-200 ${isActive
                ? isAdmin
                  ? 'bg-violet-50 text-violet-700'
                  : 'bg-indigo-50 text-indigo-600'
                : 'text-gray-600 hover:bg-gray-50'
                }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
              {isAdmin && isAdminAuthenticated && (
                <span className="ml-auto text-xs font-semibold bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full">
                  ✓
                </span>
              )}
              {isActive && !isAdmin && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-2 h-2 rounded-full bg-indigo-600"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              {isActive && isAdmin && (
                <motion.div
                  layoutId="activeIndicator"
                  className="ml-auto w-2 h-2 rounded-full bg-violet-600"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>


      {/* Auth Buttons */}
      <div className="p-6 border-t border-gray-100">
        <div className="space-y-2">
          {isUserAuthenticated ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <Button
                variant="outline"
                onClick={onLogout}
                className="w-full justify-start gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 border-gray-100"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </Button>
            </motion.div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Button
                  variant="outline"
                  onClick={onLogin}
                  className="w-full justify-start gap-2 text-gray-700 hover:bg-indigo-50 hover:text-indigo-600 border-gray-100"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Login</span>
                </Button>
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Button
                  onClick={onRegister}
                  className="w-full justify-start gap-2 bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Create Account</span>
                </Button>
              </motion.div>
            </>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
