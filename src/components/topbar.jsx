"use client";
import React, { useState, useEffect } from "react";
import {
  FaPhoneAlt,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaPinterestP,
  FaYoutube,
} from "react-icons/fa";
import { User } from "lucide-react";
import Link from "next/link";
import ConsultBookingModal from "./consultBookingModal";
import Footer from './footer';

const BaseUrl = "https://apps.peceduglobal.com/api/public/site_info";
const defaultSocialLinks = [
  { name: "Facebook", url: "https://www.facebook.com/" },
  { name: "Twitter", url: "https://x.com/" },
  { name: "Instagram", url: "https://www.instagram.com/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/" },
  { name: "Pinterest", url: "https://www.pinterest.com/" },
  { name: "YouTube", url: "https://www.youtube.com/" },
];

const getSocialType = (social) => {
  const name = (social.name || social.platform || "").toString().toLowerCase();
  const href = (social.url || social.link || social.value || "").toLowerCase();

  if (name.includes("facebook") || href.includes("facebook.com")) return "facebook";
  if (name.includes("twitter") || name === "x" || href.includes("twitter.com") || href.includes("x.com")) return "twitter";
  if (name.includes("instagram") || href.includes("instagram.com")) return "instagram";
  if (name.includes("linkedin") || href.includes("linkedin.com")) return "linkedin";
  if (name.includes("pinterest") || href.includes("pinterest.com")) return "pinterest";
  if (name.includes("youtube") || name.includes("yt") || href.includes("youtube.com")) return "youtube";
  return name || href;
};

const Topbar = ({ isLoginOpen, onToggleLogin, loginButtonRef }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [siteData, setSiteData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const SiteInfo = async () => {
      try {
        setLoading(true);
        const response = await fetch(BaseUrl);
        const data = await response.json();
        console.log("Topbar API Response:", data);
        
        if (data?.success) {
          setSiteData(data);
        } else {
          setError("Failed to load site information");
        }
      } catch (err) {
        console.error("Error fetching site info:", err);
        setError("Error loading data");
      } finally {
        setLoading(false);
      }
    };

    SiteInfo();
  }, []);

  const site_settings = siteData?.site_settings ?? {};
  const footer_info = siteData?.footer_info ?? {};
  const footer_social_links = siteData?.footer_social_links ?? [];
  const configuredSocialLinks = Array.isArray(footer_social_links)
    ? footer_social_links
    : [];
  const socialLinks = [
    ...defaultSocialLinks.map((defaultLink) => {
      const configuredLink = configuredSocialLinks.find(
        (social) => getSocialType(social) === getSocialType(defaultLink),
      );
      return configuredLink
        ? {
            ...defaultLink,
            ...configuredLink,
            url: configuredLink.url || configuredLink.link || configuredLink.value || defaultLink.url,
          }
        : defaultLink;
    }),
    ...configuredSocialLinks.filter(
      (social) =>
        !defaultSocialLinks.some(
          (defaultLink) => getSocialType(defaultLink) === getSocialType(social),
        ),
    ),
  ];


  // site_settings থেকে নিবে, না থাকলে footer_info থেকে
  const sitePhone = site_settings?.contact_phone || footer_info?.phone || "";
  
  const footer_phone=site_settings?.footer_phone || footer_info?.phone ||"";
  const phoneNumbers = [...new Set(
    [sitePhone, footer_phone]
      .flatMap((phone) => (typeof phone === "string" ? phone.split(",") : []))
      .map((phone) => phone.trim())
      .filter(Boolean),
  )];
  const siteName = site_settings?.site_name || "PECEdu Global";

  return (
    <div className="bg-[#29375b] text-white text-xs sm:text-sm py-2  hidden sm:block font-normal tracking-wide">
      <div className="container mx-auto px-2">
        <ul className="flex justify-between items-center w-full gap-4 flex-wrap lg:flex-nowrap">
          <li className="flex flex-wrap items-center gap-x-4 gap-y-1 opacity-90">
           
            {phoneNumbers.length > 0 && (
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <FaPhoneAlt className="text-[10px]" />
                <span>| Hotline:</span>
                <span
                  role="img"
                  aria-label="Bangladesh flag"
                  className="inline-flex h-4 w-6 items-center justify-center rounded-[1px] bg-[#006a4e]"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#f42a41]" />
                </span>
                {phoneNumbers.map((phone, index) => (
                  <a
                    key={phone}
                    href={`tel:${phone}`}
                    className={`transition-colors hover:text-slate-200 ${index > 0 ? "ml-1" : ""}`}
                  >
                    {index > 0 ? `, ${phone}` : phone}
                  </a>
                ))}
              </span>
            )}
          </li>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setIsModalOpen(true)}
              className="border border-white bg-transparent text-white hover:bg-white hover:text-[#29375b] font-medium py-1 px-4 rounded-full transition duration-200 cursor-pointer text-xs md:text-sm shadow-sm flex items-center gap-1"
            >
              Apply for Appointment
            </button>
            
            <Link
              href="/apply-now"
              aria-label="Open Apply Now form"
              className="border border-white bg-transparent text-white hover:bg-white hover:text-[#29375b] font-medium py-1 px-4 rounded-full transition duration-200 cursor-pointer text-xs md:text-sm shadow-sm flex items-center gap-1"
            >
              Apply Now
            </Link>

            <ConsultBookingModal
              isOpen={isModalOpen}
              onClose={() => setIsModalOpen(false)}
            />
          </div>

          <li className="opacity-90 flex items-center gap-3">
            <div className="flex items-center gap-1.5">
                {socialLinks.map((social, index) => {
                  const href = social.url || social.link || social.value || "#";
                  const key = social.id ?? social.name ?? index;
                  const type = getSocialType(social);
                  let Icon = FaFacebook;

                  if (type === "twitter") {
                    Icon = FaTwitter;
                  } else if (type === "instagram") {
                    Icon = FaInstagram;
                  } else if (type === "linkedin") {
                    Icon = FaLinkedin;
                  } else if (type === "pinterest") {
                    Icon = FaPinterestP;
                  } else if (type === "youtube") {
                    Icon = FaYoutube;
                  }

                  return (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${social.name || social.platform || "social media"}`}
                      className="rounded-full bg-white/10 p-1.5 text-white transition-colors hover:bg-white/20"
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
            </div>

            <button
              ref={loginButtonRef}
              type="button"
              aria-label="Toggle login form"
              aria-expanded={isLoginOpen}
              onClick={onToggleLogin}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
            >
              <User size={18} />
            </button>
          

            
          
            {/* {siteEmail && (
              <a 
                href={`mailto:${siteEmail}`}
                className="flex items-center gap-1 hover:text-white transition-colors"
              >
                <FaEnvelope className="text-[10px]" />
                <span>{siteEmail}</span>
              </a>
            )} */}
          </li>
        </ul>
      </div>
    </div>
  );
};

export default Topbar;