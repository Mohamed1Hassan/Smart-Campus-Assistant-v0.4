import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import UnifiedNavbar from './UnifiedNavbar';
import SyncModal from './SyncModal';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

interface DashboardLayoutProps {
  children: ReactNode;
  userName?: string;
  userAvatar?: string;
  userType?: 'student' | 'professor';
  showSyncButton?: boolean;
}

export default function DashboardLayout({ 
  children, 
  userName = 'Ahmed Hassan',
  userAvatar,
  userType = 'student',
  showSyncButton = true
}: DashboardLayoutProps) {
  const [showSyncModal, setShowSyncModal] = useState(false);

  const handleSyncClick = () => {
    setShowSyncModal(true);
  };

  const handleSyncClose = () => {
    setShowSyncModal(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-darkBg">
      <div className="flex-1 flex flex-col overflow-hidden">
        <UnifiedNavbar 
          userName={userName}
          userAvatar={userAvatar}
          userType={userType}
        />

        <main className="flex-1 overflow-y-auto p-8 dashboard-scroll">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Floating Sync Button */}
      {showSyncButton && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          onClick={handleSyncClick}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 z-30"
        >
          <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="font-medium text-sm sm:text-base hidden sm:inline">Sync with Calendar</span>
          <span className="font-medium text-sm sm:hidden">Sync</span>
        </motion.button>
      )}


      {/* Sync Modal */}
      <SyncModal isOpen={showSyncModal} onClose={handleSyncClose} />
    </div>
  );
}

