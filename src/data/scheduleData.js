export const scheduleData = [
  {
    day: "Sunday",
    classes: [
      {
        time: "8:00 AM - 9:30 AM",
        subject: "Machine Learning",
        room: "A105",
        instructor: "Dr. Ahmed Hassan"
      },
      {
        time: "10:00 AM - 11:30 AM",
        subject: "Operating Systems",
        room: "B203",
        instructor: "Dr. Sarah Ali"
      },
      {
        time: "2:00 PM - 3:30 PM",
        subject: "Databases",
        room: "C301",
        instructor: "Dr. Mohamed El-Sayed"
      }
    ]
  },
  {
    day: "Monday",
    classes: [
      {
        time: "9:00 AM - 10:30 AM",
        subject: "Linear Algebra",
        room: "A201",
        instructor: "Dr. Fatima Al-Zahra"
      },
      {
        time: "11:00 AM - 12:30 PM",
        subject: "Artificial Intelligence",
        room: "B105",
        instructor: "Dr. Omar Khalil"
      },
      {
        time: "1:00 PM - 2:30 PM",
        subject: "Machine Learning",
        room: "A105",
        instructor: "Dr. Ahmed Hassan"
      },
      {
        time: "3:00 PM - 4:30 PM",
        subject: "Operating Systems",
        room: "B203",
        instructor: "Dr. Sarah Ali"
      }
    ]
  },
  {
    day: "Tuesday",
    classes: [
      {
        time: "8:30 AM - 10:00 AM",
        subject: "Databases",
        room: "C301",
        instructor: "Dr. Mohamed El-Sayed"
      },
      {
        time: "10:30 AM - 12:00 PM",
        subject: "Linear Algebra",
        room: "A201",
        instructor: "Dr. Fatima Al-Zahra"
      },
      {
        time: "2:00 PM - 3:30 PM",
        subject: "Artificial Intelligence",
        room: "B105",
        instructor: "Dr. Omar Khalil"
      }
    ]
  },
  {
    day: "Wednesday",
    classes: [
      {
        time: "9:00 AM - 10:30 AM",
        subject: "Machine Learning",
        room: "A105",
        instructor: "Dr. Ahmed Hassan"
      },
      {
        time: "11:00 AM - 12:30 PM",
        subject: "Operating Systems",
        room: "B203",
        instructor: "Dr. Sarah Ali"
      },
      {
        time: "1:00 PM - 2:30 PM",
        subject: "Databases",
        room: "C301",
        instructor: "Dr. Mohamed El-Sayed"
      },
      {
        time: "3:00 PM - 4:30 PM",
        subject: "Linear Algebra",
        room: "A201",
        instructor: "Dr. Fatima Al-Zahra"
      }
    ]
  },
  {
    day: "Thursday",
    classes: [
      {
        time: "8:00 AM - 9:30 AM",
        subject: "Artificial Intelligence",
        room: "B105",
        instructor: "Dr. Omar Khalil"
      },
      {
        time: "10:00 AM - 11:30 AM",
        subject: "Machine Learning",
        room: "A105",
        instructor: "Dr. Ahmed Hassan"
      },
      {
        time: "2:00 PM - 3:30 PM",
        subject: "Operating Systems",
        room: "B203",
        instructor: "Dr. Sarah Ali"
      }
    ]
  }
];

export const getCurrentDay = () => {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  return today;
};

export const getSubjectColor = (subject) => {
  const colors = {
    'Machine Learning': 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300',
    'Operating Systems': 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300',
    'Databases': 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300',
    'Linear Algebra': 'bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-300',
    'Artificial Intelligence': 'bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-300'
  };
  return colors[subject] || 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-300';
};
