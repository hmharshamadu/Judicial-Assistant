import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type ThemeMode = "light" | "dark" | "black";

export interface ColorPreset {
  id: string;
  label: string;
  primary: string;
  ring: string;
  brandPurple: string;
  brandBlue: string;
  brandPink: string;
}

export const colorPresets: ColorPreset[] = [
  {
    id: "navy",
    label: "Navy",
    primary: "245 80% 60%",
    ring: "245 80% 60%",
    brandPurple: "245 80% 60%",
    brandBlue: "217 91% 60%",
    brandPink: "320 80% 70%",
  },
  {
    id: "indigo",
    label: "Indigo",
    primary: "245 70% 35%",
    ring: "245 80% 60%",
    brandPurple: "260 80% 65%",
    brandBlue: "217 91% 60%",
    brandPink: "320 80% 70%",
  },
  {
    id: "cyan",
    label: "Cyan",
    primary: "192 85% 35%",
    ring: "192 85% 45%",
    brandPurple: "192 85% 45%",
    brandBlue: "200 90% 50%",
    brandPink: "175 80% 45%",
  },
  {
    id: "emerald",
    label: "Emerald",
    primary: "160 70% 30%",
    ring: "160 80% 40%",
    brandPurple: "160 70% 45%",
    brandBlue: "190 80% 50%",
    brandPink: "150 70% 60%",
  },
  {
    id: "pink",
    label: "Pink",
    primary: "330 75% 50%",
    ring: "330 75% 60%",
    brandPurple: "330 75% 62%",
    brandBlue: "280 70% 62%",
    brandPink: "350 85% 68%",
  },
  {
    id: "orange",
    label: "Orange",
    primary: "24 90% 45%",
    ring: "24 90% 55%",
    brandPurple: "24 90% 55%",
    brandBlue: "35 95% 55%",
    brandPink: "15 90% 60%",
  },
  {
    id: "amber",
    label: "Amber",
    primary: "38 92% 45%",
    ring: "38 92% 55%",
    brandPurple: "38 92% 55%",
    brandBlue: "28 90% 55%",
    brandPink: "48 95% 58%",
  },
  {
    id: "slate",
    label: "Slate",
    primary: "215 25% 35%",
    ring: "215 25% 50%",
    brandPurple: "215 25% 50%",
    brandBlue: "210 30% 55%",
    brandPink: "220 20% 60%",
  },
];

export interface FontFamilyOption {
  id: string;
  label: string;
  /** CSS font-family value */
  value: string;
}

export const fontFamilyOptions: FontFamilyOption[] = [
  { id: "dmsans",  label: "DM Sans",           value: '"DM Sans", system-ui, sans-serif' },
  { id: "geist",   label: "Geist",             value: '"Geist", system-ui, sans-serif' },
  { id: "inter",   label: "Inter",             value: 'Inter, system-ui, sans-serif' },
  { id: "jakarta", label: "Plus Jakarta Sans", value: '"Plus Jakarta Sans", system-ui, sans-serif' },
  { id: "poppins", label: "Poppins",           value: 'Poppins, system-ui, sans-serif' },
  { id: "manrope", label: "Manrope",           value: 'Manrope, system-ui, sans-serif' },
  { id: "playfair",label: "Playfair Display",  value: '"Playfair Display", Georgia, serif' },
];

export interface ThemeState {
  mode: ThemeMode;
  colorPresetId: string;
  fontFamilyId: string;
  fontSize: number;
  radius: number;
  panelOpen: boolean;
}

const initialState: ThemeState = {
  mode: "light",
  colorPresetId: "navy",
  fontFamilyId: "dmsans",
  fontSize: 16,
  radius: 0.625,
  panelOpen: false,
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    setMode(state, action: PayloadAction<ThemeMode>) {
      state.mode = action.payload;
    },
    toggleMode(state) {
      state.mode = state.mode === "light" ? "dark" : "light";
    },
    setColorPreset(state, action: PayloadAction<string>) {
      state.colorPresetId = action.payload;
    },
    setFontFamily(state, action: PayloadAction<string>) {
      state.fontFamilyId = action.payload;
    },
    setFontSize(state, action: PayloadAction<number>) {
      state.fontSize = action.payload;
    },
    setRadius(state, action: PayloadAction<number>) {
      state.radius = action.payload;
    },
    togglePanel(state) {
      state.panelOpen = !state.panelOpen;
    },
    setPanelOpen(state, action: PayloadAction<boolean>) {
      state.panelOpen = action.payload;
    },
    resetTheme() {
      return initialState;
    },
  },
});

export const {
  setMode,
  toggleMode,
  setColorPreset,
  setFontFamily,
  setFontSize,
  setRadius,
  togglePanel,
  setPanelOpen,
  resetTheme,
} = themeSlice.actions;

export default themeSlice.reducer;
