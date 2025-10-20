import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Save, Trash2, User } from 'lucide-react';
import DashboardLayout from '../components/common/DashboardLayout';
import ProfileHeader from '../components/ProfileHeader';
import ProfessorProfileForm from '../components/ProfessorProfileForm';
import AccountSettings from '../components/AccountSettings';
import ProfessorAcademicSummary from '../components/ProfessorAcademicSummary';

const initialProfile = {
  id: "P20251001",
  name: "Dr. Sarah Johnson",
  email: "sarah.johnson@university.edu",
  phone: "+20 10 1234 5678",
  dob: "1985-03-15",
  address: "Faculty Building, Room 205, Cairo University",
  department: "Computer Science",
  title: "Associate Professor",
  officeHours: "Mon-Wed 10:00-12:00, Thu 14:00-16:00",
  researchInterests: "Machine Learning, Artificial Intelligence, Data Science",
  notificationsEnabled: true,
  avatarUrl: null,
  emergencyContact: "+20 10 9876 5432"
};

export default function ProfessorProfile() {
  const [profile, setProfile] = useState(initialProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [originalProfile, setOriginalProfile] = useState(initialProfile);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const handleToggleEdit = () => {
    if (isEditing) {
      setProfile(originalProfile);
      setAvatarFile(null);
    } else {
      setOriginalProfile(profile);
    }
    setIsEditing(!isEditing);
  };

  const handleFieldChange = (field: string, value: string) => {
    setProfile({ ...profile, [field]: value });
  };

  const handleAvatarChange = (file: File | null) => {
    setAvatarFile(file);
  };

  const handleNotificationToggle = () => {
    setProfile({ ...profile, notificationsEnabled: !profile.notificationsEnabled });
  };

  const validateForm = () => {
    if (!profile.name.trim()) {
      alert('Name is required');
      return false;
    }
    if (!profile.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
      alert('Valid email is required');
      return false;
    }
    if (!profile.phone.trim()) {
      alert('Phone number is required');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setOriginalProfile(profile);
    setIsEditing(false);

    const successToast = document.createElement('div');
    successToast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-fade-in';
    successToast.innerHTML = `
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
      </svg>
      <span>Profile updated successfully!</span>
    `;
    document.body.appendChild(successToast);

    setTimeout(() => {
      successToast.remove();
    }, 3000);
  };

  const handleDeleteAccount = () => {
    setShowDeleteModal(false);
    alert('Account deletion requested. This feature requires backend implementation.');
  };

  return (
    <DashboardLayout 
      userName={profile.name}
      userAvatar={profile.avatarUrl || undefined}
      userType="professor"
      showSyncButton={false}
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <Link
            to="/professor-dashboard"
            className="flex items-center gap-2 text-gray-600 dark:text-mutedDark hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            aria-label="Back to Dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium">Back to Dashboard</span>
          </Link>
        </div>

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
              className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl flex items-center justify-center shadow-lg"
            >
              <User className="w-9 h-9 text-white" />
            </motion.div>
            <div className="flex-1">
              <motion.h1 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="text-4xl lg:text-5xl font-bold text-gray-900 dark:text-textDark mb-2"
              >
                My Profile
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="text-gray-600 dark:text-mutedDark text-lg lg:text-xl"
              >
                Manage your personal information and account settings
              </motion.p>
            </div>
          </div>
        </motion.div>

        <div className="space-y-6">
          <ProfileHeader
            profile={profile}
            isEditing={isEditing}
            onToggleEdit={handleToggleEdit}
            onAvatarChange={handleAvatarChange}
            userType="professor"
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <ProfessorProfileForm
                profile={profile}
                isEditing={isEditing}
                onChange={handleFieldChange}
              />

              <AccountSettings
                notificationsEnabled={profile.notificationsEnabled}
                onNotificationToggle={handleNotificationToggle}
              />
            </div>

            <div className="space-y-6">
              <ProfessorAcademicSummary
                currentCourses={4}
                totalStudents={120}
                researchProjects={3}
              />

              {isEditing && (
                <div className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-textDark mb-4">Actions</h3>

                  <div className="space-y-3">
                    <button
                      onClick={handleSave}
                      className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all hover:shadow-md flex items-center justify-center gap-2 font-medium"
                      aria-label="Save changes"
                    >
                      <Save className="w-5 h-5" />
                      Save Changes
                    </button>

                    <button
                      onClick={handleToggleEdit}
                      className="w-full px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-textDark rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all font-medium"
                      aria-label="Cancel changes"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={() => setShowDeleteModal(true)}
                      className="w-full px-4 py-3 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all flex items-center justify-center gap-2 font-medium border border-red-200"
                      aria-label="Delete account"
                    >
                      <Trash2 className="w-5 h-5" />
                      Delete Account
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-cardDark rounded-xl shadow-xl max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 dark:text-textDark mb-2">Delete Account</h3>
            <p className="text-gray-600 dark:text-mutedDark mb-6">
              Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently removed.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDeleteAccount}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Delete Account
              </button>
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 px-4 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-textDark rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
