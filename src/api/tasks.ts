import api from './client';
import type { Task } from '../types';

export const getTasks = async (): Promise<Task[]> => {
  const { data } = await api.get<Task[]>('/api/tasks');
  return data;
};

export const createTask = async (task: Omit<Task, 'id' | 'created_at'>): Promise<Task> => {
  const { data } = await api.post<Task>('/api/tasks', task);
  return data;
};

export const updateTask = async (id: string, updates: Partial<Task>): Promise<Task> => {
  const { data } = await api.patch<Task>(`/api/tasks/${id}`, updates);
  return data;
};

export const deleteTask = async (id: string): Promise<void> => {
  await api.delete(`/api/tasks/${id}`);
};
