import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuth();
  
  const [role, setRole] = useState<'student' | 'professor'>('student');
  const [universityId, setUniversityId] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    // Basic validation
    if (!universityId.trim()) {
      setLocalError('University ID is required');
      return;
    }

    if (!/^\d{8}$/.test(universityId)) {
      setLocalError('University ID must be exactly 8 digits');
      return;
    }

    if (!password.trim()) {
      setLocalError('Password is required');
      return;
    }

    if (!/^[1-9]\d{0,8}$/.test(password)) {
      setLocalError('Password must be 1-9 digits');
      return;
    }

    try {
      await login(universityId, password);
      
      // Navigation will be handled by the auth context or protected routes
      // For now, navigate based on role
      if (role === 'student') {
        navigate('/student-dashboard');
      } else {
        navigate('/professor-dashboard');
      }
    } catch (err: any) {
      setLocalError(err.message || 'Login failed. Please try again.');
    }
  };

  const displayError = localError || error;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-darkBg flex transition-colors duration-200">
      <div className="hidden lg:flex lg:w-1/2 bg-gray-50 dark:bg-darkBg items-center justify-center p-12 transition-colors duration-200">
        <div className="max-w-lg">
          <img
            src="/src/assets/2.png"
            alt="Smart Campus Illustration"
            className="w-full h-auto"
            style={{
              imageRendering: 'high-quality',
              WebkitImageRendering: 'high-quality',
              MozImageRendering: 'high-quality',
              msImageRendering: 'high-quality'
            }}
          />
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-cardDark rounded-2xl shadow-lg p-10 transition-colors duration-200">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-2">
                <BookOpen className="w-10 h-10 text-blue-600 dark:text-blue-400" strokeWidth={2} />
                <h1 className="text-3xl font-bold text-gray-800 dark:text-textDark transition-colors duration-200">
                  Smart Campus<br />Assistant
                </h1>
              </div>
            </div>

            <div className="flex border-b border-gray-200 dark:border-gray-700 mb-8 transition-colors duration-200">
              <button
                onClick={() => setRole('student')}
                className={`flex-1 pb-3 text-base font-medium transition-colors relative ${
                  role === 'student'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Student
                {role === 'student' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
                )}
              </button>
              <button
                onClick={() => setRole('professor')}
                className={`flex-1 pb-3 text-base font-medium transition-colors relative ${
                  role === 'professor'
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                Professor
                {role === 'professor' && (
                  <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400" />
                )}
              </button>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Error Display */}
              {displayError && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-red-800 dark:text-red-200 font-medium">
                      {displayError}
                    </p>
                  </div>
                </div>
              )}

              <div>
                <input
                  type="text"
                  placeholder="University ID (8 digits)"
                  value={universityId}
                  onChange={(e) => {
                    setUniversityId(e.target.value);
                    if (displayError) {
                      setLocalError('');
                      clearError();
                    }
                  }}
                  disabled={isLoading}
                  maxLength={8}
                  pattern="[0-9]{8}"
                  className="w-full px-4 py-3.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-textDark placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-darkBg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div>
                <input
                  type="password"
                  placeholder="Password (1-9 digits)"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (displayError) {
                      setLocalError('');
                      clearError();
                    }
                  }}
                  disabled={isLoading}
                  maxLength={9}
                  pattern="[1-9][0-9]{0,8}"
                  className="w-full px-4 py-3.5 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-textDark placeholder-gray-400 dark:placeholder-gray-500 bg-white dark:bg-darkBg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>

              <div className="text-right">
                <a
                  href="#"
                  className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  Forgot password?
                </a>
              </div>

              <button
                type="submit"
                disabled={isLoading}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-sm flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Login'
                )}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400 transition-colors duration-200">
                Smart Campus Assistant 0.2025
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
