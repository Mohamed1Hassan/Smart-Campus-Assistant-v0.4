import { motion, AnimatePresence } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Filter } from 'lucide-react';
import { useState } from 'react';
import { WeeklyAttendance, courseAttendanceData, weeklyAttendanceData, availableCourses } from '../../../data/attendanceData';

export default function AttendanceChart() {
  const [selectedCourse, setSelectedCourse] = useState('All Courses');

  const getChartData = () => {
    if (selectedCourse === 'All Courses') {
      return weeklyAttendanceData;
    }
    return courseAttendanceData[selectedCourse] || weeklyAttendanceData;
  };

  const chartData = getChartData();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white dark:bg-cardDark p-4 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700"
        >
          <p className="text-sm font-semibold text-gray-900 dark:text-textDark mb-2">
            {label}
          </p>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full" />
            <span className="text-sm text-gray-600 dark:text-mutedDark">
              Attendance: <span className="font-semibold text-blue-600 dark:text-blue-400">
                {payload[0].value}%
              </span>
            </span>
          </div>
        </motion.div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="bg-white dark:bg-cardDark rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg"
          >
            <TrendingUp className="w-6 h-6 text-white" />
          </motion.div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-textDark">
              Attendance Progress
            </h3>
            <p className="text-sm text-gray-600 dark:text-mutedDark">
              Weekly attendance performance
            </p>
          </div>
        </div>
        
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="flex items-center gap-2 text-sm text-gray-500 dark:text-mutedDark"
        >
          <Filter className="w-4 h-4" />
          <span>Filter by course</span>
        </motion.div>
      </div>

      {/* Course Filter Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-wrap gap-2 mb-6"
      >
        {availableCourses.slice(0, 4).map((course) => (
          <motion.button
            key={course}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSelectedCourse(course)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              selectedCourse === course
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-textDark hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
          >
            {course}
          </motion.button>
        ))}
      </motion.div>

      {/* Chart */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="h-80 w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke="#e5e7eb" 
              className="dark:stroke-gray-700" 
            />
            <XAxis 
              dataKey="week" 
              stroke="#6b7280"
              className="dark:stroke-gray-400"
              fontSize={12}
            />
            <YAxis 
              stroke="#6b7280"
              className="dark:stroke-gray-400"
              fontSize={12}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="percentage"
              stroke="url(#colorGradient)"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 6 }}
              activeDot={{ r: 8, stroke: '#3b82f6', strokeWidth: 2 }}
            />
            <defs>
              <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
            </defs>
          </LineChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Chart Summary */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 dark:text-mutedDark">
              Average Attendance ({selectedCourse})
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-textDark">
              {Math.round(chartData.reduce((sum, item) => sum + item.percentage, 0) / chartData.length)}%
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-mutedDark">
              Trend
            </p>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4 text-green-500" />
              <span className="text-sm font-medium text-green-600 dark:text-green-400">
                +2.3%
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
