"use client";

import { AuthProvider } from "@/context";
import { ThemeProvider } from "@/themes";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { ReactNode } from "react";
import { Toaster } from "sonner";
import { HeroUIProvider } from "@heroui/react";

export const ProviderTree = ({ children }: { children: ReactNode }) => {
  const queryClient = new QueryClient();
  return (
    <div>
      <HeroUIProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            <AuthProvider>
              <Toaster
                richColors
                closeButton
                toastOptions={{
                  classNames: {
                    title: "font-gabarito font-semibold",
                    description: "font-gabarito font-medium",
                  },
                }}
              />
              {children}
            </AuthProvider>
          </ThemeProvider>
        </QueryClientProvider>
      </HeroUIProvider>
    </div>
  );
};
