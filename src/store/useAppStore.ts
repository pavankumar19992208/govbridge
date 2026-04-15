import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Language, Scheme, Task, UserProfile } from '../types';

interface AppState {
  profile: UserProfile | null;
  language: Language;
  savedSchemes: string[];
  currentQuery: string;
  searchResults: Scheme[];
  isSearching: boolean;
  tasks: Task[];

  // Actions
  setProfile: (profile: UserProfile | null) => void;
  setLanguage: (language: Language) => void;
  toggleSaveScheme: (schemeId: string) => void;
  setQuery: (query: string) => void;
  setResults: (results: Scheme[]) => void;
  setSearching: (isSearching: boolean) => void;
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  removeTask: (id: string) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      profile: null,
      language: 'en',
      savedSchemes: [],
      currentQuery: '',
      searchResults: [],
      isSearching: false,
      tasks: [],

      setProfile: (profile) => set({ profile }),
      setLanguage: (language) => set({ language }),
      toggleSaveScheme: (schemeId) =>
        set((state) => ({
          savedSchemes: state.savedSchemes.includes(schemeId)
            ? state.savedSchemes.filter((id) => id !== schemeId)
            : [...state.savedSchemes, schemeId],
        })),
      setQuery: (currentQuery) => set({ currentQuery }),
      setResults: (searchResults) => set({ searchResults }),
      setSearching: (isSearching) => set({ isSearching }),
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) =>
        set((state) => ({
          tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        })),
      removeTask: (id) => set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) })),
    }),
    {
      name: 'govbridge-store',
      partialize: (state) => ({
        profile: state.profile,
        language: state.language,
        savedSchemes: state.savedSchemes,
      }),
    }
  )
);
