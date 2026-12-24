"use client";
import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
    CheckCircle2,
    ChevronDown,
    Eye,
    EyeOff,
    Loader2,
    Menu,
    User,
    X,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { loginPost } from "@/apis/LoginPost";
import { getPopularDestinations } from "@/apis/getPopularDestinations";
import { redirect } from "next/navigation";
import Cookies from "js-cookie";

const getCountryFlagUrl = (isoCode) => {
    if (typeof isoCode !== "string") return "";

    const code = isoCode.trim().toLowerCase();
    const flagCode = code === "uk" ? "gb" : code;
    if (!/^[a-z]{2}$/.test(flagCode)) return "";

    return `https://flagcdn.com/w40/${flagCode}.png`;
};

const Navbar = ({
    isLoginOpen,
    setIsLoginOpen,
    topbarLoginButtonRef,
    mobileLoginButtonRef,
}) => {
    const [popularDestination, setPopularDestination] = useState([]);

    useEffect(() => {
        const run = async () => {
            const res = await getPopularDestinations();
            const list = res?.popular_destinations ?? res ?? [];
            setPopularDestination(list);
        };
        run();
    }, []);
    const navData = [
        { name: "Home", href: "/" },
        {
            name: "About",
            href: "",
            children: [
                {
                    name: "About Us",
                    href: "/about/about-us",
                },
                {
                    name: "Our Process",
                    href: "/about/our-process",
                },
                {
                    name: "Our Officials",
                    href: "/about/officials",
                },
                {
                    name: "Scholarship",
                    href: "/about/scholarship",
                },
                {
                    name: "Career",
                    href: "/career",
                },
            ],
        },
        {
            name: "Study Abroad",
            href: "/study-abroad",
            children: [
                {
                    name: "Asia",
                    href: "/study-abroad/asia",
                },
                 {
                    name: "Australia",
                    href: "/study-abroad/australia",
                },
                {
                    name: "Europe",
                    href: "/study-abroad/europe",
                },
               
                {
                    name: "North America",
                    href: "/study-abroad/north-america",
                },
            ],
        },
        {
            name: "Popular Destinations",
            href: "",
            children: [
                ...popularDestination.map((pd) => ({
                    name: pd.name,
                    iso_code: pd.iso_code,
                    href: `/popular-destinations/${pd.id}`,
                    id: pd.id,
                })),
            ],
        },
        { name: "Immigration", href: "#" },
        // {
        //   name: "Travel & Tours",
        //   href: "/travel-tours",
        //   children: [
        //     {
        //       name: "Travel Destinations",
        //       href: "/travel-tours/travel-destinations",
        //     },
        //     { name: "Air Tickets", href: "/travel-tours/air-tickets" },
        //     {
        //       name: "Medical & Travel Insurance",
        //       href: "/travel-tours/medical-travel-insurance",
        //     },
        //   ],
        // },

      
        { name: "Contact", href: "/contact" },
    ];
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState(null);
    const [mobileExpanded, setMobileExpanded] = useState(null);
    const loginPanelRef = useRef(null);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginLoading, setLoginLoading] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [loginSuccess, setLoginSuccess] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    
