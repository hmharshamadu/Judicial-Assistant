"use client";

import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";

import { persistor, store } from "@/lib/store";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { ThemePanel } from "@/components/theme/ThemePanel";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ThemeProvider>
          {children}
          {/* Global theme customization sheet */}
          <ThemePanel />
        </ThemeProvider>
      </PersistGate>
    </Provider>
  );
}
