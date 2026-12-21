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
  ExternalLink,
} from "lucide-react";

export default function Footer() {
  const [showContact, setShowContact] = useState(false);
  const [copied, setCopied] = useState("");

  // UPDATE THESE DETAILS
  const contact = {
    name: "Kunal",
    role: "Developer | Visiglasses",
    email: "withkunal0405@gmail.com",
    phone: "+91 9368836901",
    whatsapp: "919368836901",
    linkedin: " ",
  };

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
    <footer className="bg-brand-navy text-white mt-16 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* BRAND */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2">
              <img
                src="/logo.png"
                alt="Visiglasses"
                className="h-12 w-auto object-contain"
              />

              <span className="text-2xl font-extrabold text-white">
                Visi<span className="text-brand-cyan">glasses</span>
              </span>
            </Link>

            <p className="text-white/65 text-sm leading-7 mt-5 max-w-md">
              Discover eyewear that complements your style.
              Explore eyeglasses, sunglasses, power glasses and
              kids' eyewear at Visiglasses.
            </p>
          </div>

          {/* SHOP */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">
              Shop Eyewear
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/65">
              <Link to="/products?category=Eyeglasses"
                className="transition-colors hover:text-brand-cyan">
                Eyeglasses
              </Link>

              <Link to="/products?category=Sunglasses"
                className="transition-colors hover:text-brand-cyan">
                Sunglasses
              </Link>

              <Link to="/products?category=Power Glasses"
                className="transition-colors hover:text-brand-cyan">
                Power Glasses
              </Link>

              <Link to="/products?category=Kids"
                className="transition-colors hover:text-brand-cyan">
                Kids Collection
              </Link>
            </div>
          </div>

          {/* INFORMATION */}
          <div>
            <h3 className="font-bold text-lg mb-4 text-white">
              Information
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/65">
              <Link to="/about"
                className="transition-colors hover:text-brand-cyan">
                About Us
              </Link>

              <Link to="/contact"
                className="transition-colors hover:text-brand-cyan">
                Contact Us
              </Link>

              <Link to="/privacy"
                className="transition-colors hover:text-brand-cyan">
                Privacy Policy
              </Link>

              <Link to="/terms"
                className="transition-colors hover:text-brand-cyan">
                Terms & Conditions
              </Link>

              <Link to="/refund"
                className="transition-colors hover:text-brand-cyan">
                Refund Policy
              </Link>
            </div>
          </div>

        </div>

        {/* COPYRIGHT */}
        <div className="border-t border-white/15 mt-10 pt-6
          text-center text-sm text-white/50">

          © {new Date().getFullYear()} Visiglasses.
          All rights reserved.

          <p className="mt-2">
            Developed by{" "}
            <button
              onClick={() => setShowContact(true)}
              className="font-semibold text-brand-cyan
                hover:text-white transition-all duration-300
                hover:underline underline-offset-4 cursor-pointer"
            >
              Kunal
            </button>
          </p>
        </div>
      </div>

      {/* CONTACT POPUP */}
      {showContact && (
        <div
          className="fixed inset-0 z-[100] flex items-center
            justify-center bg-black/60 backdrop-blur-sm px-4 py-6"
          onClick={() => setShowContact(false)}
        >
          <div
            className="relative w-full max-w-md rounded-3xl
              bg-white text-gray-800 shadow-2xl overflow-hidden
              animate-[fadeIn_0.25s_ease-out]"
            onClick={(e) => e.stopPropagation()}
          >

            {/* HEADER */}
            <div className="relative bg-brand-navy px-6 pt-8 pb-9
              text-center text-white">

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
                text-brand-navy shadow-lg">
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
              <div className="flex items-center gap-3 rounded-2xl
                border border-gray-100 bg-gray-50 p-3">

                <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                  <Mail size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">Email Address</p>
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
              <div className="flex items-center gap-3 rounded-2xl
                border border-gray-100 bg-gray-50 p-3">

                <div className="rounded-xl bg-green-100 p-3 text-green-600">
                  <Phone size={20} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-gray-400">Phone Number</p>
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
                  className="flex items-center justify-center gap-2
                    rounded-xl bg-green-500 py-3 text-sm
                    font-bold text-white hover:bg-green-600
                    transition"
                >
                  <MessageCircle size={18} />
                  WhatsApp
                </a>

                <a
                  href={`mailto:${contact.email}`}
                  className="flex items-center justify-center gap-2
                    rounded-xl bg-blue-600 py-3 text-sm
                    font-bold text-white hover:bg-blue-700
                    transition"
                >
                  <Mail size={18} />
                  Email Me
                </a>

                {/* <a
                  href={contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="col-span-2 flex items-center
                    justify-center gap-2 rounded-xl
                    border border-gray-200 py-3 text-sm
                    font-bold text-gray-700 hover:bg-gray-100
                    transition"
                >
                  <Linkedin size={18} />
                  Connect on LinkedIn
                  <ExternalLink size={15} />
                </a> */}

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
