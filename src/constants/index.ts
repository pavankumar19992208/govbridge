export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const QUICK_PROMPTS = [
  { id: '1',  label: 'Farmer schemes in AP',             label_hi: 'आंध्र प्रदेश में किसान योजनाएं',  icon: '🌾' },
  { id: '2',  label: 'Student scholarships',             label_hi: 'छात्र छात्रवृत्ति',               icon: '🎓' },
  { id: '3',  label: "Women's welfare schemes",          label_hi: 'महिला कल्याण योजनाएं',            icon: '👩' },
  { id: '4',  label: 'Daily wage worker benefits',       label_hi: 'दैनिक मजदूर लाभ',                icon: '🏗️' },
  { id: '5',  label: 'Senior citizen pension',           label_hi: 'वरिष्ठ नागरिक पेंशन',           icon: '👴' },
  { id: '6',  label: 'Housing schemes',                  label_hi: 'आवास योजनाएं',                   icon: '🏠' },
  { id: '7',  label: 'Skill development',                label_hi: 'कौशल विकास',                    icon: '🔧' },
  { id: '8',  label: 'Health insurance',                 label_hi: 'स्वास्थ्य बीमा',                icon: '🏥' },
  // ── Student focused prompts ──────────────────────────────────────────────
  { id: '9',  label: 'Merit cum means scholarship',      label_hi: 'मेरिट कम मीन्स छात्रवृत्ति',   icon: '🏅' },
  { id: '10', label: 'SC/ST student scholarship',        label_hi: 'SC/ST छात्र छात्रवृत्ति',       icon: '📚' },
  { id: '11', label: 'OBC scholarship for students',     label_hi: 'OBC छात्र छात्रवृत्ति',         icon: '📖' },
  { id: '12', label: 'Minority scholarship scheme',      label_hi: 'अल्पसंख्यक छात्रवृत्ति',       icon: '🕌' },
  { id: '13', label: 'NMMSS scholarship exam',           label_hi: 'NMMSS परीक्षा छात्रवृत्ति',    icon: '✏️' },
  { id: '14', label: 'PM scholarship for higher study',  label_hi: 'PM उच्च अध्ययन छात्रवृत्ति',  icon: '🏛️' },
  { id: '15', label: 'Laptop and tablet scheme student', label_hi: 'लैपटॉप/टैबलेट योजना छात्र',   icon: '💻' },
  { id: '16', label: 'Free coaching scheme',             label_hi: 'निःशुल्क कोचिंग योजना',        icon: '📝' },
];

export const CATEGORIES = {
  agriculture: { label: 'Agriculture', label_hi: 'कृषि', color: '#138A6E', bg: '#E6F5F1' },
  education: { label: 'Education', label_hi: 'शिक्षा', color: '#1B6CA8', bg: '#E8F1F9' },
  health: { label: 'Health', label_hi: 'स्वास्थ्य', color: '#C0392B', bg: '#FBEAE9' },
  finance: { label: 'Finance', label_hi: 'वित्त', color: '#B45309', bg: '#FEF3E2' },
  women: { label: 'Women', label_hi: 'महिला', color: '#9B59B6', bg: '#F5EEF8' },
  housing: { label: 'Housing', label_hi: 'आवास', color: '#0E7490', bg: '#E0F7FA' },
  skill: { label: 'Skill Dev', label_hi: 'कौशल', color: '#2E86AB', bg: '#E3F2FD' },
  social: { label: 'Social', label_hi: 'सामाजिक', color: '#6B6963', bg: '#F5F4F0' },
};

export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman & Nicobar Islands', 'Chandigarh', 'Dadra & Nagar Haveli and Daman & Diu',
  'Delhi', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const INCOME_BRACKETS = [
  'Below ₹1 Lakh', '₹1-2 Lakh', '₹2-3 Lakh', '₹3-5 Lakh',
  '₹5-8 Lakh', '₹8-12 Lakh', 'Above ₹12 Lakh',
];
