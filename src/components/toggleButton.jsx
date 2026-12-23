"use client";
import { Citrus, Leaf, Palette, Sparkles, ChevronLeft } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";

const themeOptions = [
    {
        name: "blue",
        label: "Blue",
        icon: Palette,
        swatchClass: "bg-[#2563eb]",
    },
    {
        name: "green",
        label: "Green",
        icon: Leaf,
        swatchClass: "bg-[#15803d]",
    },
    {
        name: "orange",
        label: "Orange",
        icon: Citrus,
        swatchClass: "bg-[#ea580c]",
    },
    {
        name: "purple",
        label: "Purple",
        icon: Sparkles,
        swatchClass: "bg-[#7e22ce]",
    },
    {
        name: "cyan",
        label: "Cyan",
        icon: Palette,
        swatchClass: "bg-[#17a2b8]",
    },
    {
        name: "navy",
        label: "Navy",
        icon: Palette,
        swatchClass: "bg-[#29375B]",
    },
];

const ToggleButton = () => {
    const [isOpen, setIsOpen] = useState(true);
    const { theme, setTheme } = useTheme();
    const mounted = useSyncExternalStore(
        () => () => {},
        () => true,
        () => false,
    );

    useEffect(() => {
        if (!mounted || !theme) return;

        const root = document.documentElement;
        themeOptions.forEach((option) => {
            root.classList.remove(option.name);
        });
        root.classList.add(theme);
    }, [mounted, theme]);

    if (!mounted) return null;

    return (
        <motion.div
            animate={{
                x: isOpen ? 0 : 112,
                opacity: isOpen ? 1 : 0.95,
            }}
            transition={{ duration: 0.3 }}
            className="fixed right-0 top-1/2 z-[70] -translate-y-1/2"
        >
            <button
                type="button"
                onClick={() => setIsOpen((value) => !value)}
                className="absolute left-[-36px] top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-l-full border border-r-0 border-white/25 bg-slate-950/90 text-white shadow-lg"
                aria-label={isOpen ? "Close color theme menu" : "Open color theme menu"}
                aria-expanded={isOpen}
            >
                <ChevronLeft
                    size={18}
                    className={`transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                />
            </button>
            <div
                className="flex items-center gap-1.5 rounded-l-2xl border border-r-0 border-white/40 bg-slate-950/90 p-2 shadow-[0_12px_32px_-12px_rgba(15,23,42,0.65)] backdrop-blur-xl"
                aria-label="Choose color theme"
            >
                {themeOptions.map((option) => {
                    const Icon = option.icon;
                    const isActive = theme === option.name;

                    return (
                        <button
                            key={option.name}
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                setTheme(option.name);
                            }}
                            className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-white shadow-sm transition-all duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${option.swatchClass} ${
                                isActive
                                    ? "ring-2 ring-white ring-offset-2 ring-offset-slate-950"
                                    : "opacity-85"
                            }`}
                            title={option.label}
                            aria-label={`Use ${option.label} theme`}
                            aria-pressed={isActive}
                        >
                            <Icon size={17} />
                        </button>
                    );
                })}
            </div>
        </motion.div>
    );
};
export default ToggleButton;
