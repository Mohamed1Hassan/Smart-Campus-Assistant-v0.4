import { Mail, Phone, Calendar, MapPin, AlertCircle, Building, GraduationCap, Clock, BookOpen } from 'lucide-react';

interface ProfessorProfileFormProps {
  profile: {
    name: string;
    email: string;
    phone: string;
    dob: string;
    address: string;
    department: string;
    title: string;
    officeHours: string;
    researchInterests: string;
    emergencyContact: string;
  };
  isEditing: boolean;
  onChange: (field: string, value: string) => void;
}

export default function ProfessorProfileForm({ profile, isEditing, onChange }: ProfessorProfileFormProps) {
  const inputClass = isEditing
    ? 'w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all bg-white dark:bg-gray-700 text-gray-900 dark:text-textDark'
    : 'w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-700/50 border border-transparent rounded-lg text-gray-700 dark:text-textDark';

  return (
    <div className="bg-white dark:bg-cardDark rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-xl font-bold text-gray-900 dark:text-textDark mb-6">Personal Information</h2>

      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-textDark mb-2">
            Full Name
          </label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => onChange('name', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="Enter your full name"
            aria-label="Full name"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <Mail className="w-4 h-4" />
            Email Address
          </label>
          <input
            type="email"
            value={profile.email}
            onChange={(e) => onChange('email', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="your.email@university.edu"
            aria-label="Email address"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <Phone className="w-4 h-4" />
            Phone Number
          </label>
          <input
            type="tel"
            value={profile.phone}
            onChange={(e) => onChange('phone', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="+20 10 1234 5678"
            aria-label="Phone number"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <Calendar className="w-4 h-4" />
            Date of Birth
          </label>
          <input
            type="date"
            value={profile.dob}
            onChange={(e) => onChange('dob', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            aria-label="Date of birth"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <MapPin className="w-4 h-4" />
            Office Address
          </label>
          <textarea
            value={profile.address}
            onChange={(e) => onChange('address', e.target.value)}
            disabled={!isEditing}
            rows={2}
            className={inputClass}
            placeholder="Enter your office address"
            aria-label="Office address"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <Building className="w-4 h-4" />
            Department
          </label>
          <input
            type="text"
            value={profile.department}
            onChange={(e) => onChange('department', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="Computer Science"
            aria-label="Department"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <GraduationCap className="w-4 h-4" />
            Academic Title
          </label>
          <input
            type="text"
            value={profile.title}
            onChange={(e) => onChange('title', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="Associate Professor"
            aria-label="Academic title"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <Clock className="w-4 h-4" />
            Office Hours
          </label>
          <input
            type="text"
            value={profile.officeHours}
            onChange={(e) => onChange('officeHours', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="Mon-Wed 10:00-12:00, Thu 14:00-16:00"
            aria-label="Office hours"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Research Interests
          </label>
          <textarea
            value={profile.researchInterests}
            onChange={(e) => onChange('researchInterests', e.target.value)}
            disabled={!isEditing}
            rows={3}
            className={inputClass}
            placeholder="Machine Learning, Artificial Intelligence, Data Science"
            aria-label="Research interests"
          />
        </div>

        <div>
          <label className="flex text-sm font-medium text-gray-700 mb-2 items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Emergency Contact
          </label>
          <input
            type="tel"
            value={profile.emergencyContact}
            onChange={(e) => onChange('emergencyContact', e.target.value)}
            disabled={!isEditing}
            className={inputClass}
            placeholder="+20 10 9876 5432"
            aria-label="Emergency contact"
          />
        </div>
      </div>
    </div>
  );
}
