import api from './client';

export const transcribeVoice = async (audioBlob: Blob): Promise<{ transcript: string }> => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'voice.webm');
  const { data } = await api.post<{ transcript: string }>('/api/voice/transcribe', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const analyzeUpload = async (file: File): Promise<{ description: string; extracted_fields?: Record<string, string> }> => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await api.post('/api/upload/analyze', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};