const handleLogin = async (e) => {
  e.preventDefault();
  setLoginError("");
  setLoginSuccess("");
  setLoginLoading(true);
  try {
    const res = await loginPost({ email, password });
    if (res?.success) {
      // টোকেন এক্সট্র্যাক্ট
      const token = res.token || res.data?.token || res.access_token || res.data?.access_token;
      console.log("Extracted Token:", token);

      // Cookie সেটআপ
      const hostname = window.location.hostname;
      const cookieOptions = {
        expires: 30,
        path: "/",
        secure: true,
        sameSite: "None",
      };
      if (hostname.includes("peceduglobal.com")) {
        cookieOptions.domain = ".peceduglobal.com";
      }
      Cookies.set("auth_token", token, cookieOptions);
      Cookies.set("token", token, cookieOptions);

      // localStorage সেটআপ
      if (res.data) {
        localStorage.setItem("user", JSON.stringify(res.data));
      }

      // ✅ কোনো মেসেজ সেট করবেন না, সরাসরি রিডাইরেক্ট
      setEmail("");
      setPassword("");
      
      // ✅ লোডিং স্টেট থেকেই রিডাইরেক্ট
      let redirectUrl = res.data?.redirect_url || res?.redirect_url || "https://apps.peceduglobal.com/dashboard";
      
      if (redirectUrl) {
        const separator = redirectUrl.includes("?") ? "&" : "?";
        const finalUrl = `${redirectUrl}${separator}token=${token}`;
        
        // ✅ সাথে সাথেই রিডাইরেক্ট (লোডিং স্টেট থেকেই)
        window.location.href = finalUrl;
      }

      // মডেল বন্ধ করুন (যদি রিডাইরেক্ট না হয়)
      setIsLoginOpen(false);
      
    } else {
      setLoginError(res?.message || "Login failed. Please try again.");
      setLoginLoading(false);
    }
  } catch (err) {
    console.error("Login error:", err);
    setLoginError("Something went wrong. Please try again.");
    setLoginLoading(false);
  }
};


    const toggleMobileDropdown = (idx) => {
        setMobileExpanded(mobileExpanded === idx ? null : idx);
    };

    const closeMobileMenu = () => {
        setIsMobileMenuOpen(false);
        setMobileExpanded(null);
    };

    useEffect(() => {
        const handleOutsideClick = (event) => {
            const isTopbarButtonClick = topbarLoginButtonRef.current?.contains(
                event.target,
            );
            const isMobileButtonClick = mobileLoginButtonRef.current?.contains(
                event.target,
            );
            const isPanelClick = loginPanelRef.current?.contains(event.target);

            if (
                !isTopbarButtonClick &&
                !isMobileButtonClick &&
                !isPanelClick
            ) {
                setIsLoginOpen(false);
            }
        };

        if (isLoginOpen) {
            document.addEventListener("mousedown", handleOutsideClick);
        }

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [
        isLoginOpen,
        mobileLoginButtonRef,
        setIsLoginOpen,
        topbarLoginButtonRef,
    ]);

    return (
        <nav className="w-full bg-white text-4xl shadow-[0_8px_24px_-18px_rgba(15,23,42,0.75)]">
            <div className="backdrop-blur-xl px-3 transition-colors duration-200 sm:px-5">
                <div className="container mx-auto relative">
                    <div className="w-full flex h-20 items-center justify-between">
                        <Link
                            href={"/"}
                            className="flex h-14 w-28 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white px-2 shadow-sm lg:h-16 lg:w-32"
                            onClick={closeMobileMenu}
                        >
                            <Image
                                src={"/logo/logo.png"}
                                alt="pec edu logo"
                                height={70}
                                width={200}
                                className="h-11 w-auto object-contain lg:h-12"
                            />
                        </Link>

                        <div className="hidden lg:flex items-stretch lg:gap-2 xl:gap-4 lg:-translate-x-40 xl:-translate-x-48">
                            {navData.map((item, idx) => (
                                <div
                                    key={idx}
                                    className="relative flex items-center"
                                    onMouseEnter={() => setActiveDropdown(idx)}
                                    onMouseLeave={() => setActiveDropdown(null)}
                                >
                                    <Link
                                        href={item.href}
                                        className="group/nav relative flex h-20 items-center gap-1.5 px-2 text-[15px] font-normal text-[#283858] transition-colors duration-200 hover:text-[#283858] xl:px-3 xl:text-[16px]"
                                    >
                                        {item.name}
                                        {item.children && (
                                            <ChevronDown
                                                size={14}
                                                className={`transition-transform duration-300 ${activeDropdown === idx ? "rotate-180" : ""}`}
                                            />
                                        )}
                                        <span className="absolute bottom-3 left-3 right-3 h-0.5 origin-left scale-x-0 rounded-full bg-brand-primary transition-transform duration-300 group-hover/nav:scale-x-100" />
                                    </Link>

                                    <AnimatePresence>
                                        {item.children &&
                                            activeDropdown === idx && (
                                                <motion.div
                                                    initial={{
                                                        opacity: 0,
                                                        y: 10,
                                                        scale: 0.95,
                                                    }}
                                                    animate={{
                                                        opacity: 1,
                                                        y: 0,
                                                        scale: 1,
                                                    }}
                                                    exit={{
                                                        opacity: 0,
                                                        y: 10,
                                                        scale: 0.95,
                                                    }}
                                                    className="absolute top-full left-1/2 z-50 w-56 -translate-x-1/2 rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_20px_45px_-18px_rgba(15,23,42,0.45)] before:absolute before:-top-2 before:left-0 before:h-2 before:w-full before:content-['']"
                                                >
                                                    {item?.children?.map(
                                                        (child, cIdx) => (
                                                            <Link
                                                                key={cIdx}
                                                                href={
                                                                    child.href
                                                                }
                                                                className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[15px] font-normal text-slate-700 transition-colors hover:bg-brand-secondary hover:text-[#283858]"
                                                            >
                                                                <span>
                                                                    {child.name}
                                                                </span>
                                                                {child.iso_code && (
                                                                    <Image
                                                                        src={getCountryFlagUrl(
                                                                            child.iso_code,
                                                                        )}
                                                                        alt={`${child.name} flag`}
                                                                        width={40}
                                                                        height={24}
                                                                        unoptimized
                                                                        className="h-6 w-10 object-contain"
                                                                    />
                                                                )}
                                                            </Link>
                                                        ),
                                                    )}
                                                </motion.div>
                                            )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>

                        <div
                            ref={mobileLoginButtonRef}
                            className="relative flex items-center gap-2 sm:hidden"
                        >
                          
                            <button
                                type="button"
                                aria-label="Toggle login form"
                                aria-expanded={isLoginOpen}
                                onClick={() => {
                                    setIsLoginOpen(!isLoginOpen);
                                    setIsMobileMenuOpen(false);
                                }}
                                className="p-1.5 bg-brand-primary/10 hover:bg-brand-primary/20 shadow-xl shadow-black/10 duration-300 hover:scale-105 cursor-pointer rounded-full"
                            >
                                <User size={22} className="text-[#283858]" />
                            </button>
                        </div>

                        <button
                            className="lg:hidden text-[#283858] p-2"
                            onClick={() => {
                                setIsMobileMenuOpen(!isMobileMenuOpen);
                                setIsLoginOpen(false);
                            }}
                        >
                            {isMobileMenuOpen ? (
                                <X size={28} />
                            ) : (
                                <Menu size={28} />
                            )}
                        </button>
                    </div>

                    <AnimatePresence>
                        {isLoginOpen && (
                            <motion.div
                                ref={loginPanelRef}
                                initial={{
                                    opacity: 0,
                                    y: 12,
                                    scale: 0.96,
                                }}
                                animate={{
                                    opacity: 1,
                                    y: 0,
                                    scale: 1,
                                }}
                                exit={{
                                    opacity: 0,
                                    y: 12,
                                    scale: 0.96,
                                }}
                                transition={{ duration: 0.2 }}
                                className="absolute right-0 top-full mt-3 w-full rounded-2xl border border-white/20 bg-white p-5 text-slate-900 shadow-2xl shadow-black/25 sm:w-96"
                            >
                                <form
                                    className="space-y-4"
                                    onSubmit={handleLogin}
                                >
                                    <div>
                                        <h3 className="text-lg font-semibold text-slate-950">
                                            Login
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Access your account with email or
                                            phone.
                                        </p>
                                    </div>

                                    <div className="space-y-2">
                                        <label
                                            htmlFor="login-email-phone"
                                            className="text-sm font-medium text-slate-700"
                                        >
                                            Email or phone
                                        </label>
                                        <input
                                            id="login-email-phone"
                                            type="text"
                                            autoComplete="username"
                                            placeholder="Email or phone number"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
                                            value={email}
                                            onChange={(e) =>
                                                setEmail(e.target.value)
                                            }
                                            required
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-3">
                                            <label
                                                htmlFor="login-password"
                                                className="text-sm font-medium text-slate-700"
                                            >
                                                Password
                                            </label>
                                            <Link
                                                href="/forgot-password"
                                                className="shrink-0 text-sm font-medium text-brand-primary hover:text-brand-accent/60"
                                            >
                                                Forgot?
                                            </Link>
                                        </div>
                                        <div className="relative">
                                            <input
                                                id="login-password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                autoComplete="current-password"
                                                placeholder="Enter password"
                                                className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-11 text-sm outline-none transition focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
                                                value={password}
                                                onChange={(e) =>
                                                    setPassword(e.target.value)
                                                }
                                                required
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        !showPassword,
                                                    )
                                                }
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                                aria-label={
                                                    showPassword
                                                        ? "Hide password"
                                                        : "Show password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {loginError && (
                                        <p className="flex items-center justify-center gap-1.5 text-sm text-red-500 text-center">
                                            {loginError}
                                        </p>
                                    )}

                                    {loginSuccess && (
                                        <motion.p
                                            initial={{ opacity: 0, y: -4 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex items-center justify-center gap-1.5 text-sm text-green-600 font-medium text-center"
                                        >
                                            <CheckCircle2 size={16} />
                                            {loginSuccess}
                                        </motion.p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loginLoading}
                                        className="w-full rounded-xl bg-brand-accent cursor-pointer px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-black/10 transition hover:bg-brand-primary disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                    >
                                        {loginLoading && (
                                            <Loader2
                                                size={16}
                                                className="animate-spin"
                                            />
                                        )}
                                        {loginLoading
                                            ? "Logging in..."
                                            : "Login"}
                                    </button>
                                </form>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <AnimatePresence>
                        {isMobileMenuOpen && (
                            <motion.div
                                initial={{ opacity: 0, y: -20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="absolute left-3 right-3 top-full mt-3 max-h-[calc(100vh-120px)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl lg:hidden"
                            >
                                <div className="flex flex-col">
                                    {navData.map((item, idx) => (
                                        <div
                                            key={idx}
                                            className="border-b border-slate-200 last:border-0"
                                        >
                                            {item.children ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        toggleMobileDropdown(
                                                            idx,
                                                        )
                                                    }
                                                    className="w-full flex items-center justify-between px-3 py-3.5 text-[15px] font-normal text-[#283858]"
                                                >
                                                    {item.name}
                                                    <ChevronDown
                                                        size={18}
                                                        className={`transition-transform ${mobileExpanded === idx ? "rotate-180" : ""}`}
                                                    />
                                                </button>
                                            ) : (
                                                <Link
                                                    href={item.href}
                                                    onClick={closeMobileMenu}
                                                    className="w-full flex items-center justify-between px-3 py-3.5 text-[15px] font-normal text-[#283858]"
                                                >
                                                    {item.name}
                                                </Link>
                                            )}

                                            <AnimatePresence>
                                                {item.children &&
                                                    mobileExpanded === idx && (
                                                        <motion.div
                                                            initial={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            animate={{
                                                                height: "auto",
                                                                opacity: 1,
                                                            }}
                                                            exit={{
                                                                height: 0,
                                                                opacity: 0,
                                                            }}
                                                            className="mb-2 overflow-hidden rounded-xl bg-brand-secondary"
                                                        >
                                                            <div className="flex flex-col py-1.5 px-3 gap-2">
                                                                {item.children.map(
                                                                    (
                                                                        child,
                                                                        cIdx,
                                                                    ) => (
                                                                        <Link
                                                                            key={
                                                                                cIdx
                                                                            }
                                                                            href={
                                                                                child.href
                                                                            }
                                                                            onClick={
                                                                                closeMobileMenu
                                                                            }
                                                                            className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm font-normal text-slate-700 hover:bg-brand-secondary hover:text-[#283858]"
                                                                        >
                                                                            <span>
                                                                                {
                                                                                    child.name
                                                                                }
                                                                            </span>
                                                                            {child.iso_code && (
                                                                                <Image
                                                                                    src={getCountryFlagUrl(
                                                                                        child.iso_code,
                                                                                    )}
                                                                                    alt={`${child.name} flag`}
                                                                                    width={40}
                                                                                    height={24}
                                                                                    unoptimized
                                                                                    className="h-6 w-10 object-contain"
                                                                                />
                                                                            )}
                                                                        </Link>
                                                                    ),
                                                                )}
                                                            </div>
                                                        </motion.div>
                                                    )}
                                            </AnimatePresence>
                                        </div>
                                    ))}
                                    <Link
                                        href={"/apply-now"}
                                        onClick={closeMobileMenu}
                                        className="px-4 flex items-center gap-1 py-3 bg-brand-primary text-white hover:bg-brand-accent justify-center rounded-xl text-base md:text-lg font-medium"
                                    >
                                        Apply Now
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;