"use client";

import { useEffect } from "react";
import { ThemeProvider as NextThemesProvider, useTheme } from "next-themes";

const ResetThemeOnLoad = () => {
    const { setTheme } = useTheme();

    useEffect(() => {
        localStorage.removeItem("theme");
        localStorage.removeItem("pecedu-theme");
        setTheme("navy");
    }, []);

    return null;
};

const ThemeProvider = ({ children }) => {
    return (
        <NextThemesProvider
            attribute="class"
            defaultTheme="navy"
            enableSystem={false}
            enableColorScheme={false}
            storageKey="pecedu-theme"
            themes={["blue", "green", "orange", "purple", "cyan", "navy"]}
        >
            <ResetThemeOnLoad />
            {children}
        </NextThemesProvider>
    );
};

export default ThemeProvider;
