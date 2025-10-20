import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { useState } from 'react';

interface SyncButtonProps {
  onSync: () => void;
}

export default function SyncButton({ onSync }: SyncButtonProps) {
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSync = async () => {
    setIsSyncing(true);
    
    // Simulate sync process
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setIsSyncing(false);
    onSync();
  };

  return (
    <motion.button
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.6 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleSync}
      disabled={isSyncing}
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 sm:px-6 sm:py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-200 flex items-center gap-2 z-30 disabled:cursor-not-allowed"
    >
      <motion.div
        animate={{ rotate: isSyncing ? 360 : 0 }}
        transition={{ duration: 1, repeat: isSyncing ? Infinity : 0, ease: "linear" }}
      >
        <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
      </motion.div>
      <span className="font-medium text-sm sm:text-base hidden sm:inline">
        {isSyncing ? 'Syncing...' : 'Sync with System'}
      </span>
      <span className="font-medium text-sm sm:hidden">
        {isSyncing ? '...' : 'Sync'}
      </span>
    </motion.button>
  );
}

