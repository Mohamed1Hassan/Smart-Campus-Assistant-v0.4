import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, CalendarCheck, Calendar, Users, CheckCircle, XCircle, Clock } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import AttendanceTable, { AttendanceRecord } from '../components/professor/AttendanceTable';
import AttendanceModal from '../components/professor/AttendanceModal';
import FilterBar from '../components/professor/FilterBar';
import SyncButton from '../components/professor/SyncButton';
import Toast from '../components/Toast';
import ErrorBoundary from '../components/ErrorBoundary';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

// Default attendance records
const defaultRecords: AttendanceRecord[] = [
  {
    id: '1',
    studentName: 'Ahmed Hassan',
    studentId: 'STU001',
    course: 'Machine Learning',
    date: '2024-12-15',
    status: 'Present'
  },
  {
    id: '2',
    studentName: 'Sara Mohamed',
    studentId: 'STU002',
    course: 'Operating Systems',
    date: '2024-12-15',
    status: 'Late'
  },
  {
    id: '3',
    studentName: 'Omar Ali',
    studentId: 'STU003',
    course: 'Databases',
    date: '2024-12-14',
    status: 'Absent'
  },
  {
    id: '4',
    studentName: 'Fatima Ahmed',
    studentId: 'STU004',
    course: 'Linear Algebra',
    date: '2024-12-14',
    status: 'Present'
  },
  {
    id: '5',
    studentName: 'Youssef Ibrahim',
    studentId: 'STU005',
    course: 'Artificial Intelligence',
    date: '2024-12-13',
    status: 'Present'
  },
  {
    id: '6',
    studentName: 'Nour Hassan',
    studentId: 'STU006',
    course: 'Machine Learning',
    date: '2024-12-13',
    status: 'Late'
  }
];

export default function ProfessorAttendance() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [selectedCourse, setSelectedCourse] = useState('All Courses');
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load records from localStorage on component mount
  useEffect(() => {
    const savedRecords = localStorage.getItem('professor-attendance');
    if (savedRecords) {
      try {
        setRecords(JSON.parse(savedRecords));
      } catch (error) {
        console.error('Error loading attendance records from localStorage:', error);
        setRecords(defaultRecords);
      }
    } else {
      setRecords(defaultRecords);
    }
  }, []);

  // Save records to localStorage whenever records change
  useEffect(() => {
    localStorage.setItem('professor-attendance', JSON.stringify(records));
  }, [records]);

  // Filter records whenever filters change
  useEffect(() => {
    let filtered = records;

    // Filter by course
    if (selectedCourse !== 'All Courses') {
      filtered = filtered.filter(record => record.course === selectedCourse);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(record => 
        record.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.studentId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredRecords(filtered);
  }, [records, selectedCourse, searchTerm]);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleAddRecord = (newRecord: Omit<AttendanceRecord, 'id'>) => {
    const record: AttendanceRecord = {
      ...newRecord,
      id: Date.now().toString()
    };
    
    setRecords(prev => [...prev, record]);
    addToast(`Attendance record added for ${record.studentName}`, 'success');
  };

  const handleEditRecord = (updatedRecord: Omit<AttendanceRecord, 'id'>) => {
    if (editingRecord) {
      setRecords(prev => 
        prev.map(record => 
          record.id === editingRecord.id 
            ? { ...updatedRecord, id: editingRecord.id }
            : record
        )
      );
      addToast(`Attendance record updated for ${updatedRecord.studentName}`, 'success');
    }
  };

  const handleDeleteRecord = (record: AttendanceRecord) => {
    if (window.confirm(`Are you sure you want to delete the attendance record for ${record.studentName}?`)) {
      setRecords(prev => prev.filter(r => r.id !== record.id));
      addToast(`Attendance record deleted for ${record.studentName}`, 'success');
    }
  };

  const handleSync = () => {
    addToast('Attendance synced successfully!', 'success');
  };

  const handleFilter = () => {
    // Filtering is handled automatically by useEffect
    addToast(`Filtered ${filteredRecords.length} record${filteredRecords.length !== 1 ? 's' : ''}`, 'info');
  };

  const openModal = (record?: AttendanceRecord) => {
    setEditingRecord(record || null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingRecord(null);
  };

  const handleSaveRecord = (recordData: Omit<AttendanceRecord, 'id'>) => {
    if (editingRecord) {
      handleEditRecord(recordData);
    } else {
      handleAddRecord(recordData);
    }
    closeModal();
  };

  // Calculate statistics
  const totalRecords = records.length;
  const presentCount = records.filter(r => r.status === 'Present').length;
  const absentCount = records.filter(r => r.status === 'Absent').length;
  const lateCount = records.filter(r => r.status === 'Late').length;
  const attendanceRate = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

  return (
    <ErrorBoundary>
      <DashboardLayout 
        userName="Dr. Sarah Johnson"
        userType="professor"
        showSyncButton={false}
      >
        <div className="max-w-7xl mx-auto">
          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <div className="flex items-center gap-6 mb-6">
              <motion.div 
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-16 h-16 bg-gradient-to-br from-rose-500 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <CalendarCheck className="w-9 h-9 text-white" />
              </motion.div>
              <div className="flex-1">
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
                >
                  Attendance Management
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
                >
                  Track and manage student attendance across all your courses
                </motion.p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => openModal()}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 font-medium"
              >
                <Plus className="w-5 h-5" />
                Add Attendance Record
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Total Records</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{totalRecords}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Present</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{presentCount}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center">
                  <XCircle className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Absent</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{absentCount}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-lg flex items-center justify-center">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Late</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{lateCount}</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Attendance Rate</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{attendanceRate}%</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Filter Bar */}
          <FilterBar
            selectedCourse={selectedCourse}
            searchTerm={searchTerm}
            onCourseChange={setSelectedCourse}
            onSearchChange={setSearchTerm}
            onFilter={handleFilter}
          />

          {/* Attendance Table */}
          <AttendanceTable
            records={filteredRecords}
            onEdit={openModal}
            onDelete={handleDeleteRecord}
          />
        </div>

        {/* Modals */}
        <AttendanceModal
          isOpen={showModal}
          onClose={closeModal}
          onSave={handleSaveRecord}
          editingRecord={editingRecord}
        />

        {/* Sync Button */}
        <SyncButton onSync={handleSync} />

        {/* Toast Notifications */}
        {toasts.map(toast => (
          <Toast
            key={toast.id}
            message={toast.message}
            type={toast.type}
            onClose={() => removeToast(toast.id)}
          />
        ))}

      </DashboardLayout>
    </ErrorBoundary>
  );
}
