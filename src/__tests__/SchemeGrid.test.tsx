import { describe, it, expect, vi } from "vitest";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { SchemeGrid } from "../components/schemes/SchemeGrid";
import { MemoryRouter } from "react-router-dom";

import type { Scheme, Category } from "../types";

// Mock i18n
vi.mock("../hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string) => fallback || key,
    language: "en",
  }),
}));

// Mock Zustand store
vi.mock("../store/useAppStore", () => ({
  useAppStore: () => ({
    savedSchemes: [],
    toggleSaveScheme: vi.fn(),
    language: "en",
  }),
}));

const makeScheme = (id: string): Scheme =>
  ({
    id,
    name: `Scheme ${id}`,
    description: "A scheme",
    category: "social" as Category,
    ministry: "Ministry of Social Justice",
    benefit_summary: "Financial assistance for the needy",
    eligibility_summary: "Below poverty line families",
    confidence_score: 0.8,
    eligibility_confidence: 80,
    documents_required: ["Aadhaar"],
    how_to_apply: ["Apply online"],
    benefits: ["benefit1"],
    eligibility: [{ criterion: "eligibility1" }],
    tags: ["tag1"],
  }) as unknown as Scheme;

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MemoryRouter>{children}</MemoryRouter>
);

describe("SchemeGrid", () => {
  it("renders 6 skeleton cards when isLoading=true and no schemes", () => {
    render(<SchemeGrid schemes={[]} isLoading={true} />, { wrapper });

    const skeletons = screen.getAllByTestId("skeleton-card");
    expect(skeletons).toHaveLength(6);
  });

  it('skeleton cards have aria-busy="true" for screen readers', () => {
    render(<SchemeGrid schemes={[]} isLoading={true} />, { wrapper });

    const skeletons = screen.getAllByTestId("skeleton-card");
    skeletons.forEach((skeleton) => {
      expect(skeleton).toHaveAttribute("aria-busy", "true");
    });
  });

  it("renders scheme cards when data is provided", () => {
    const schemes = [makeScheme("s1"), makeScheme("s2"), makeScheme("s3")];
    render(<SchemeGrid schemes={schemes} />, { wrapper });

    expect(screen.getByText("Scheme s1")).toBeInTheDocument();
    expect(screen.getByText("Scheme s2")).toBeInTheDocument();
    expect(screen.getByText("Scheme s3")).toBeInTheDocument();
  });

  it("shows results count when query is provided", () => {
    const schemes = [makeScheme("s1")];
    render(<SchemeGrid schemes={schemes} query="farmer" />, { wrapper });

    expect(screen.getByText(/1.*results for.*farmer/i)).toBeInTheDocument();
  });

  it("renders no-results state when schemes are empty with a query", () => {
    render(<SchemeGrid schemes={[]} query="some unique search term" />, {
      wrapper,
    });

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("renders empty state (no query, no schemes)", () => {
    render(<SchemeGrid schemes={[]} />, { wrapper });

    expect(
      screen.getByText(/Find Your Government Scheme/i),
    ).toBeInTheDocument();
  });

  it("appends 3 inline skeletons below existing results during Load More", () => {
    const schemes = [makeScheme("s1"), makeScheme("s2")];
    render(<SchemeGrid schemes={schemes} isLoading={true} />, { wrapper });

    // Should show real cards + 3 skeleton cards (not 6)
    expect(screen.getByText("Scheme s1")).toBeInTheDocument();
    const skeletons = screen.getAllByTestId("skeleton-card");
    expect(skeletons).toHaveLength(3);
  });
});
