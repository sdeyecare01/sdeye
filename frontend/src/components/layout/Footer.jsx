
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  X,
  UserRound,
  Mail,
  Phone,
  MessageCircle,
  Copy,
  Check,
} from "lucide-react";

export default function Footer() {



  const SocialIcon = ({ name, size = 23 }) => {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
      >
        {name === "Instagram" && (
          <>
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="5"
              stroke="currentColor"
              strokeWidth="2.2"
              fill="none"
            />
            <circle
              cx="12"
              cy="12"
              r="4"
              stroke="currentColor"
              strokeWidth="2.2"
              fill="none"
            />
            <circle
              cx="17.8"
              cy="6.5"
              r="1.2"
              fill="currentColor"
            />
          </>
        )}

        {name === "YouTube" && (
          <>
            <rect
              x="2"
              y="4"
              width="20"
              height="16"
              rx="5"
              fill="currentColor"
            />
            <path
              d="M10 8.5L16 12L10 15.5Z"
              fill="#0D2747"
            />
          </>
        )}

        {name === "Facebook" && (
          <>
            <circle
              cx="12"
              cy="12"
              r="11"
              fill="currentColor"
            />
            <path
              d="M13.5 21V13.2H16.1L16.5 10.1H13.5V8.2
                C13.5 7.3 13.8 6.7 15.1 6.7H16.6V3.9
                C16.1 3.8 15.2 3.7 14.2 3.7
                C11.5 3.7 10 5.3 10 8V10.1H7.5V13.2H10V21Z"
              fill="#0D2747"
            />
          </>
        )}
      </svg>
    );
  };



  const [showContact, setShowContact] = useState(false);
  const [copied, setCopied] = useState("");

  const contact = {
    name: "Kunal",
    role: "Developer | Visiglasses",
    email: "withkunal0405@gmail.com",
    phone: "+91 9368836901",
    whatsapp: "919368836901",
  };

  // Replace these URLs with your actual social profiles.


  const socialLinks = [
    {
      name: "Instagram",
      url: "https://www.instagram.com/visiglasses.india?avpt=MTYzcXIyMTI5a2V6aA==",
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/",
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/",
    },
  ];



  const copyText = async (value, type) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(type);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      alert("Unable to copy. Please copy manually.");
    }
  };

  return (
    <footer className="relative mt-12 mb-2 overflow-hidden
      rounded-[22px] bg-brand-navy text-white
      pb-20 md:pb-0">

      {/* MAIN FOOTER */}
      <div className="mx-auto max-w-7xl px-5 sm:px-8
        pt-9 pb-7 md:px-10 md:pt-12 md:pb-9">

        {/* THREE COLUMN STRUCTURE */}
        <div className="grid grid-cols-[1.35fr_0.85fr_1fr]
          gap-3 sm:gap-6 md:grid-cols-[1.5fr_0.8fr_1fr]
          md:gap-12">

          {/* BRAND SECTION */}
          <div className="min-w-0">

            <Link
              to="/"
              className="inline-flex items-center gap-1.5"
            >
              <img
                src="/logo.png"
                alt="Visiglasses"
                className="h-8 w-8 sm:h-10 sm:w-10
                  object-contain"
              />
              

              <span className="text-[14px] sm:text-xl
                font-extrabold tracking-tight text-white
                "
                style={{ fontFamily: "'Baloo 2', cursive" }}
                >
                Visi<span className="text-brand-teal">
                  glasses
                </span>
              </span>
            </Link>

            <p className="mt-3 text-[10px] sm:text-sm
              leading-[1.6] text-white/70">
              Discover eyewear that complements your
              style. Explore eyeglasses, sunglasses,
              contact lenses and kids' eyewear at
              Visiglasses.
            </p>

            {/* SOCIAL MEDIA */}


          <div className="mt-5 flex items-center gap-4 sm:gap-5">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.name}
                className="flex items-center justify-center
                  text-white transition-all duration-300
                  hover:text-brand-cyan hover:-translate-y-1"
              >
                <SocialIcon name={social.name} size={23} />
              </a>
            ))}
          </div>


          </div>

          {/* SHOP EYEWEAR */}
          <div className="min-w-0">

            <h3 className="mb-3 text-[12px] sm:text-base
              font-bold text-white whitespace-nowrap">
              Shop Eyewear
            </h3>

            <div className="flex flex-col gap-2.5
              text-[10px] sm:text-sm text-white/70">

              <Link
                to="/products?category=Eyeglasses"
                className="transition-colors hover:text-brand-cyan"
              >
                Eyeglasses
              </Link>

              <Link
                to="/products?category=Sunglasses"
                className="transition-colors hover:text-brand-cyan"
              >
                Sunglasses
              </Link>

              <Link
                to="/contact-lenses"
                className="transition-colors hover:text-brand-cyan"
              >
                Contact Lens
              </Link>

              <Link
                to="/products?category=Kids"
                className="transition-colors hover:text-brand-cyan"
              >
                Kids Collection
              </Link>

            </div>
          </div>

          {/* INFORMATION */}
          <div className="min-w-0">

            <h3 className="mb-3 text-[12px] sm:text-base
              font-bold text-white whitespace-nowrap">
              Information
            </h3>

            <div className="flex flex-col gap-2.5
              text-[10px] sm:text-sm text-white/70">

              <Link
                to="/about"
                className="transition-colors hover:text-brand-cyan"
              >
                About Us
              </Link>

              <Link
                to="/contact"
                className="transition-colors hover:text-brand-cyan"
              >
                Contact Us
              </Link>

              <Link
                to="/privacy"
                className="transition-colors hover:text-brand-cyan"
              >
                Privacy Policy
              </Link>

              <Link
                to="/terms"
                className="transition-colors hover:text-brand-cyan"
              >
                Terms & Conditions
              </Link>

              <Link
                to="/refund"
                className="transition-colors hover:text-brand-cyan"
              >
                Refund Policy
              </Link>

            </div>
          </div>

        </div>

        {/* BOTTOM DIVIDER */}
        <div className="mt-8 border-t border-white/20 pt-5
          md:mt-10 md:pt-6">

          <div className="flex flex-wrap items-center
            justify-between gap-x-4 gap-y-2 px-8
            text-[11px] sm:text-xs text-white/60">

            {/* COPYRIGHT */}
            <p>
              © {new Date().getFullYear()} Visiglasses.
              All rights reserved.
            </p>

            {/* DEVELOPER CREDIT */}
            <p>
              Developed by{" "}
              <button
                onClick={() => setShowContact(true)}
                className="font-semibold text-brand-cyan
                  hover:text-white transition-colors
                  hover:underline underline-offset-4"
              >
                Kunal
              </button>
            </p>

          </div>
        </div>

      </div>

      {/* CONTACT POPUP - EXISTING FUNCTIONALITY */}
      {showContact && (
        <div
          className="fixed inset-0 z-[100] flex items-center
            justify-center bg-black/60 backdrop-blur-sm
            px-4 py-6"
          onClick={() => setShowContact(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl
              bg-white text-gray-800 shadow-2xl overflow-hidden
              animate-[fadeIn_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* HEADER */}
            <div className="relative bg-brand-navy px-6
              pt-8 pb-9 text-center text-white">

              <button
                onClick={() => setShowContact(false)}
                className="absolute right-4 top-4 rounded-full
                  bg-white/10 p-2 hover:bg-white/20 transition"
                aria-label="Close contact popup"
              >
                <X size={19} />
              </button>

              <div className="mx-auto mb-4 flex h-20 w-20
                items-center justify-center rounded-full
                border-4 border-white/20 bg-brand-cyan
                text-brand-navy shadow-lg"
              >
                <UserRound size={38} />
              </div>

              <h2 className="text-2xl font-extrabold">
                {contact.name}
              </h2>

              <p className="mt-1 text-sm text-white/65">
                {contact.role}
              </p>

              <p className="mt-4 text-xs tracking-widest
                uppercase text-brand-cyan font-semibold">
                Let's Connect
              </p>
            </div>

            {/* CONTACT DETAILS */}
            <div className="p-6 space-y-3">

              {/* EMAIL */}
              <div className="flex items-center gap-3
                rounded-2xl border border-gray-100
                bg-gray-50 p-3">

                <div className="rounded-xl bg-blue-100
                  p-3 text-blue-600">
                  <Mail size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">
                    Email Address
                  </p>
                  <p className="truncate text-sm font-semibold">
                    {contact.email}
                  </p>
                </div>

                <button
                  onClick={() => copyText(contact.email, "email")}
                  className="rounded-lg p-2 text-gray-500
                    hover:bg-blue-100 hover:text-blue-600"
                  aria-label="Copy email"
                >
                  {copied === "email"
                    ? <Check size={18} />
                    : <Copy size={18} />}
                </button>
              </div>

              {/* PHONE */}
              <div className="flex items-center gap-3
                rounded-2xl border border-gray-100
                bg-gray-50 p-3">

                <div className="rounded-xl bg-green-100
                  p-3 text-green-600">
                  <Phone size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">
                    Phone Number
                  </p>
                  <p className="text-sm font-semibold">
                    {contact.phone}
                  </p>
                </div>

                <button
                  onClick={() => copyText(contact.phone, "phone")}
                  className="rounded-lg p-2 text-gray-500
                    hover:bg-green-100 hover:text-green-600"
                  aria-label="Copy phone number"
                >
                  {copied === "phone"
                    ? <Check size={18} />
                    : <Copy size={18} />}
                </button>
              </div>

              {/* ACTION BUTTONS */}
              <div className="grid grid-cols-2 gap-3 pt-3">

                <a
                  href={`https://wa.me/${contact.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center
                    gap-2 rounded-xl bg-green-500 py-3
                    text-sm font-bold text-white
                    hover:bg-green-600 transition"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>

                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center justify-center
                    gap-2 rounded-xl bg-blue-600 py-3
                    text-sm font-bold text-white
                    hover:bg-blue-700 transition"
                >
                  <Mail size={18} />
                  Email Me
                </a>

              </div>

              <p className="pt-2 text-center text-xs text-gray-400">
                Thank you for visiting Visiglasses!
              </p>

            </div>
          </div>
        </div>
      )}

    </footer>
  );
}
