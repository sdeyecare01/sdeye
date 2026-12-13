
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-[#242424] text-white mt-16 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-6 py-12">

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2">
              <a href="/" className="flex items-center">
                <img
                  src="/logo.png"
                  alt="Visiglasses"
                  className="h-12 w-auto object-contain"
                />
              </a>
              <span className="text-2xl font-bold">
                Visi<span className="text-orange-400">glasses</span>
              </span>
            </Link>

            <p className="text-gray-400 text-sm leading-7 mt-5 max-w-md">
              Discover eyewear that complements your style.
              Explore eyeglasses, sunglasses, power glasses and
              kids' eyewear at Visiglasses.
            </p>
          </div>

          {/* Shop */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Shop Eyewear
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link
                to="/products?category=Eyeglasses"
                className="hover:text-orange-400"
              >
                Eyeglasses
              </Link>

              <Link
                to="/products?category=Sunglasses"
                className="hover:text-orange-400"
              >
                Sunglasses
              </Link>

              <Link
                to="/products?category=Power Glasses"
                className="hover:text-orange-400"
              >
                Power Glasses
              </Link>

              <Link
                to="/products?category=Kids"
                className="hover:text-orange-400"
              >
                Kids Collection
              </Link>
            </div>
          </div>

          {/* Information */}
          <div>
            <h3 className="font-semibold text-lg mb-4">
              Information
            </h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/about" className="hover:text-orange-400">
                About Us
              </Link>

              <Link to="/contact" className="hover:text-orange-400">
                Contact Us
              </Link>

              <Link to="/privacy" className="hover:text-orange-400">
                Privacy Policy
              </Link>

              <Link to="/terms" className="hover:text-orange-400">
                Terms & Conditions
              </Link>

              <Link to="/refund" className="hover:text-orange-400">
                Refund Policy
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} Visiglasses. All rights reserved.<br/>
          Developed by Kunal
        </div>
      </div>
    </footer>
  );
}
