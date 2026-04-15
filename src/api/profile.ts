import api from './client';
import type { UserProfile } from '../types';

export const getProfile = async (): Promise<UserProfile> => {
  const { data } = await api.get<UserProfile>('/api/profile');
  return data;
};

export const saveProfile = async (profile: UserProfile): Promise<UserProfile> => {
  const { data } = await api.post<UserProfile>('/api/profile', profile);
  return data;
};
