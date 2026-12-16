import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import Products from "./pages/Products";
import Accessories from "./pages/Accessories";
import ContactLenses from "./pages/ContactLenses";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminLogin from "./pages/AdminLogin";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import Refund from "./pages/Refund";
import AdminDashboard from "./pages/AdminDashboard";
import AddProduct from "./pages/AddProduct";
import EditProduct from "./pages/EditProduct";
import ProtectedRoute from "./components/ProtectedRoute";
import Cart from "./pages/Cart";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {

  const ADMIN_PATH = import.meta.env.VITE_ADMIN_SECRET_PATH;


  const [deferredPrompt, setDeferredPrompt] = useState(null);

    // useEffect(() => {
    //   window.addEventListener("beforeinstallprompt", (e) => {
    //     e.preventDefault();
    //     setDeferredPrompt(e);
    //   });
    // }, []);

    // const installApp = () => {
    //   if (deferredPrompt) {
    //     deferredPrompt.prompt();
    //   }
    // };

  

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/accessories" element={<Accessories />} />
        <Route path="/contact-lenses" element={<ContactLenses />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart />} />
        {/* 🔐 Secret Admin Routes */}

        <Route
          path={`/${ADMIN_PATH}/login`}
          element={<AdminLogin />}
        />

        <Route
          path={`/${ADMIN_PATH}/dashboard`}
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path={`/${ADMIN_PATH}/add-product`}
          element={
            <ProtectedRoute>
              <AddProduct />
            </ProtectedRoute>
          }
        />

        <Route
          path={`/${ADMIN_PATH}/edit-product/:id`}
          element={
            <ProtectedRoute>
              <EditProduct />
            </ProtectedRoute>
          }
        />

        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refund" element={<Refund />} />

      </Routes>




      {/* {deferredPrompt && (
        <button
          onClick={installApp}
          className="fixed bottom-5 right-5 bg-black text-white px-4 py-2 rounded-lg shadow-lg z-50"
        >
          Install App
        </button>
      )} */}



      <Footer />
    </BrowserRouter>
  );
}

export default App;