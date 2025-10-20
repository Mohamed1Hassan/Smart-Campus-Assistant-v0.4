import { motion } from 'framer-motion';
import { BookOpen, Users, Upload, Trash2, Eye } from 'lucide-react';

interface Course {
  id: string;
  name: string;
  code: string;
  studentCount: number;
  maxStudents: number;
  scheduleTime?: string;
}

interface CourseCardProps {
  course: Course;
  onViewDetails: (course: Course) => void;
  onUploadMaterials: (course: Course) => void;
  onRemoveCourse: (course: Course) => void;
  index: number;
}

export default function CourseCard({ 
  course, 
  onViewDetails, 
  onUploadMaterials, 
  onRemoveCourse, 
  index 
}: CourseCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      whileHover={{ scale: 1.02, y: -4 }}
      className="bg-white dark:bg-cardDark rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group"
    >
      {/* Course Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-textDark group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {course.name}
            </h3>
            <p className="text-sm text-gray-500 dark:text-mutedDark font-mono">
              {course.code}
            </p>
          </div>
        </div>
        
        {/* Student Count */}
        <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-mutedDark">
          <Users className="w-4 h-4" />
          <span>{course.studentCount}/{course.maxStudents}</span>
        </div>
      </div>

      {/* Schedule Time */}
      {course.scheduleTime && (
        <div className="mb-4">
          <p className="text-sm text-gray-500 dark:text-mutedDark">
            Schedule: {course.scheduleTime}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex gap-2">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(course);
          }}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors text-sm font-medium"
        >
          <Eye className="w-4 h-4" />
          View Details
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            onUploadMaterials(course);
          }}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors text-sm font-medium"
        >
          <Upload className="w-4 h-4" />
          Upload Materials
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={(e) => {
            e.stopPropagation();
            onRemoveCourse(course);
          }}
          className="px-3 py-2 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
          title="Remove Course"
        >
          <Trash2 className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
