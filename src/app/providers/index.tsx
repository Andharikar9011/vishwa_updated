import { type ReactNode } from "react";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "@/shared/theme";
import { ToastContainer } from "@/shared/ui";

// Provides global application context such as theme, routing, and notifications.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system" storageKey="sutra_ui_theme">
      {/* Provides client-side routing for the application. */}
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        {children}

        {/* Displays global toast notifications. */}
        <ToastContainer />
      </BrowserRouter>
    </ThemeProvider>
  );
}