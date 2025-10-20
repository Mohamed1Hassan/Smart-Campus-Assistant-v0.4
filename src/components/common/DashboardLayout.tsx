import { motion } from 'framer-motion';
import { ReactNode, useState } from 'react';
import UnifiedNavbar from './UnifiedNavbar';
import MobileDrawer from '../MobileDrawer';
import SyncModal from './SyncModal';
import { RefreshCw } from 'lucide-react';
import { useResponsive } from '../../utils/responsive';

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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isMobile } = useResponsive();

  const handleSyncClick = () => {
    setShowSyncModal(true);
  };

  const handleSyncClose = () => {
    setShowSyncModal(false);
  };

  const handleMobileMenuToggle = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const handleMobileMenuClose = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-darkBg">
      <div className="flex-1 flex flex-col overflow-hidden">
        <UnifiedNavbar 
          userName={userName}
          userAvatar={userAvatar}
          userType={userType}
          onMenuToggle={isMobile ? handleMobileMenuToggle : undefined}
          isMenuOpen={isMobile ? isMobileMenuOpen : false}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 dashboard-scroll">
          <div className="w-full max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer */}
      {isMobile && (
        <MobileDrawer
          isOpen={isMobileMenuOpen}
          onClose={handleMobileMenuClose}
          userType={userType}
        />
      )}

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

