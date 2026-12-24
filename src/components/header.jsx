"use client";

import React, { useRef, useState } from "react";
import Navbar from "./navbar";
import Topbar from "./topbar";
const Header = () => {
    const [isLoginOpen, setIsLoginOpen] = useState(false);
    const topbarLoginButtonRef = useRef(null);
    const mobileLoginButtonRef = useRef(null);

    return (
        <div className="w-full fixed top-0 left-0 z-50 transition-all duration-500">
            <Topbar
                isLoginOpen={isLoginOpen}
                onToggleLogin={() => setIsLoginOpen((open) => !open)}
                loginButtonRef={topbarLoginButtonRef}
            />
            <Navbar
                isLoginOpen={isLoginOpen}
                setIsLoginOpen={setIsLoginOpen}
                topbarLoginButtonRef={topbarLoginButtonRef}
                mobileLoginButtonRef={mobileLoginButtonRef}
            />
        </div>
    );
};

export default Header;
