
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white mt-16 pb-20 md:pb-0">

      <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2
          lg:grid-cols-4 gap-10">

          {/* BRAND */}
          <div className="lg:col-span-2">

            <Link
              to="/"
              className="inline-flex items-center gap-2"
            >
              <img
                src="/logo.png"
                alt="Visiglasses"
                className="h-12 w-auto object-contain"
              />

              <span className="text-2xl font-extrabold text-white">
                Visi<span className="text-brand-cyan">glasses</span>
              </span>
            </Link>

            <p className="text-white/65 text-sm leading-7
              mt-5 max-w-md">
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
                to="/products?category=Power Glasses"
                className="transition-colors hover:text-brand-cyan"
              >
                Power Glasses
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
          <div>

            <h3 className="font-bold text-lg mb-4 text-white">
              Information
            </h3>

            <div className="flex flex-col gap-3 text-sm text-white/65">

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

        {/* COPYRIGHT */}
        <div className="border-t border-white/15 mt-10 pt-6
          text-center text-sm text-white/50">

          © {new Date().getFullYear()} Visiglasses.
          All rights reserved.

          <p className="mt-2">
            Developed by{" "}
            <span className="font-semibold text-brand-cyan">
              Kunal
            </span>
          </p>

        </div>

      </div>
    </footer>
  );
}
