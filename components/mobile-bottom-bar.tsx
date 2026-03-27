import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Camera, History, User, ShieldCheck } from 'lucide-react';
import type { ViewType } from '@/app/page';

interface MobileBottomBarProps {
  currentView: ViewType;
  onViewChange: (view: ViewType) => void;
  isAdminAuthenticated: boolean;
}

export default function MobileBottomBar({
  currentView,
  onViewChange,
  isAdminAuthenticated,
}: MobileBottomBarProps) {
  const navItems = [
    { id: 'scan', label: 'Scan', icon: Camera },
    { id: 'history', label: 'History', icon: History },
    { id: 'profile', label: 'Profile', icon: User },
    ...(isAdminAuthenticated ? [{ id: 'admin', label: 'Admin', icon: ShieldCheck }] : []),
  ] as const;

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 md:hidden z-50"
    >
      <div className="flex items-center justify-around px-4 py-3">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;

          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => onViewChange(item.id as ViewType)}
              className={`flex flex-col items-center gap-1 px-4 py-2 rounded-lg transition-colors ${isActive
                ? 'bg-indigo-50 text-indigo-600'
                : 'text-gray-600'
                }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-xs font-medium">{item.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
