import { describe, it, expect, vi, beforeEach } from "vitest";
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { SchemeCard } from "../components/schemes/SchemeCard";
import { MemoryRouter } from "react-router-dom";

// Mock i18n hook
vi.mock("../hooks/useI18n", () => ({
  useI18n: () => ({
    t: (key: string, fallback?: string) => fallback || key,
    language: "en",
  }),
}));

// Mock the Zustand store
vi.mock("../store/useAppStore", () => ({
  useAppStore: () => ({
    savedSchemes: [],
    toggleSaveScheme: vi.fn(),
    language: "en",
  }),
}));

const dummyScheme = {
  id: "s1",
  name: "PM Kisan Samman Nidhi",
  name_hi: "PM Kisan Yojana",
  category: "agriculture" as const,
  ministry: "Ministry of Agriculture & Farmers Welfare",
  benefit_summary:
    "₹6,000 per year in three equal instalments for small farmers",
  eligibility_summary:
    "Small and marginal farmers with less than 2 hectares of land",
  confidence_score: 0.95,
  eligibility_confidence: 95,
  documents_required: ["Aadhaar", "Land Records"],
  how_to_apply: ["Visit pmkisan.gov.in"],
};

const renderCard = () =>
  render(
    <MemoryRouter>
      <SchemeCard
        scheme={dummyScheme as unknown as import("../types").Scheme}
      />
    </MemoryRouter>,
  );

describe("SchemeCard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the scheme name", () => {
    renderCard();
    expect(screen.getByText("PM Kisan Samman Nidhi")).toBeInTheDocument();
  });

  it("renders the ministry name", () => {
    renderCard();
    expect(
      screen.getByText("Ministry of Agriculture & Farmers Welfare"),
    ).toBeInTheDocument();
  });

  it("renders the benefit summary text", () => {
    renderCard();
    expect(screen.getByText(/₹6,000 per year/i)).toBeInTheDocument();
  });

  it("has an Explore link with correct aria-label", () => {
    renderCard();
    const exploreLink = screen.getByRole("link", {
      name: /Explore PM Kisan Samman Nidhi/i,
    });
    expect(exploreLink).toBeInTheDocument();
    expect(exploreLink).toHaveAttribute("href", "/scheme/s1");
  });

  it("save button has aria-pressed attribute set to false when not saved", () => {
    renderCard();
    // The save/heart button
    const saveBtn = screen.getByRole("button", { name: /schemes.save/i });
    expect(saveBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("article element has aria-label describing the scheme", () => {
    renderCard();
    const article = screen.getByRole("article");
    expect(article).toHaveAttribute(
      "aria-label",
      "Scheme: PM Kisan Samman Nidhi",
    );
  });
});
