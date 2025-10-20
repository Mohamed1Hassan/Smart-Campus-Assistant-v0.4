import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, BookOpen, Users, FileText, Calendar } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import CourseCard from '../components/professor/CourseCard';
import AddCourseModal from '../components/professor/AddCourseModal';
import UploadModal from '../components/professor/UploadModal';
import Toast from '../components/Toast';
import ErrorBoundary from '../components/ErrorBoundary';

interface Course {
  id: string;
  name: string;
  code: string;
  studentCount: number;
  maxStudents: number;
  scheduleTime?: string;
}

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

// Default courses data
const defaultCourses: Course[] = [
  {
    id: '1',
    name: 'Machine Learning',
    code: 'CS401',
    studentCount: 45,
    maxStudents: 50,
    scheduleTime: 'Mon/Wed/Fri 9:00 AM'
  },
  {
    id: '2',
    name: 'Operating Systems',
    code: 'CS301',
    studentCount: 38,
    maxStudents: 40,
    scheduleTime: 'Tue/Thu 11:00 AM'
  },
  {
    id: '3',
    name: 'Databases',
    code: 'CS302',
    studentCount: 42,
    maxStudents: 45,
    scheduleTime: 'Mon/Wed 2:00 PM'
  },
  {
    id: '4',
    name: 'Linear Algebra',
    code: 'MATH201',
    studentCount: 35,
    maxStudents: 40,
    scheduleTime: 'Tue/Thu 10:00 AM'
  },
  {
    id: '5',
    name: 'Artificial Intelligence',
    code: 'CS402',
    studentCount: 28,
    maxStudents: 30,
    scheduleTime: 'Mon/Wed/Fri 1:00 PM'
  }
];

export default function MyCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Load courses from localStorage on component mount
  useEffect(() => {
    const savedCourses = localStorage.getItem('professor-courses');
    if (savedCourses) {
      try {
        setCourses(JSON.parse(savedCourses));
      } catch (error) {
        console.error('Error loading courses from localStorage:', error);
        setCourses(defaultCourses);
      }
    } else {
      setCourses(defaultCourses);
    }
  }, []);

  // Save courses to localStorage whenever courses change
  useEffect(() => {
    localStorage.setItem('professor-courses', JSON.stringify(courses));
  }, [courses]);

  const addToast = (message: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString();
    setToasts(prev => [...prev, { id, message, type }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  const handleAddCourse = (newCourseData: Omit<Course, 'id' | 'studentCount'>) => {
    const newCourse: Course = {
      ...newCourseData,
      id: Date.now().toString(),
      studentCount: 0
    };
    
    setCourses(prev => [...prev, newCourse]);
    addToast(`Course "${newCourse.name}" added successfully!`, 'success');
    
    // Scroll to the newly added course
    setTimeout(() => {
      const element = document.getElementById(`course-${newCourse.id}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  const handleViewDetails = (course: Course) => {
    addToast(`Viewing details for ${course.name}`, 'info');
    // Here you would typically navigate to a course details page
  };

  const handleUploadMaterials = (course: Course) => {
    setSelectedCourse(course);
    setShowUploadModal(true);
  };

  const handleUploadComplete = (course: Course, files: File[]) => {
    addToast(`Successfully uploaded ${files.length} file(s) to ${course.name}`, 'success');
    setShowUploadModal(false);
    setSelectedCourse(null);
  };

  const handleRemoveCourse = (course: Course) => {
    if (window.confirm(`Are you sure you want to remove "${course.name}"? This action cannot be undone.`)) {
      setCourses(prev => prev.filter(c => c.id !== course.id));
      addToast(`Course "${course.name}" removed successfully`, 'success');
    }
  };

  const totalStudents = courses.reduce((sum, course) => sum + course.studentCount, 0);
  const totalCapacity = courses.reduce((sum, course) => sum + course.maxStudents, 0);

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
                className="w-16 h-16 bg-gradient-to-br from-amber-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg"
              >
                <BookOpen className="w-9 h-9 text-white" />
              </motion.div>
              <div className="flex-1">
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
                >
                  My Courses
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
                >
                  Manage your classes, lectures, and uploaded materials
                </motion.p>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 font-medium"
              >
                <Plus className="w-5 h-5" />
                Add New Course
              </motion.button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Total Courses</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{courses.length}</p>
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
                  <Users className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">{totalStudents}</p>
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
                <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Capacity Used</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">
                    {Math.round((totalStudents / totalCapacity) * 100)}%
                  </p>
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
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-500 dark:text-mutedDark">Active Courses</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-textDark">
                    {courses.filter(c => c.studentCount > 0).length}
                  </p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Courses Grid */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {courses.map((course, index) => (
              <div key={course.id} id={`course-${course.id}`}>
                <CourseCard
                  course={course}
                  onViewDetails={handleViewDetails}
                  onUploadMaterials={handleUploadMaterials}
                  onRemoveCourse={handleRemoveCourse}
                  index={index}
                />
              </div>
            ))}
          </motion.div>

          {/* Empty State */}
          {courses.length === 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              className="text-center py-16"
            >
              <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                <BookOpen className="w-12 h-12 text-gray-400 dark:text-gray-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-textDark mb-2">
                No courses yet
              </h3>
              <p className="text-gray-500 dark:text-mutedDark mb-6">
                Get started by adding your first course
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowAddModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
              >
                Add Your First Course
              </motion.button>
            </motion.div>
          )}
        </div>

        {/* Modals */}
        <AddCourseModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          onAddCourse={handleAddCourse}
        />

        <UploadModal
          isOpen={showUploadModal}
          onClose={() => {
            setShowUploadModal(false);
            setSelectedCourse(null);
          }}
          course={selectedCourse}
          onUploadComplete={handleUploadComplete}
        />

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
