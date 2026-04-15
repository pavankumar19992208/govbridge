import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { searchSchemes } from "../api/schemes";
import { analyzeUpload } from "../api/upload";
import { InputBar } from "../components/input/InputBar";
import { SchemeGrid } from "../components/schemes/SchemeGrid";
import { useAppStore } from "../store/useAppStore";
import { useI18n } from "../hooks/useI18n";
import type { SearchRequest } from "../types";
import toast from "react-hot-toast";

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
  const { t } = useI18n();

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

  const handleSearch = async (query: string, imageFile?: File) => {
    setQuery(query);

    let imageContext: string | undefined;
    if (imageFile) {
      try {
        const result = await uploadMutation.mutateAsync(imageFile);
        imageContext = result.description;
        if (result.description) {
          toast.success("Document analyzed successfully!");
        }
      } catch {
        // Continue with text-only search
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

  const loadMoreSchemes = () => {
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
      {/* Hero */}
      <section className="text-center mb-8" aria-labelledby="hero-heading">
        <h1
          id="hero-heading"
          className="text-3xl sm:text-4xl font-bold text-brand-text leading-tight mb-3"
        >
          Find Government Schemes{" "}
          <span className="text-primary">Made for You</span>
        </h1>
        <p className="text-brand-text-secondary text-base max-w-xl mx-auto">
          Search by text, voice, or upload a document. We'll match you with the
          most relevant government schemes and grants in seconds.
        </p>
      </section>

      {/* Input */}
      <section className="mb-8" aria-label="Search input">
        <InputBar onSearch={handleSearch} isLoading={isLoading} />
      </section>

      {/* Results */}
      <section aria-label="Search results" aria-live="polite">
        <SchemeGrid
          schemes={searchResults}
          isLoading={isLoading && !searchResults.length}
          query={currentQuery}
        />

        {searchResults.length > 0 && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={loadMoreSchemes}
              disabled={isLoading}
              className="px-6 py-2.5 bg-brand-bg text-brand-text border border-brand-border rounded-input font-medium hover:border-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shadow-sm disabled:opacity-50 flex items-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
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
