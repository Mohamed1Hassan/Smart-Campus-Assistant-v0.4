import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Suspense } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './components/common/ToastProvider';
import { QueryProvider } from './providers/QueryProvider';
import ErrorBoundary from './components/ErrorBoundary';
import { LoadingSkeleton } from './components/common/LoadingSkeleton';
import { createLazyRoute } from './utils/lazyLoading.tsx';
// import { register } from './utils/serviceWorker';

// Lazy load pages for better performance
const Login = createLazyRoute(() => import('./pages/Login'), { skeletonType: 'form' });
const StudentDashboard = createLazyRoute(() => import('./pages/StudentDashboard'), { skeletonType: 'stats' });
const ProfessorDashboard = createLazyRoute(() => import('./pages/ProfessorDashboard'), { skeletonType: 'stats' });
const MyCourses = createLazyRoute(() => import('./pages/MyCourses'), { skeletonType: 'table' });
const ProfessorAttendance = createLazyRoute(() => import('./pages/ProfessorAttendance'), { skeletonType: 'table' });
const ProfessorChatbot = createLazyRoute(() => import('./pages/ProfessorChatbot'), { skeletonType: 'card' });
const ProfessorNotifications = createLazyRoute(() => import('./pages/ProfessorNotifications'), { skeletonType: 'notification' });
const Schedule = createLazyRoute(() => import('./pages/Schedule'), { skeletonType: 'table' });
const Attendance = createLazyRoute(() => import('./pages/Attendance'), { skeletonType: 'table' });
const StudentAIAssistant = createLazyRoute(() => import('./pages/StudentAIAssistant'), { skeletonType: 'card' });
const StudentNotifications = createLazyRoute(() => import('./pages/StudentNotifications'), { skeletonType: 'notification' });
const Profile = createLazyRoute(() => import('./pages/Profile'), { skeletonType: 'profile' });
const ProfessorProfile = createLazyRoute(() => import('./pages/ProfessorProfile'), { skeletonType: 'profile' });
const ComingSoon = createLazyRoute(() => import('./pages/ComingSoon'), { skeletonType: 'card' });

function App() {
  // Temporarily disabled service worker to fix critical errors
  // React.useEffect(() => {
  //   register({
  //     onSuccess: (registration) => {
  //       console.log('Service Worker registered successfully:', registration);
  //     },
  //     onUpdate: (registration) => {
  //       console.log('Service Worker updated:', registration);
  //       // You can show a notification to the user about the update
  //     },
  //     onOfflineReady: () => {
  //       console.log('App is ready for offline use');
  //       // You can show a notification to the user
  //     },
  //   });
  // }, []);

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <QueryProvider>
          <ToastProvider>
            <AuthProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Navigate to="/login" replace />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/student-dashboard" element={<StudentDashboard />} />
                  <Route path="/professor-dashboard" element={<ProfessorDashboard />} />
                  <Route path="/professor-courses" element={<MyCourses />} />
                  <Route path="/professor-attendance" element={<ProfessorAttendance />} />
                  <Route path="/professor-chatbot" element={<ProfessorChatbot />} />
                  <Route path="/professor-notifications" element={<ProfessorNotifications />} />
                  <Route path="/schedule" element={<Schedule />} />
                  <Route path="/attendance" element={<Attendance />} />
                  <Route path="/student-chatbot" element={<Navigate to="/student-ai-assistant" replace />} />
                  <Route path="/student-ai-assistant" element={<StudentAIAssistant />} />
                  <Route path="/notifications" element={<Navigate to="/student-notifications" replace />} />
                  <Route path="/student-notifications" element={<StudentNotifications />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/professor-profile" element={<ProfessorProfile />} />
                  <Route path="/reshbr" element={<ComingSoon title="Reshbr." />} />
                  <Route path="/ovvp" element={<ComingSoon title="OVVP" />} />
                </Routes>
              </BrowserRouter>
            </AuthProvider>
          </ToastProvider>
        </QueryProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
