import React from "react";
import { Mic, FileText, Keyboard } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { searchSchemes } from "../api/schemes";
import { analyzeUpload } from "../api/upload";
import { InputBar } from "../components/input/InputBar";
import { SchemeGrid } from "../components/schemes/SchemeGrid";
import { useAppStore } from "../store/useAppStore";
import type { SearchRequest } from "../types";
import toast from "react-hot-toast";

/**
 * Home page — the primary entry point for GovBridge.
 *
 * Supports three "messy input" modalities for vulnerable populations:
 *  1. **Voice** — tap the mic and speak in Hindi or English
 *  2. **Document upload** — photograph an Aadhaar card, Ration Card, or
 *     any government ID to auto-fill the user's profile
 *  3. **Text** — type keywords to search directly
 *
 * The multi-agent backend (Gemini gemini-3.1-flash + google_search_retrieval)
 * processes all three input types and returns personalised, ranked scheme matches.
 */
export const HomePage: React.FC = () => {
  const {
    searchResults,
    setResults,
    setSearching,
    currentQuery,
    setQuery,
    profile,
    language,
  } = useAppStore();

  const searchMutation = useMutation({
    mutationFn: (request: SearchRequest) => searchSchemes(request),
    onMutate: () => setSearching(true),
    onSuccess: (data, variables) => {
      if (variables.exclude_ids && variables.exclude_ids.length > 0) {
        setResults([...searchResults, ...(data.schemes || [])]);
      } else {
        setResults(data.schemes || []);
      }
      setSearching(false);
    },
    onError: (error) => {
      setSearching(false);
      toast.error("Search failed. Please try again.");
      console.error(error);
    },
  });

  const uploadMutation = useMutation({
    mutationFn: analyzeUpload,
    onError: () =>
      toast.error("Failed to analyze image. Proceeding with text search."),
  });

  const handleSearch = async (query: string, imageFile?: File): Promise<void> => {
    setQuery(query);
    setResults([]); // Clear results on new search to show skeleton immediately

    let imageContext: string | undefined;
    if (imageFile) {
      try {
        const result = await uploadMutation.mutateAsync(imageFile);
        imageContext = result.description;
        if (result.description) {
          toast.success("Document analyzed successfully!");
        }
      } catch {
        // Continue with text-only search even if image analysis fails
      }
    }

    const enrichedQuery = imageContext
      ? `${query} [Document context: ${imageContext}]`
      : query;

    searchMutation.mutate({
      query: enrichedQuery || imageContext || "general government schemes",
      language,
      profile: profile || undefined,
      exclude_ids: [],
    });
  };

  const loadMoreSchemes = (): void => {
    const existingIds = searchResults.map((s) => s.id);
    searchMutation.mutate({
      query: currentQuery || "general government schemes",
      language,
      profile: profile || undefined,
      exclude_ids: existingIds,
    });
  };

  const isLoading = searchMutation.isPending || uploadMutation.isPending;

  return (
    <main id="main-content" className="max-w-6xl mx-auto px-4 py-8">

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="text-center mb-8" aria-labelledby="hero-heading">
        <h1
          id="hero-heading"
          className="text-3xl sm:text-4xl font-bold text-brand-text leading-tight mb-3"
        >
          Find Government Schemes &amp; Scholarships{" "}
          <span className="text-primary">Made for You</span>
        </h1>
        <p className="text-brand-text-secondary text-base max-w-xl mx-auto">
          Search by text, voice, or upload a document. For farmers, students,
          women, senior citizens &amp; anyone who finds government portals
          overwhelming — we match you with the most relevant schemes and
          scholarships in seconds.
        </p>
      </section>

      {/* ── Messy Inputs — accessibility feature banner ───────────────────── */}
      <section
        className="mb-8 max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4"
        aria-labelledby="input-methods-heading"
        role="region"
      >
        <h2 id="input-methods-heading" className="sr-only">
          Four ways to find schemes — for all literacy levels, including students
        </h2>

        {/* Voice input card */}
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-border flex flex-col items-center text-center">
          <div
            className="w-10 h-10 bg-brand-bg rounded-full flex items-center justify-center mb-3 text-primary"
            aria-hidden="true"
          >
            <Mic size={20} />
          </div>
          <h3 className="font-semibold text-sm mb-1 text-brand-text">
            🎤 Speak Naturally
          </h3>
          <p className="text-xs text-brand-text-secondary">
            Tap the mic and describe your situation in Hindi or English — no
            typing required. Ideal for low-literacy or elderly users.
          </p>
        </div>

        {/* Document upload card */}
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-border flex flex-col items-center text-center">
          <div
            className="w-10 h-10 bg-brand-bg rounded-full flex items-center justify-center mb-3 text-primary"
            aria-hidden="true"
          >
            <FileText size={20} />
          </div>
          <h3 className="font-semibold text-sm mb-1 text-brand-text">
            📄 Upload Documents
          </h3>
          <p className="text-xs text-brand-text-secondary">
            Take a photo of your Aadhaar, Ration Card, or BPL certificate.
            Our AI reads and extracts your details automatically.
          </p>
        </div>

        {/* Text input card */}
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-border flex flex-col items-center text-center">
          <div
            className="w-10 h-10 bg-brand-bg rounded-full flex items-center justify-center mb-3 text-primary"
            aria-hidden="true"
          >
            <Keyboard size={20} />
          </div>
          <h3 className="font-semibold text-sm mb-1 text-brand-text">
            ⌨️ Type Keywords
          </h3>
          <p className="text-xs text-brand-text-secondary">
            Type a few keywords to get direct scheme matches — works in Hindi
            and English.
          </p>
        </div>

        {/* Student & Scholarship card */}
        <div className="bg-brand-surface p-4 rounded-xl border border-brand-border flex flex-col items-center text-center">
          <div
            className="w-10 h-10 bg-brand-bg rounded-full flex items-center justify-center mb-3 text-secondary"
            aria-hidden="true"
          >
            <span className="text-lg" aria-hidden="true">🎓</span>
          </div>
          <h3 className="font-semibold text-sm mb-1 text-brand-text">
            🏅 Students &amp; Scholarships
          </h3>
          <p className="text-xs text-brand-text-secondary">
            Find merit scholarships, NSP portal schemes, SC/ST/OBC scholarships,
            exam fee waivers, free coaching &amp; laptop schemes.
          </p>
        </div>
      </section>

      {/* ── Input area ───────────────────────────────────────────────────── */}
      <section className="mb-8" aria-label="Search for government schemes">
        <InputBar onSearch={handleSearch} isLoading={isLoading} />
      </section>

      {/* ── Results area ─────────────────────────────────────────────────── */}
      <section aria-label="Search results" aria-live="polite">
        <SchemeGrid
          schemes={searchResults}
          isLoading={isLoading}
          query={currentQuery}
        />

        {searchResults.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={loadMoreSchemes}
              disabled={isLoading}
              aria-label={isLoading ? "Loading more schemes" : "Find more government schemes"}
              aria-busy={isLoading}
              className="px-6 py-2.5 bg-brand-bg text-brand-text border border-brand-border rounded-input font-medium hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div
                    className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"
                    aria-hidden="true"
                  />
                  Generating...
                </>
              ) : (
                "Find More Schemes"
              )}
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
