import Footer from "@/components/footer";
import "./globals.css";
import Header from "@/components/header";
import { Roboto } from "next/font/google";
import ThemeProvider from "@/components/themeProvider";
import ToggleButton from "@/components/toggleButton";
import LiveChat from "@/components/liveChat";
import { GsapProvider } from "@/providers/GsapProvider";
import { SmoothScrollProvider } from "@/providers/SmoothScrollProvider";

const roboto = Roboto({
    subsets: ["latin"],
    variable: "--font-roboto",
});

export const metadata = {
    title: "PECEDU Global || Best Study Abroad Consultancy",
    description:
        "PECEDU Gloabl discover a few simple steps to realize your aspirations of studying abroad. These steps are proven to work 100% and can transform your life.",
};

export default function RootLayout({ children }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${roboto.variable} h-full antialiased`}
        >
            <body
                suppressHydrationWarning
                className="min-h-full flex flex-col"
            >
                <ThemeProvider>
                    <GsapProvider>
                        <SmoothScrollProvider>
                            <ToggleButton />
                            <div className="z-9999">
                                <LiveChat />
                            </div>
                            <header className="sticky top-0 z-50">
                                <Header />
                            </header>
                            <main>{children}</main>
                            <footer>
                                <Footer />
                            </footer>
                        </SmoothScrollProvider>
                    </GsapProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
