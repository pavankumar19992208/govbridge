import React from 'react';
import { TaskPanel } from '../components/tasks/TaskPanel';
import { useI18n } from '../hooks/useI18n';

export const TasksPage: React.FC = () => {
  const { t } = useI18n();
  return (
    <main id="main-content" className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-brand-text mb-6">{t('tasks.title')}</h1>
      <TaskPanel />
    </main>
  );
};
