import api from './client';
import type { Language, Scheme, SearchRequest, SearchResponse, UserProfile } from '../types';
import { useAppStore } from '../store/useAppStore';

export const searchSchemes = async (request: SearchRequest): Promise<SearchResponse> => {
  const { data } = await api.post<SearchResponse>('/api/schemes/search', request);
  return data;
};

export const getSchemeById = async (id: string, language?: Language): Promise<Scheme> => {
  // Always check the local store cache first since our search endpoint 
  // generates transient schemes that are not persisted to the backend DB
  const state = useAppStore.getState();
  const cached = state.searchResults.find(s => s.id === id);
  if (cached) return cached;

  const { data } = await api.get<Scheme>(`/api/schemes/${id}`, { params: { language, session_id: 'local-session' } });
  return data;
};

export const saveScheme = async (schemeId: string): Promise<void> => {
  await api.post('/api/schemes/save', { scheme_id: schemeId, session_id: 'local-session' });
};

export const getSavedSchemes = async (): Promise<Scheme[]> => {
  const { data } = await api.get<Scheme[]>('/api/schemes/saved', { params: { session_id: 'local-session' } });
  return data;
};
