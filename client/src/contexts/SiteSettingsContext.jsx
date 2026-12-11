import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const DEFAULT_SETTINGS = {
  instituteName: 'MERIT EDUCATION',
  tagline: 'Learn Today, Lead Tomorrow',
  teacherName: 'Naval Sir',
  teacherPhotoUrl: '',
  teacherIntro:
    'Dedicated English educator at Merit Education, guiding students in spoken English, grammar foundations, vocabulary building, and confident communication.',
  teacherQualifications: '',
  teacherExperience: '',
  teacherPhilosophy:
    'Strong communication begins with clarity in fundamentals, consistent daily practice, and a supportive learning environment where every student can grow with confidence.',
  teachingSubjects:
    'Spoken English, English Grammar, Vocabulary, Daily Use English Sentences, Reading Practice, Writing Practice, Pronunciation, Personality Development, Communication Skills',
  instituteIntro:
    'MERIT EDUCATION is a dedicated English learning institute in Dumra, Sitamarhi, committed to providing free, structured, and accessible English study materials and interactive practice quizzes for learners.',
  instituteMission:
    'To empower every student with free access to quality English grammar resources, practical vocabulary, and self-assessment quizzes without financial barriers.',
  address: 'Shanti Nagar, Dumra, Sitamarhi, Bihar, India. Near SBI Bank.',
  phone: '7323939353',
  whatsapp: '7323939353',
  email: 'contact@meriteducation.in',
  mapUrl: 'https://www.google.com/maps/search/?api=1&query=Shanti+Nagar+Dumra+Sitamarhi+Bihar',
};

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await api.get('/settings/public');
      if (data && data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch {
      // Fallback to defaults if backend isn't reachable yet
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSettings();
  }, [refreshSettings]);

  return (
    <SiteSettingsContext.Provider value={{ settings, loading, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    return { settings: DEFAULT_SETTINGS, loading: false, refreshSettings: async () => {} };
  }
  return ctx;
}
