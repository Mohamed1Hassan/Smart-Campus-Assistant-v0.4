import { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, BookOpen, Users, FileText, Calendar } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import StatCard from '../components/common/StatCard';
import ClassesTable from '../components/professor/ClassesTable';
import ActivityFeed from '../components/professor/ActivityFeed';
import ErrorBoundary from '../components/ErrorBoundary';

// Mock data for classes
const classesData = [
  {
    course: 'Machine Learning',
    date: 'Dec 15, 2024',
    time: '9:00 AM',
    room: 'Room 301',
    status: 'upcoming' as const
  },
  {
    course: 'Operating Systems',
    date: 'Dec 15, 2024',
    time: '11:00 AM',
    room: 'Room 205',
    status: 'upcoming' as const
  },
  {
    course: 'Data Structures',
    date: 'Dec 15, 2024',
    time: '2:00 PM',
    room: 'Room 102',
    status: 'in-progress' as const
  },
  {
    course: 'Database Systems',
    date: 'Dec 14, 2024',
    time: '10:00 AM',
    room: 'Room 401',
    status: 'completed' as const
  },
  {
    course: 'Software Engineering',
    date: 'Dec 14, 2024',
    time: '3:00 PM',
    room: 'Room 203',
    status: 'completed' as const
  }
];

// Mock data for activities
const activitiesData = [
  {
    id: '1',
    type: 'submission' as const,
    student: 'Ahmed Hassan',
    action: 'submitted',
    course: 'AI Assignment #3',
    timestamp: '2 minutes ago'
  },
  {
    id: '2',
    type: 'upload' as const,
    student: 'Sara Mohamed',
    action: 'uploaded lab report',
    course: 'Machine Learning Lab',
    timestamp: '15 minutes ago'
  },
  {
    id: '3',
    type: 'message' as const,
    student: 'Omar Ali',
    action: 'asked a question about',
    course: 'Operating Systems Project',
    timestamp: '1 hour ago'
  },
  {
    id: '4',
    type: 'completed' as const,
    student: 'Fatima Ahmed',
    action: 'completed',
    course: 'Database Systems Quiz',
    timestamp: '2 hours ago'
  },
  {
    id: '5',
    type: 'pending' as const,
    student: 'Youssef Ibrahim',
    action: 'has pending review for',
    course: 'Software Engineering Assignment',
    timestamp: '3 hours ago'
  },
  {
    id: '6',
    type: 'submission' as const,
    student: 'Nour Hassan',
    action: 'submitted',
    course: 'Data Structures Project',
    timestamp: '4 hours ago'
  }
];

export default function ProfessorDashboard() {
  // Debug logging
  console.log('ProfessorDashboard component rendered');

  return (
    <ErrorBoundary>
      <DashboardLayout 
        userName="Dr. Sarah Johnson"
        userType="professor"
      >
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
              className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <Home className="w-9 h-9 text-white" />
            </motion.div>
            <div className="flex-1">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
              >
                Dashboard
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
              >
                Welcome back, Dr. Sarah Johnson. Here's what's happening with your courses today
              </motion.p>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
          <StatCard
            title="Total Courses"
            value="8"
            icon={BookOpen}
            color="bg-blue-500"
            delay={0.1}
          />
          <StatCard
            title="Active Students"
            value="247"
            icon={Users}
            color="bg-green-500"
            delay={0.2}
          />
          <StatCard
            title="Assignments to Review"
            value="12"
            icon={FileText}
            color="bg-orange-500"
            delay={0.3}
          />
          <StatCard
            title="Upcoming Classes"
            value="3"
            icon={Calendar}
            color="bg-purple-500"
            delay={0.4}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Classes Table - Takes 2 columns on large screens */}
          <div className="lg:col-span-2">
            <ClassesTable classes={classesData} />
          </div>

          {/* Activity Feed - Takes 1 column on large screens */}
          <div>
            <ActivityFeed activities={activitiesData} />
          </div>
        </div>
      </DashboardLayout>
    </ErrorBoundary>
  );
}
