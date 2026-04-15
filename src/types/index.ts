// All TypeScript interfaces for GovBridge

export type Language = 'en' | 'hi';

export type Category =
  | 'agriculture'
  | 'education'
  | 'health'
  | 'finance'
  | 'women'
  | 'housing'
  | 'skill'
  | 'social';

export type Occupation =
  | 'farmer'
  | 'student'
  | 'daily_wage'
  | 'govt_employee'
  | 'self_employed'
  | 'senior_citizen'
  | 'other';

export type Gender = 'male' | 'female' | 'other' | 'prefer_not_to_say';
export type Category_Caste = 'general' | 'obc' | 'sc' | 'st';

export interface UserProfile {
  id?: string;
  name?: string;
  state?: string;
  occupation?: Occupation;
  annual_income?: string;
  gender?: Gender;
  caste_category?: Category_Caste;
  languages_preferred?: Language[];
  age?: number;
}

export interface SchemeDocument {
  name: string;
  description: string;
  download_url?: string;
}

export interface SchemeStep {
  step_number: number;
  title: string;
  description: string;
  estimated_time?: string;
}

export interface SchemeContact {
  office?: string;
  phone?: string;
  email?: string;
  website?: string;
}

export interface SchemeEligibilityCriteria {
  criterion: string;
  user_matches?: boolean;
  note?: string;
}

export interface Scheme {
  id: string;
  name: string;
  name_hi?: string;
  ministry: string;
  category: Category;
  benefit_summary: string;
  benefit_amount?: string;
  deadline?: string;
  days_to_deadline?: number;
  total_beneficiaries?: string;
  application_mode?: string;
  eligibility_confidence: number; // 0-100
  overview?: string;
  eligibility?: SchemeEligibilityCriteria[];
  eligibility_summary?: string;
  documents?: SchemeDocument[];
  documents_required?: string[];
  steps?: SchemeStep[];
  how_to_apply?: string[];
  contact?: SchemeContact;
  official_url?: string;
  logo_url?: string;
  image_url?: string;
  is_saved?: boolean;
}

export interface Task {
  id: string;
  scheme_id?: string;
  scheme_name?: string;
  description: string;
  due_date?: string;
  is_completed: boolean;
  created_at: string;
}

export interface SearchRequest {
  query: string;
  language?: Language;
  profile?: UserProfile;
  image_url?: string;
  exclude_ids?: string[];
}

export interface SearchResponse {
  schemes: Scheme[];
  query_understood?: string;
  language_detected?: Language;
}

export interface ApiError {
  message: string;
  code?: string;
}
