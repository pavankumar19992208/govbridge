import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  ArrowLeft,
  Heart,
  Share2,
  Calendar,
  Bell,
  CheckSquare,
  ExternalLink,
} from "lucide-react";
import { getSchemeById } from "../../api/schemes";
import { createTask } from "../../api/tasks";
import { Badge } from "../ui/Badge";
import { Spinner } from "../ui/Spinner";
import { CATEGORIES } from "../../constants";
import { useAppStore } from "../../store/useAppStore";
import { useI18n } from "../../hooks/useI18n";
import { formatDate, cn } from "../../utils";
import toast from "react-hot-toast";

const TABS = [
  "overview",
  "eligibility",
  "documents",
  "howToApply",
  "contact",
] as const;
type Tab = (typeof TABS)[number];

export const SchemeDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { language, savedSchemes, toggleSaveScheme, addTask } = useAppStore();
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const {
    data: scheme,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["scheme", id, language],
    queryFn: () => getSchemeById(id!, language),
    enabled: !!id,
  });

  const taskMutation = useMutation({
    mutationFn: createTask,
    onSuccess: (task) => {
      addTask(task);
      toast.success("Task added!");
    },
    onError: () => toast.error("Failed to add task"),
  });

  if (isLoading)
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner size="lg" />
      </div>
    );
  if (isError || !scheme)
    return (
      <div className="text-center py-16">
        <p className="text-brand-text-secondary">{t("common.error")}</p>
        <Link to="/" className="text-primary hover:underline mt-2 inline-block">
          {t("schemes.back")}
        </Link>
      </div>
    );

  const catMeta = CATEGORIES[scheme.category] || CATEGORIES.social;
  const name =
    language === "hi" && scheme.name_hi ? scheme.name_hi : scheme.name;
  const isSaved = savedSchemes.includes(scheme.id);

  const handleAddTask = () => {
    taskMutation.mutate({
      scheme_id: scheme.id,
      scheme_name: scheme.name,
      description: `Apply for ${scheme.name}`,
      due_date: scheme.deadline,
      is_completed: false,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Back */}
      <Link
        to="/"
        className="inline-flex items-center gap-1 text-sm text-brand-text-secondary hover:text-primary mb-6 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        {t("schemes.back")}
      </Link>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main */}
        <div className="flex-1 min-w-0">
          {/* Hero */}
          <div className="card p-6 mb-4">
            <div className="flex items-start gap-4">
              <div
                className="w-14 h-14 rounded-card flex items-center justify-center text-2xl font-bold text-white flex-none"
                style={{ backgroundColor: catMeta.color }}
                aria-hidden="true"
              >
                {scheme.name[0]}
              </div>
              <div className="min-w-0">
                <Badge category={scheme.category}>{catMeta.label}</Badge>
                <h1 className="text-xl font-bold text-brand-text mt-2 leading-snug">
                  {name}
                </h1>
                <p className="text-sm text-brand-text-secondary mt-1">
                  {scheme.ministry}
                </p>
              </div>
            </div>
            {/* Scheme Image */}
            {(scheme.image_url || scheme.logo_url) && (
              <div className="mt-6 rounded-card overflow-hidden border border-brand-border">
                <img
                  src={scheme.image_url || scheme.logo_url}
                  alt={name}
                  className="w-full max-h-64 object-cover"
                />
              </div>
            )}
            {/* Stats grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
              {[
                {
                  label: t("schemes.benefit"),
                  value: scheme.benefit_amount || "See details",
                },
                {
                  label: t("schemes.deadline"),
                  value: formatDate(scheme.deadline),
                },
                {
                  label: t("schemes.beneficiaries"),
                  value: scheme.total_beneficiaries || "N/A",
                },
                {
                  label: t("schemes.mode"),
                  value: scheme.application_mode || "Online",
                },
              ].map(({ label, value }) => (
                <div key={label} className="bg-brand-bg rounded-card p-3">
                  <p className="text-xs text-brand-text-hint font-medium">
                    {label}
                  </p>
                  <p className="text-sm font-semibold text-brand-text mt-0.5">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="card overflow-hidden">
            <div
              className="flex border-b border-brand-border overflow-x-auto"
              role="tablist"
            >
              {TABS.map((tab) => (
                <button
                  key={tab}
                  role="tab"
                  aria-selected={activeTab === tab}
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex-none px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                    activeTab === tab
                      ? "text-primary border-b-2 border-primary bg-primary-light"
                      : "text-brand-text-secondary hover:text-brand-text",
                  )}
                >
                  {t(`schemes.${tab}`, tab)}
                </button>
              ))}
            </div>

            <div className="p-6" role="tabpanel">
              {activeTab === "overview" && (
                <p className="text-brand-text leading-relaxed prose prose-sm max-w-none">
                  {scheme.overview || scheme.benefit_summary}
                </p>
              )}
              {activeTab === "eligibility" && (
                <ul className="space-y-3" aria-label="Eligibility criteria">
                  {scheme.eligibility?.length ? (
                    scheme.eligibility.map((item, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span
                          className={cn(
                            "mt-0.5",
                            item.user_matches
                              ? "text-success"
                              : "text-brand-text-hint",
                          )}
                          aria-label={
                            item.user_matches
                              ? "Meets criterion"
                              : "Status unknown"
                          }
                        >
                          {item.user_matches ? "✅" : "⬜"}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-brand-text">
                            {item.criterion}
                          </p>
                          {item.note && (
                            <p className="text-xs text-brand-text-secondary mt-0.5">
                              {item.note}
                            </p>
                          )}
                        </div>
                      </li>
                    ))
                  ) : scheme.eligibility_summary ? (
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 text-success" aria-hidden="true">
                        ✅
                      </span>
                      <div>
                        <p className="text-sm font-medium text-brand-text leading-relaxed">
                          {scheme.eligibility_summary}
                        </p>
                      </div>
                    </li>
                  ) : (
                    <p className="text-sm text-brand-text-secondary">
                      {t("common.loading")}
                    </p>
                  )}
                </ul>
              )}
              {activeTab === "documents" && (
                <ul className="space-y-3" aria-label="Required documents">
                  {scheme.documents?.length ? (
                    scheme.documents.map((doc, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-3 p-3 bg-brand-bg rounded-card"
                      >
                        <span className="text-primary font-bold text-sm min-w-[20px]">
                          {i + 1}.
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-brand-text">
                            {doc.name}
                          </p>
                          <p className="text-xs text-brand-text-secondary mt-0.5">
                            {doc.description}
                          </p>
                        </div>
                        {doc.download_url && (
                          <a
                            href={doc.download_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline text-xs flex items-center gap-0.5 flex-none"
                          >
                            Info <ExternalLink size={10} aria-hidden="true" />
                          </a>
                        )}
                      </li>
                    ))
                  ) : scheme.documents_required?.length ? (
                    (scheme.documents_required as string[]).map((docStr, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-3 p-3 bg-brand-bg rounded-card transition-colors hover:bg-brand-bg/80"
                      >
                        <span className="text-primary font-bold text-sm min-w-[20px]">
                          {i + 1}.
                        </span>
                        <p className="text-sm font-medium text-brand-text">
                          {docStr}
                        </p>
                      </li>
                    ))
                  ) : (
                    <p className="text-sm text-brand-text-secondary">
                      Documents info coming from AI — explore scheme for
                      details.
                    </p>
                  )}
                </ul>
              )}
              {activeTab === "howToApply" && (
                <ol className="space-y-4" aria-label="Application steps">
                  {scheme.steps?.length ? (
                    scheme.steps.map((step) => (
                      <li key={step.step_number} className="flex gap-4">
                        <span className="flex-none w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm">
                          {step.step_number}
                        </span>
                        <div>
                          <p className="font-semibold text-brand-text text-sm">
                            {step.title}
                          </p>
                          <p className="text-sm text-brand-text-secondary mt-0.5 leading-relaxed">
                            {step.description}
                          </p>
                          {step.estimated_time && (
                            <p className="text-xs text-brand-text-hint mt-1 flex items-center gap-1">
                              ⏱ {step.estimated_time}
                            </p>
                          )}
                        </div>
                      </li>
                    ))
                  ) : scheme.how_to_apply?.length ? (
                    (scheme.how_to_apply as string[]).map((stepStr, i) => (
                      <li key={i} className="flex gap-4 items-start">
                        <span className="flex-none w-7 h-7 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center shadow-sm mt-0.5">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm text-brand-text-secondary font-medium leading-relaxed">
                            {stepStr.replace(/^\d+\.\s*/, "")}
                          </p>
                        </div>
                      </li>
                    ))
                  ) : (
                    <p className="text-sm text-brand-text-secondary">
                      Visit the official portal to start your application.
                    </p>
                  )}
                </ol>
              )}
              {activeTab === "contact" && (
                <div className="space-y-4">
                  <div className="bg-brand-bg p-5 rounded-card border border-brand-border">
                    <h3 className="text-sm font-semibold text-brand-text mb-3 uppercase tracking-wider">
                      Contact Information
                    </h3>

                    {!scheme.contact?.office &&
                      !scheme.contact?.phone &&
                      !scheme.contact?.email &&
                      !scheme.official_url && (
                        <p className="text-sm text-brand-text-secondary italic">
                          Contact details not provided by the agency.
                        </p>
                      )}

                    <div className="space-y-2">
                      {scheme.contact?.office && (
                        <p className="text-sm flex items-start gap-2">
                          <span className="font-medium text-brand-text min-w-[60px]">
                            Office:
                          </span>{" "}
                          <span className="text-brand-text-secondary">
                            {scheme.contact.office}
                          </span>
                        </p>
                      )}
                      {scheme.contact?.phone && (
                        <p className="text-sm flex items-start gap-2">
                          <span className="font-medium text-brand-text min-w-[60px]">
                            Phone:
                          </span>{" "}
                          <span className="text-brand-text-secondary">
                            {scheme.contact.phone}
                          </span>
                        </p>
                      )}
                      {scheme.contact?.email && (
                        <p className="text-sm flex items-start gap-2">
                          <span className="font-medium text-brand-text min-w-[60px]">
                            Email:
                          </span>{" "}
                          <span className="text-brand-text-secondary">
                            <a
                              href={`mailto:${scheme.contact.email}`}
                              className="text-primary hover:underline"
                            >
                              {scheme.contact.email}
                            </a>
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  {scheme.official_url && (
                    <div className="pt-2">
                      <a
                        href={scheme.official_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-accent text-white rounded-input font-semibold hover:bg-accent-hover transition-colors shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent w-full sm:w-auto"
                        aria-label="Apply or learn more on the official government portal"
                      >
                        {t("schemes.applyNow")}{" "}
                        <ExternalLink size={16} aria-hidden="true" />
                      </a>
                      <p className="text-xs text-brand-text-hint mt-2 max-w-sm">
                        You will be redirected to the official government
                        website.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="lg:w-64 flex-none" aria-label="Scheme actions">
          <div className="card p-4 space-y-3 sticky top-20">
            <button
              onClick={() => toggleSaveScheme(scheme.id)}
              aria-label={
                isSaved ? "Remove from saved schemes" : t("schemes.save")
              }
              aria-pressed={isSaved}
              className={cn(
                "w-full flex items-center gap-2 px-4 py-2.5 rounded-input font-medium text-sm transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                isSaved
                  ? "bg-red-50 text-error border border-red-200 hover:bg-red-100"
                  : "bg-brand-bg text-brand-text border border-brand-border hover:border-primary hover:text-primary",
              )}
            >
              <Heart
                size={15}
                fill={isSaved ? "currentColor" : "none"}
                aria-hidden="true"
              />
              {isSaved ? t("schemes.saved") : t("schemes.save")}
            </button>

            <button
              onClick={handleAddTask}
              disabled={taskMutation.isPending}
              aria-label={t("schemes.addToTasks")}
              className="w-full flex items-center gap-2 px-4 py-2.5 rounded-input font-medium text-sm bg-brand-bg border border-brand-border hover:border-secondary hover:text-secondary transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary disabled:opacity-50"
            >
              <CheckSquare size={15} aria-hidden="true" />
              {t("schemes.addToTasks")}
            </button>

            {scheme.official_url && (
              <a
                href={scheme.official_url}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-input font-medium text-sm bg-accent text-white hover:bg-accent-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                aria-label={t("schemes.applyNow")}
              >
                <ExternalLink size={15} aria-hidden="true" />
                {t("schemes.applyNow")}
              </a>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
