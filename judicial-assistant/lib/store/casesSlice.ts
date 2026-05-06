import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type CaseCategory = "UX Research" | "Product" | "Feedback" | "Research" | "Strategy" | "Litigation";

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  lastUpdated: string;
  category: CaseCategory;
  colorKey: "purple" | "green" | "orange" | "blue" | "pink";
}

export interface CasesState {
  items: Case[];
  activeCaseId: string | null;
}

const seedCases: Case[] = [
  {
    id: "c1",
    caseNumber: "2025-CV-04821",
    title: "User Onboarding Flow Analysis",
    lastUpdated: "May 20, 2024 at 10:30 AM",
    category: "UX Research",
    colorKey: "purple",
  },
  {
    id: "c2",
    caseNumber: "2025-CV-04822",
    title: "Feature Adoption Improvement",
    lastUpdated: "May 18, 2024 at 03:15 PM",
    category: "Product",
    colorKey: "green",
  },
  {
    id: "c3",
    caseNumber: "2025-CV-04823",
    title: "Customer Feedback Review",
    lastUpdated: "May 15, 2024 at 11:45 AM",
    category: "Feedback",
    colorKey: "orange",
  },
  {
    id: "c4",
    caseNumber: "2025-CV-04824",
    title: "Competitive Analysis Report",
    lastUpdated: "May 10, 2024 at 09:20 AM",
    category: "Research",
    colorKey: "blue",
  },
  {
    id: "c5",
    caseNumber: "2025-CV-04825",
    title: "Pricing Strategy Evaluation",
    lastUpdated: "May 08, 2024 at 02:10 PM",
    category: "Strategy",
    colorKey: "purple",
  },
];

const initialState: CasesState = {
  items: seedCases,
  activeCaseId: null,
};

const casesSlice = createSlice({
  name: "cases",
  initialState,
  reducers: {
    setActiveCase(state, action: PayloadAction<string>) {
      state.activeCaseId = action.payload;
    },
    addCase(state, action: PayloadAction<Omit<Case, "id">>) {
      state.items.unshift({ id: crypto.randomUUID(), ...action.payload });
    },
    removeCase(state, action: PayloadAction<string>) {
      state.items = state.items.filter((c) => c.id !== action.payload);
    },
  },
});

export const { setActiveCase, addCase, removeCase } = casesSlice.actions;
export default casesSlice.reducer;
