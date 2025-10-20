import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Filter, Calendar, RotateCcw } from 'lucide-react';
import { FilterOptions } from '../../../data/scheduleData';

interface FilterBarProps {
  filters: FilterOptions;
  searchTerm: string;
  onFilterChange: (filters: FilterOptions) => void;
  onSearchChange: (term: string) => void;
  onClearSearch: () => void;
}

export default function FilterBar({ 
  filters, 
  searchTerm, 
  onFilterChange, 
  onSearchChange, 
  onClearSearch 
}: FilterBarProps) {
  const dayOptions = ['All Days', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'];
  const statusOptions = ['All Status', 'Upcoming', 'Ongoing', 'Completed'];

  const hasActiveFilters = filters.day !== 'All Days' || filters.status !== 'All Status' || searchTerm;

  const resetFilters = () => {
    onFilterChange({ day: 'All Days', status: 'All Status' });
    onClearSearch();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 mb-6"
    >
      <div className="flex flex-col lg:flex-row lg:items-center gap-4">
        {/* Search Bar */}
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500" />
            <input
              type="text"
              placeholder="Search by course name or instructor..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-gray-50 dark:bg-darkBg border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-textDark placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm"
            />
            <AnimatePresence>
              {searchTerm && (
                <motion.button
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={onClearSearch}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400 dark:text-gray-500" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Day Filter */}
          <div className="flex items-center gap-3">
            <Calendar className="w-4 h-4 text-gray-500 dark:text-mutedDark" />
            <select
              value={filters.day}
              onChange={(e) => onFilterChange({ ...filters, day: e.target.value })}
              className="px-4 py-3 bg-white dark:bg-cardDark border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-textDark focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 shadow-sm min-w-[140px]"
            >
              {dayOptions.map(day => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-3">
            <Filter className="w-4 h-4 text-gray-500 dark:text-mutedDark" />
            <select
              value={filters.status}
              onChange={(e) => onFilterChange({ ...filters, status: e.target.value })}
              className="px-4 py-3 bg-white dark:bg-cardDark border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-textDark focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 shadow-sm min-w-[140px]"
            >
              {statusOptions.map(status => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Reset Filters Button */}
          {hasActiveFilters && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={resetFilters}
              className="flex items-center gap-2 px-4 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-700 dark:text-textDark transition-all duration-200 shadow-sm"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reset</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Active Filters Display */}
      <AnimatePresence>
        {hasActiveFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700"
          >
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium text-gray-600 dark:text-mutedDark">Active filters:</span>
              
              {filters.day !== 'All Days' && (
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-blue-100 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 text-xs font-medium rounded-full border border-blue-200 dark:border-blue-800"
                >
                  <Calendar className="w-3 h-3" />
                  {filters.day}
                </motion.span>
              )}
              
              {filters.status !== 'All Status' && (
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-green-100 dark:bg-green-900/20 text-green-700 dark:text-green-300 text-xs font-medium rounded-full border border-green-200 dark:border-green-800"
                >
                  <Filter className="w-3 h-3" />
                  {filters.status}
                </motion.span>
              )}
              
              {searchTerm && (
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 text-xs font-medium rounded-full border border-purple-200 dark:border-purple-800"
                >
                  <Search className="w-3 h-3" />
                  "{searchTerm}"
                </motion.span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

