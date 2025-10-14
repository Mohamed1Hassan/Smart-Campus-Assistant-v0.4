import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import ProfessorDashboard from './pages/ProfessorDashboard';
import MyCourses from './pages/MyCourses';
import ProfessorAttendance from './pages/ProfessorAttendance';
import ProfessorChatbot from './pages/ProfessorChatbot';
import ProfessorNotifications from './pages/ProfessorNotifications';
import Schedule from './pages/Schedule';
import Attendance from './pages/Attendance';
import StudentChatbot from './pages/StudentChatbot';
import StudentAIAssistant from './pages/StudentAIAssistant';
import Notifications from './pages/Notifications';
import StudentNotifications from './pages/StudentNotifications';
import Profile from './pages/Profile';
import ProfessorProfile from './pages/ProfessorProfile';
import ComingSoon from './pages/ComingSoon';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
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
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
