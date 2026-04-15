import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { saveProfile } from '../../api/profile';
import type { UserProfile, Occupation, Gender, Category_Caste, Language } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useI18n } from '../../hooks/useI18n';
import { INDIAN_STATES, INCOME_BRACKETS } from '../../constants';
import { cn } from '../../utils';
import toast from 'react-hot-toast';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const OCCUPATIONS: { value: Occupation; label: string }[] = [
  { value: 'farmer', label: 'Farmer' },
  { value: 'student', label: 'Student' },
  { value: 'daily_wage', label: 'Daily wage worker' },
  { value: 'govt_employee', label: 'Government employee' },
  { value: 'self_employed', label: 'Self-employed' },
  { value: 'senior_citizen', label: 'Senior citizen' },
  { value: 'other', label: 'Other' },
];

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({ isOpen, onClose }) => {
  const { profile, setProfile } = useAppStore();
  const { t } = useI18n();
  const [form, setForm] = useState<UserProfile>(profile || {});

  const saveMutation = useMutation({
    mutationFn: saveProfile,
    onSuccess: (saved) => {
      setProfile(saved);
      toast.success('Profile saved!');
      onClose();
    },
    onError: () => {
      // If backend not available, save locally
      setProfile(form);
      toast.success('Profile saved locally!');
      onClose();
    },
  });

  const fields = ['name', 'state', 'occupation', 'annual_income', 'gender', 'caste_category', 'age'] as const;
  const filled = fields.filter((f) => form[f]);
  const completeness = Math.round((filled.length / fields.length) * 100);

  const field = (key: keyof UserProfile, label: string, children: React.ReactNode) => (
    <div className="flex flex-col gap-1">
      <label htmlFor={`profile-${key}`} className="text-xs font-semibold text-brand-text-secondary uppercase tracking-wide">
        {label}
      </label>
      {children}
    </div>
  );

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/30 z-50"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={cn(
          'fixed right-0 top-0 bottom-0 w-full max-w-sm bg-brand-surface z-50 shadow-xl',
          'flex flex-col overflow-hidden'
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-drawer-title"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-brand-border">
          <h2 id="profile-drawer-title" className="font-bold text-brand-text text-lg">{t('profile.title')}</h2>
          <button onClick={onClose} aria-label={t('common.close')} className="p-1.5 rounded-full hover:bg-brand-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {/* Completeness bar */}
        <div className="px-5 py-3 bg-brand-bg border-b border-brand-border">
          <div className="flex items-center justify-between text-xs text-brand-text-secondary mb-1.5">
            <span>{t('profile.completeness')}</span>
            <span className="font-semibold">{completeness}%</span>
          </div>
          <div className="w-full h-2 bg-brand-border rounded-pill" role="progressbar" aria-valuenow={completeness} aria-valuemin={0} aria-valuemax={100}>
            <div
              className="h-2 rounded-pill bg-secondary transition-all duration-300"
              style={{ width: `${completeness}%` }}
            />
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {field('name', t('profile.name'), (
            <input
              id="profile-name"
              type="text"
              className="input-base"
              value={form.name || ''}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Enter your name"
              aria-label={t('profile.name')}
            />
          ))}

          {field('state', t('profile.state'), (
            <select
              id="profile-state"
              className="input-base"
              value={form.state || ''}
              onChange={(e) => setForm({ ...form, state: e.target.value })}
              aria-label={t('profile.state')}
            >
              <option value="">Select state</option>
              {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          ))}

          {field('occupation', t('profile.occupation'), (
            <select
              id="profile-occupation"
              className="input-base"
              value={form.occupation || ''}
              onChange={(e) => setForm({ ...form, occupation: e.target.value as Occupation })}
              aria-label={t('profile.occupation')}
            >
              <option value="">Select occupation</option>
              {OCCUPATIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ))}

          {field('annual_income', t('profile.income'), (
            <select
              id="profile-annual_income"
              className="input-base"
              value={form.annual_income || ''}
              onChange={(e) => setForm({ ...form, annual_income: e.target.value })}
              aria-label={t('profile.income')}
            >
              <option value="">Select income range</option>
              {INCOME_BRACKETS.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
          ))}

          {field('gender', t('profile.gender'), (
            <select
              id="profile-gender"
              className="input-base"
              value={form.gender || ''}
              onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
              aria-label={t('profile.gender')}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
              <option value="prefer_not_to_say">Prefer not to say</option>
            </select>
          ))}

          {field('caste_category', t('profile.caste'), (
            <select
              id="profile-caste_category"
              className="input-base"
              value={form.caste_category || ''}
              onChange={(e) => setForm({ ...form, caste_category: e.target.value as Category_Caste })}
              aria-label={t('profile.caste')}
            >
              <option value="">Select category</option>
              <option value="general">General</option>
              <option value="obc">OBC</option>
              <option value="sc">SC</option>
              <option value="st">ST</option>
            </select>
          ))}

          {field('age', t('profile.age'), (
            <input
              id="profile-age"
              type="number"
              min={1}
              max={120}
              className="input-base"
              value={form.age || ''}
              onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
              aria-label={t('profile.age')}
              placeholder="Your age"
            />
          ))}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-brand-border">
          <button
            onClick={() => saveMutation.mutate(form)}
            disabled={saveMutation.isPending}
            aria-label={t('profile.save')}
            className="w-full flex items-center justify-center gap-2 py-3 bg-primary text-white font-semibold rounded-input hover:bg-primary-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            {saveMutation.isPending ? '...' : t('profile.save')}
          </button>
        </div>
      </aside>
    </>
  );
};
