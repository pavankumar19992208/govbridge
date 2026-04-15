import React from 'react';
import { Trash2, CheckSquare2, Square } from 'lucide-react';
import type { Task } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useMutation } from '@tanstack/react-query';
import { updateTask, deleteTask } from '../../api/tasks';
import { formatDate, cn } from '../../utils';
import { useI18n } from '../../hooks/useI18n';
import toast from 'react-hot-toast';

interface TaskItemProps {
  task: Task;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task }) => {
  const { updateTask: updateStore, removeTask } = useAppStore();
  const { t } = useI18n();

  const toggleMutation = useMutation({
    mutationFn: () => updateTask(task.id, { is_completed: !task.is_completed }),
    onSuccess: (updated) => updateStore(task.id, { is_completed: updated.is_completed }),
    onError: () => toast.error('Failed to update task'),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: () => removeTask(task.id),
    onError: () => toast.error('Failed to delete task'),
  });

  return (
    <li className="flex items-start gap-3 py-3 border-b border-brand-border last:border-0">
      <button
        onClick={() => toggleMutation.mutate()}
        aria-label={task.is_completed ? 'Mark as incomplete' : t('tasks.markDone')}
        aria-pressed={task.is_completed}
        className="mt-0.5 text-primary hover:text-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
      >
        {task.is_completed
          ? <CheckSquare2 size={18} aria-hidden="true" />
          : <Square size={18} aria-hidden="true" />}
      </button>

      <div className="flex-1 min-w-0">
        <p className={cn('text-sm font-medium', task.is_completed && 'line-through text-brand-text-hint')}>
          {task.description}
        </p>
        {task.scheme_name && (
          <p className="text-xs text-brand-text-hint mt-0.5">{task.scheme_name}</p>
        )}
        {task.due_date && (
          <p className="text-xs text-brand-text-secondary mt-0.5">
            {t('tasks.dueDate')}: {formatDate(task.due_date)}
          </p>
        )}
      </div>

      <button
        onClick={() => deleteMutation.mutate()}
        aria-label={t('tasks.delete')}
        className="text-brand-text-hint hover:text-error transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-error rounded"
      >
        <Trash2 size={14} aria-hidden="true" />
      </button>
    </li>
  );
};

export const TaskPanel: React.FC = () => {
  const { tasks } = useAppStore();
  const { t } = useI18n();
  const pending = tasks.filter((t) => !t.is_completed);
  const done = tasks.filter((t) => t.is_completed);

  if (!tasks.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center gap-4" role="status">
        <div className="w-16 h-16 rounded-full bg-secondary-light flex items-center justify-center text-2xl" aria-hidden="true">✓</div>
        <div>
          <p className="font-semibold text-brand-text">{t('tasks.empty')}</p>
          <p className="text-sm text-brand-text-secondary mt-1">{t('tasks.emptyHint')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pending.length > 0 && (
        <section aria-labelledby="pending-tasks-heading">
          <h2 id="pending-tasks-heading" className="text-sm font-semibold text-brand-text-secondary uppercase tracking-wide mb-3">
            Pending ({pending.length})
          </h2>
          <ul className="card px-4 py-1" aria-label="Pending tasks">
            {pending.map((task) => <TaskItem key={task.id} task={task} />)}
          </ul>
        </section>
      )}
      {done.length > 0 && (
        <section aria-labelledby="done-tasks-heading">
          <h2 id="done-tasks-heading" className="text-sm font-semibold text-brand-text-secondary uppercase tracking-wide mb-3">
            {t('tasks.completed')} ({done.length})
          </h2>
          <ul className="card px-4 py-1" aria-label="Completed tasks">
            {done.map((task) => <TaskItem key={task.id} task={task} />)}
          </ul>
        </section>
      )}
    </div>
  );
};
