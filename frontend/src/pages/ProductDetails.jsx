import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Container from "../components/common/Container";
import {
  getProductById,
  getProducts,
  getAccessoryCategories,
} from "../services/productService";
import { addToCart } from "../utils/cart";

const WHATSAPP_NUMBER = "918077799516";

const formatPrice = (price) =>
  Number(price || 0).toLocaleString("en-IN");

const toArray = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value.split(",").map((item) => item.trim()).filter(Boolean);
    }
  }
  return [];
};

const displayValue = (value) => {
  if (Array.isArray(value)) return value.join(", ");
  if (value && typeof value === "object") {
    return Object.entries(value)
      .map(([key, val]) => `${key}: ${val}`)
      .join(" | ");
  }
  return value ?? "";
};

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [accessoryCategories, setAccessoryCategories] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const galleryScrollRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedCatalogVariantId, setSelectedCatalogVariantId] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [selectedODVariant, setSelectedODVariant] = useState(null);
  const [selectedOSVariant, setSelectedOSVariant] = useState(null);
  const [odQuantity, setOdQuantity] = useState(1);
  const [osQuantity, setOsQuantity] = useState(1);
  const [includeOD, setIncludeOD] = useState(true);
  const [includeOS, setIncludeOS] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showLensModal, setShowLensModal] = useState(false);
  const [lensForm, setLensForm] = useState({
    lensType: "Single Vision",
    prescriptionStatus: "I have my prescription",
    odSph: "",
    odCyl: "",
    odAxis: "",
    osSph: "",
    osCyl: "",
    osAxis: "",
    pd: "",
    addPower: "",
    coatings: ["Anti-glare"],
    notes: "",
  });

  useEffect(() => {
    window.scrollTo(0, 0);

    let cancelled = false;

    const fetchProduct = async () => {
      setLoading(true);
      setError("");
      setProduct(null);
      setRelatedProducts([]);
      setSelectedImage("");
      setSelectedColor("");
      setSelectedSize("");
      setSelectedCatalogVariantId("");
      setQuantity(1);
      setSelectedODVariant(null);
      setSelectedOSVariant(null);
      setOdQuantity(1);
      setOsQuantity(1);
      setIncludeOD(true);
      setIncludeOS(true);

      try {
        const data = await getProductById(id);
        if (cancelled) return;

        setProduct(data);
        const catalogVariants = Array.isArray(data.specifications?.variants)
          ? data.specifications.variants
          : [];
        const hasCatalogVariants =
          (data.product_type === "eyewear" && data.specifications?.variant_type === "colour") ||
          (data.product_type === "accessory" && data.specifications?.variant_type === "pack_size");
        const firstCatalogVariant = hasCatalogVariants
          ? (catalogVariants.find((variant) => Number(variant.stock) > 0) || catalogVariants[0] || null)
          : null;
        setSelectedCatalogVariantId(firstCatalogVariant?.id ? String(firstCatalogVariant.id) : "");
        const firstVariantImage = Array.isArray(firstCatalogVariant?.images)
          ? firstCatalogVariant.images[0]
          : "";
        setSelectedImage(firstVariantImage || data.images?.[0]?.image_url || "");
        if (data.product_type === "accessory") {
          try {
            const categoryData = await getAccessoryCategories();
            if (!cancelled) setAccessoryCategories(Array.isArray(categoryData) ? categoryData : []);
          } catch (categoryError) {
            console.warn("Accessory category lookup failed:", categoryError);
          }
        }
        if (data.product_type === "contact_lens") {
          const variants = Array.isArray(data.specifications?.variants)
            ? data.specifications.variants
            : [];
          const firstAvailable = variants.find((variant) => Number(variant.stock) > 0) || null;
          setSelectedODVariant(firstAvailable);
          setSelectedOSVariant(firstAvailable);
        }

        const allProducts = await getProducts();
        if (cancelled) return;

        setRelatedProducts(
          allProducts
            .filter(
              (item) =>
                item.id !== data.id &&
                item.product_type === data.product_type &&
                item.category === data.category
            )
            .slice(0, 8)
        );
      } catch (err) {
        console.error("Product details error:", err);
        if (!cancelled) {
          setError("Unable to load this product. Please try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (product) {
      document.title = `${product.name} | Visiglasses`;
    }
    return () => {
      document.title = "Visiglasses";
    };
  }, [product]);

  const colors = useMemo(
    () => toArray(product?.frame_colors),
    [product]
  );

  const sizes = useMemo(
    () => toArray(product?.sizes),
    [product]
  );

  const lensFeatures = useMemo(
    () => toArray(product?.lens_features),
    [product]
  );

  const specifications =
    product?.specifications &&
    typeof product.specifications === "object"
      ? Object.entries(product.specifications).filter(
          ([key]) => !["variants", "variant_type"].includes(key)
        )
      : [];

  const isContactLens = product?.product_type === "contact_lens";
  const isAccessory = product?.product_type === "accessory";
  const catalogVariantType = product?.specifications?.variant_type || "";
  const catalogVariants = Array.isArray(product?.specifications?.variants)
    ? product.specifications.variants
    : [];
  const hasCatalogVariants =
    (product?.product_type === "eyewear" && catalogVariantType === "colour") ||
    (isAccessory && catalogVariantType === "pack_size");
  const selectedCatalogVariant = hasCatalogVariants
    ? catalogVariants.find((variant) => String(variant.id) === String(selectedCatalogVariantId)) || null
    : null;
  const selectedVariantImages = Array.isArray(selectedCatalogVariant?.images)
    ? selectedCatalogVariant.images.filter((url) => typeof url === "string" && url.trim())
    : [];
  const productGalleryImages = (product?.images || [])
    .map((image) => image?.image_url)
    .filter(Boolean);
  const galleryImages = hasCatalogVariants && selectedVariantImages.length
    ? selectedVariantImages
    : productGalleryImages;
  const firstSelectedVariantImage = selectedVariantImages[0] || productGalleryImages[0] || "";
  const selectedCatalogVariantName = selectedCatalogVariant?.name || "";

  useEffect(() => {
    if (!hasCatalogVariants) return;
    setSelectedImage(firstSelectedVariantImage);

    galleryScrollRef.current?.scrollTo({
      left: 0,
      behavior: "auto",
    });
    setQuantity(1);
    if (catalogVariantType === "colour") setSelectedColor(selectedCatalogVariantName);
    if (catalogVariantType === "pack_size") setSelectedSize(selectedCatalogVariantName);
  }, [selectedCatalogVariantId, hasCatalogVariants, firstSelectedVariantImage, catalogVariantType, selectedCatalogVariantName]);

  const contactLensSpecifications =
    product?.product_type === "contact_lens" &&
    product?.specifications &&
    typeof product.specifications === "object"
      ? product.specifications
      : null;

  const contactLensVariants = Array.isArray(contactLensSpecifications?.variants)
    ? contactLensSpecifications.variants
    : [];

  const isPowerContactLens = contactLensSpecifications?.lens_type === "power";
  const isColourContactLens = contactLensSpecifications?.lens_type === "colour";

  const price = Number(selectedCatalogVariant?.price ?? product?.price ?? 0);
  const originalPrice = Number(selectedCatalogVariant?.original_price ?? product?.original_price ?? 0);
  const selectedStock = hasCatalogVariants
    ? Number(selectedCatalogVariant?.stock || 0)
    : Number(product?.stock || 0);
  const hasDiscount = originalPrice > price && price > 0;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  const accessoryCategoryName =
    accessoryCategories.find(
      (category) => String(category.id) === String(product?.accessory_category_id)
    )?.name || product?.category || "Accessories";

  const getVariantLabel = (variant) => {
    if (!variant) return "Not selected";
    if (isPowerContactLens) return `Power ${variant.power}`;
    return `${variant.colour} · ${variant.power_type} · Power ${variant.power}`;
  };

  const selectedEyeLines = [
    includeOD ? { eye: "OD", variant: selectedODVariant, quantity: odQuantity } : null,
    includeOS ? { eye: "OS", variant: selectedOSVariant, quantity: osQuantity } : null,
  ].filter(Boolean);

  const contactLensTotal = selectedEyeLines.reduce(
    (sum, line) => sum + Number(line.variant?.price || 0) * Number(line.quantity || 0),
    0
  );

  const hasValidContactLensSelection =
    selectedEyeLines.length > 0 &&
    selectedEyeLines.every(
      (line) =>
        line.variant &&
        Number(line.variant.stock) >= Number(line.quantity) &&
        Number(line.quantity) >= 1
    );

  const addContactLensSelectionsToCart = () => {
    selectedEyeLines.forEach(({ eye, variant, quantity: eyeQuantity }) => {
      const variantKey = isPowerContactLens
        ? `power:${variant.power}`
        : `colour:${variant.colour}|${variant.power_type}|${variant.power}`;

      addToCart({
        id: product.id,
        name: product.name,
        brand: product.brand || "",
        image: selectedImage,
        product_type: "contact_lens",
        eye,
        lens_type: contactLensSpecifications?.lens_type || "",
        variant_key: variantKey,
        variant: {
          colour: variant.colour || "",
          power_type: variant.power_type || "",
          power: variant.power ?? "",
          price: Number(variant.price || 0),
          stock: Number(variant.stock || 0),
        },
        price: Number(variant.price || 0),
        quantity: Number(eyeQuantity),
      });
    });
  };

  const handleAddToCart = () => {
    if (!product) return;

    if (isContactLens) {
      if (!hasValidContactLensSelection) {
        alert("Select an in-stock variant and valid quantity for at least one eye.");
        return;
      }
      addContactLensSelectionsToCart();
      alert("Contact lens selection added to cart!");
      return;
    }

    if (selectedStock <= 0 || (hasCatalogVariants && !selectedCatalogVariant)) {
      alert("This option is currently out of stock. Please select another option.");
      return;
    }
    if (quantity > selectedStock) {
      alert(`Only ${selectedStock} item(s) are available for this option.`);
      return;
    }

    const catalogVariantKey = hasCatalogVariants
      ? `${catalogVariantType}:${selectedCatalogVariant.id}`
      : "";
    const added = addToCart({
      id: product.id,
      name: product.name,
      price,
      image: selectedImage,
      size: catalogVariantType === "pack_size" ? (selectedCatalogVariant?.name || selectedSize || "Standard") : (selectedSize || "Standard"),
      color: catalogVariantType === "colour" ? (selectedCatalogVariant?.name || selectedColor || "Default") : (selectedColor || "Default"),
      variant_key: catalogVariantKey,
      variant: hasCatalogVariants ? {
        id: selectedCatalogVariant.id,
        name: selectedCatalogVariant.name,
        variant_type: catalogVariantType,
        color_code: selectedCatalogVariant.color_code || "",
        price,
        original_price: originalPrice,
        stock: selectedStock,
      } : undefined,
      quantity,
      product_type: product.product_type || "eyewear",
      accessory_category_id: product.accessory_category_id || null,
      category: isAccessory ? accessoryCategoryName : (product.category || ""),
      stock: hasCatalogVariants || isAccessory ? selectedStock : undefined,
    });

    if (!added && isAccessory) {
      alert("This accessory is currently out of stock.");
      return;
    }

    alert(isAccessory ? "Accessory added to cart successfully!" : "Added to cart successfully!");
  };

  const handleWhatsAppOrder = () => {
    if (!product) return;

    let message = "";

    if (isContactLens) {
      if (!hasValidContactLensSelection) {
        alert("Select an in-stock variant and valid quantity for at least one eye.");
        return;
      }

      const lines = selectedEyeLines.map(({ eye, variant, quantity: eyeQuantity }) => {
        const label = getVariantLabel(variant);
        const lineTotal = Number(variant.price) * Number(eyeQuantity);
        return `${eye} (${eye === "OD" ? "Right Eye" : "Left Eye"})
Variant: ${label}
Quantity: ${eyeQuantity}
Unit Price: ₹${formatPrice(variant.price)}
Subtotal: ₹${formatPrice(lineTotal)}`;
      }).join("\n\n");

      message = `Hello Visiglasses,

I would like to order contact lenses:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}

${lines}

Total Amount: ₹${formatPrice(contactLensTotal)}

Product Link: ${window.location.origin}/product/${product.id}

Please confirm availability and ordering details.`;
    } else {
      if (selectedStock <= 0 || (hasCatalogVariants && !selectedCatalogVariant)) {
        alert("This option is currently out of stock. Please select another option.");
        return;
      }
      if (quantity > selectedStock) {
        alert(`Only ${selectedStock} item(s) are available for this option.`);
        return;
      }

      const selectedOptionLabel = hasCatalogVariants
        ? `${catalogVariantType === "colour" ? "Colour" : "Pack size"}: ${selectedCatalogVariant?.name || "Not selected"}`
        : "";
      message = isAccessory
        ? `Hello Visiglasses,

I would like to order this accessory:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}
Category: ${accessoryCategoryName}
${selectedOptionLabel}
Quantity: ${quantity}
Unit Price: ₹${formatPrice(price)}
Total: ₹${formatPrice(price * quantity)}
Availability: ${isOutOfStock ? "Out of stock" : "Please confirm"}

Product Link: ${window.location.origin}/product/${product.id}

Please confirm availability and ordering details.`
        : `Hello Visiglasses,

I would like to order this eyewear product:

Product: ${product.name}
Brand: ${product.brand || "Not specified"}
Category: ${product.category || "Not specified"}
Frame Type: ${product.frame_type || "Not specified"}
Frame Shape: ${product.frame_shape || "Not specified"}
Frame Material: ${product.frame_material || "Not specified"}
Lens Type: ${product.lens_type || "Not specified"}
Frame Color: ${selectedCatalogVariant?.name || selectedColor || "Not selected"}
Size: ${selectedSize || "Standard"}
Quantity: ${quantity}
Price: ₹${price}
Total: ₹${price * quantity}

Product Link: ${window.location.origin}/product/${product.id}

Please share the availability and ordering details.`;
    }

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
  };

  const scrollToGalleryImage = (index) => {
    const gallery = galleryScrollRef.current;
    if (!gallery) return;

    gallery.scrollTo({
      left: index * gallery.clientWidth,
      behavior: "smooth",
    });
  };

  const handleGalleryScroll = () => {
    const gallery = galleryScrollRef.current;
    if (!gallery || !galleryImages.length) return;

    const activeIndex = Math.round(
      gallery.scrollLeft / Math.max(gallery.clientWidth, 1)
    );
    const activeImage = galleryImages[activeIndex];

    if (activeImage && activeImage !== selectedImage) {
      setSelectedImage(activeImage);
    }
  };

  const updateLensForm = (field, value) => {
    setLensForm((current) => ({ ...current, [field]: value }));
  };

  const toggleLensCoating = (coating) => {
    setLensForm((current) => ({
      ...current,
      coatings: current.coatings.includes(coating)
        ? current.coatings.filter((item) => item !== coating)
        : [...current.coatings, coating],
    }));
  };

  const handleLensWhatsAppOrder = () => {
    if (
      lensForm.prescriptionStatus === "I have my prescription" &&
      (!lensForm.odSph.trim() || !lensForm.osSph.trim())
    ) {
      alert("Please enter the SPH power for both eyes, or choose that you need an eye test.");
      return;
    }

    const prescription = lensForm.prescriptionStatus === "I have my prescription"
      ? `Right eye (OD): SPH ${lensForm.odSph}, CYL ${lensForm.odCyl || "Not provided"}, AXIS ${lensForm.odAxis || "Not provided"}
Left eye (OS): SPH ${lensForm.osSph}, CYL ${lensForm.osCyl || "Not provided"}, AXIS ${lensForm.osAxis || "Not provided"}\nPD: ${lensForm.pd || "Not provided"}\nADD: ${lensForm.addPower || "Not provided"}`
      : "Customer needs an eye test / prescription assistance.";

    const message = `Hello Visiglasses, I would like to customise lenses for this frame.

Product: ${product.name}
Brand: ${product.brand || "Visiglasses"}
Frame colour: ${selectedCatalogVariant?.name || selectedColor || "Not selected"}
Frame size: ${selectedSize || "Not selected"}
Quantity: ${quantity}
Frame price: ₹${formatPrice(price)}

Lens type: ${lensForm.lensType}
Prescription status: ${lensForm.prescriptionStatus}
${prescription}
Lens treatments: ${lensForm.coatings.length ? lensForm.coatings.join(", ") : "No additional coating selected"}
Additional notes: ${lensForm.notes || "None"}

Product link: ${window.location.origin}/product/${product.id}

Please confirm lens options, final price and availability. I can share my prescription on WhatsApp if required.`;

    const whatsappURL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(whatsappURL, "_blank", "noopener,noreferrer");
    setShowLensModal(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-page">
        <p className="text-text-secondary">Loading product...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-4 bg-page">
        <h2 className="text-xl font-semibold text-brand-navy">
          {error || "Product not found"}
        </h2>
        <button
          onClick={() => navigate("/products")}
          className="bg-brand-teal hover:bg-brand-blue text-white px-6 py-3 rounded-full transition"
        >
          Browse Products
        </button>
      </div>
    );
  }

  const isOutOfStock = selectedStock <= 0;

  return (
    <section className="min-h-screen bg-[#F7FAFC] pb-28 text-[#172B3D] md:pb-16">
      <Container>
        {/* Breadcrumb and back navigation */}
        

        {/* Product hero */}
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div className="min-w-0">
            {/* <div className="relative overflow-hidden border border-[#E5EDF1] bg-white shadow-sm"> */}
              <div className="relative overflow-hidden border-0 bg-transparent
                shadow-none sm:rounded-2xl sm:border sm:border-[#E5EDF1]
                sm:bg-white sm:shadow-sm">             
              {/* <div className="absolute left-4 top-4 z-10 flex items-center gap-1 rounded-full bg-[#FFF3D8] px-3 py-1 text-[11px] font-bold text-[#9A6412]">
                <span>♛</span> Best Seller
              </div>
              <button onClick={() => navigate(-1)} aria-label="Go back" className="absolute left-3 top-14 z-10 rounded-full bg-white/90 px-3 py-2 text-xl shadow-sm">←</button> */}
              
              <div className="flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap pt-2 pb-2 text-xs text-slate-500 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  type="button"
                  onClick={() => navigate("/")}
                  className="shrink-0 transition-colors hover:text-brand-teal"
                >
                  Home
                </button>

                <span className="shrink-0 text-slate-300">›</span>

                <button
                  type="button"
                  onClick={() => {
                    const params = new URLSearchParams();
                    params.set("product_type", product.product_type || "eyewear");
                    if (product.category) params.set("category", product.category);
                    if (product.product_type === "accessory" && product.accessory_category_id) {
                      params.set("accessory_category_id", String(product.accessory_category_id));
                    }
                    navigate(`/products?${params.toString()}`);
                  }}
                  className="shrink-0 font-medium transition-colors hover:text-brand-teal"
                >
                  {product.category || "Eyeglasses"}
                </button>

                {product.gender && (
                  <>
                    <span className="shrink-0 text-slate-300">›</span>
                    <button
                      type="button"
                      onClick={() => {
                        const params = new URLSearchParams();
                        params.set("product_type", product.product_type || "eyewear");
                        if (product.category) params.set("category", product.category);
                        params.set("gender", product.gender);
                        if (product.product_type === "accessory" && product.accessory_category_id) {
                          params.set("accessory_category_id", String(product.accessory_category_id));
                        }
                        navigate(`/products?${params.toString()}`);
                      }}
                      className="shrink-0 font-medium transition-colors hover:text-brand-teal"
                    >
                      {product.gender}
                    </button>
                  </>
                )}

                <span className="shrink-0 text-slate-300">›</span>
                <span className="min-w-0 truncate font-semibold text-slate-700">
                  {product.name}
                </span>
              </div>

              
              {/* Swipeable product gallery: swipe the image itself to see more views */}
               
{/* Product gallery with floating back button */}
<div className="relative">

  {/* BACK BUTTON ON IMAGE */}
  <button
    type="button"
    onClick={() => navigate(-1)}
    aria-label="Go back"
    className="absolute left-3 top-3 z-30
      flex h-9 w-9 items-center justify-center
      rounded-full bg-white/90 shadow-md
      backdrop-blur-sm transition-all duration-200
      hover:scale-110 hover:bg-white active:scale-95"
  >
    

        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 1536 1024"
            fill="none"
            className="h-10 w-10"
          >
            <path
              d="M 724 263 L 430 550 L 724 826 M 430 550 L 1104 550"
              stroke="#06245F"
              stroke-width="124"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
    
  </button>
          
  {/* SWIPEABLE PRODUCT IMAGES */}
  <div
    ref={galleryScrollRef}
    onScroll={handleGalleryScroll}
    className="flex w-full snap-x snap-mandatory
      overflow-x-auto overflow-y-hidden scroll-smooth
      bg-white [scrollbar-width:none]
      [&::-webkit-scrollbar]:hidden"
  >
    {galleryImages.length > 0 ? (
      galleryImages.map((imageUrl, index) => (
        <div
          key={`${imageUrl}-${index}`}
          className="flex aspect-square w-full min-w-full
            shrink-0 snap-center items-center justify-center
            overflow-hidden bg-white"
        >
          <img
            src={imageUrl}
            alt={`${product.name} view ${index + 1}`}
            draggable="false"
            className="block h-full w-full select-none
              object-contain object-center"
          />
        </div>
      ))
    ) : (
      <div className="flex aspect-square w-full min-w-full
        items-center justify-center text-sm text-slate-400">
        No product image available
      </div>
    )}
  </div>

</div>

            </div>

            {galleryImages.length > 0 && (
              <div className="mt-3 flex gap-3 overflow-x-auto
                scroll-smooth [scrollbar-width:none]
                [&::-webkit-scrollbar]:hidden">
                {galleryImages.map((imageUrl, index) => (
                  <button
                    key={`${imageUrl}-${index}`}
                    type="button"
                    onClick={() => {
                      setSelectedImage(imageUrl);
                      scrollToGalleryImage(index);
                    }}
                    aria-label={`View product image ${index + 1}`}
                    className={`h-[76px] w-[76px] shrink-0 overflow-hidden
                      rounded-xl border-2 bg-white p-1 transition-all duration-200
                      ${selectedImage === imageUrl
                        ? "border-brand-teal ring-2 ring-brand-teal/10 shadow-sm"
                        : "border-slate-100"}`}
                  >
                    <img
                      src={imageUrl}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0 space-y-4">
            <div>
              <div className="mb-2 inline-flex rounded-full bg-[#FFF3D8] px-3 py-1 text-[11px] font-bold text-[#98620E]">♛ Best Seller</div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-extrabold tracking-tight text-[#172B3D] sm:text-3xl">{product.name}</h1>
                  <p className="mt-1 text-sm text-slate-500">{product.category || "Eyeglasses"}{product.gender ? ` • ${product.gender}` : ""}</p>
                </div>
                <div className="flex shrink-0 gap-2">
                  {/* <button type="button" onClick={() => alert("Wishlist feature can be connected to your account system.")} aria-label="Add to wishlist" className="rounded-xl border border-slate-200 bg-white p-2.5 text-xl hover:border-brand-teal">♡</button> */}
                  <button
  type="button"
  onClick={() => {
    const url = window.location.href;

    if (navigator.share) {
      navigator.share({
        title: product.name,
        url,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(url).then(() => {
        alert("Product link copied.");
      });
    }
  }}
  aria-label="Share product"
  className="flex h-10 w-10 items-center justify-center
    rounded-xl border border-slate-200 bg-white
    text-slate-700 transition-all duration-200
    hover:border-brand-teal hover:text-brand-teal
    hover:bg-[#EAF8FA] active:scale-95"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <path d="M8.7 10.7l6.6-4.4M8.7 13.3l6.6 4.4" />
  </svg>
</button>
                  {/* <button type="button" onClick={() => { const url = window.location.href; if (navigator.share) navigator.share({ title: product.name, url }).catch(() => {}); else navigator.clipboard?.writeText(url).then(() => alert("Product link copied.")); }} aria-label="Share product" className="rounded-xl border border-slate-200 bg-white p-2.5 text-lg hover:border-brand-teal">♧</button> */}
                </div>
              </div>
              {product.rating > 0 && <p className="mt-2 text-sm text-slate-600"><span className="text-amber-400">★★★★★</span> <b>{product.rating}</b>{product.review_count ? ` (${Number(product.review_count).toLocaleString("en-IN")} reviews)` : ""}</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 pb-3">
              <span className="text-3xl font-extrabold text-[#172B3D]">₹{formatPrice(price)}</span>
              {hasDiscount && <><span className="text-base text-slate-500 line-through">₹{formatPrice(originalPrice)}</span><span className="rounded-full bg-[#E3F6EF] px-3 py-1 text-xs font-bold text-[#16836F]">{discountPercent}% OFF</span></>}
              <p className="w-full text-[11px] text-slate-500">Inclusive of all taxes&nbsp; | &nbsp;Free shipping on orders above ₹999</p>
            </div>

            {/* Colour / pack-size variants */}

{hasCatalogVariants && (
  <div className="space-y-3">

    {/* HEADER */}
    <div className="flex items-center justify-between gap-3">
      <div>
        <h2 className="text-sm sm:text-base font-bold text-brand-navy">
          {catalogVariantType === "colour"
            ? "Choose Frame Colour"
            : "Choose Pack Size"}
        </h2>
        {/* <p className="mt-0.5 text-[11px] text-slate-400">
          Swipe to explore available options
        </p> */}
      </div>

      {selectedCatalogVariant && (
        <span className="shrink-0 rounded-full bg-[#E5F7F6]
          px-3 py-1.5 text-xs font-bold text-brand-teal">
          {selectedCatalogVariant.name}
        </span>
      )}
    </div>

    {/* HORIZONTAL SCROLL CONTAINER */}
    <div
      className="flex gap-2.5 overflow-x-auto overflow-y-hidden
        snap-x snap-mandatory scroll-smooth
        pb-3 -mx-1 px-1 pt-4
        [scrollbar-width:none]
        [&::-webkit-scrollbar]:hidden"
    >
      {catalogVariants.map((variant) => {
        const active =
          String(variant.id) === String(selectedCatalogVariantId);

        const available = Number(variant.stock) > 0;

        return (
          <button
            key={variant.id}
            type="button"
            disabled={!available}
            onClick={() =>
              setSelectedCatalogVariantId(String(variant.id))
            }
            aria-pressed={active}
            className={`
              relative flex shrink-0 snap-start flex-col
              w-[112px] min-h-[112px] overflow-hidden
              rounded-2xl border p-3 text-left
              transition-all duration-300 ease-out

              ${
                active
                  ? "border-brand-teal bg-gradient-to-br from-[#E5F7FA] to-white ring-1 ring-brand-teal shadow-md shadow-brand-teal/10 -translate-y-0.5"
                  : "border-slate-200 bg-white hover:border-brand-teal/50 hover:shadow-sm"
              }

              ${!available ? "opacity-40 cursor-not-allowed" : ""}
            `}
          >

            {/* SELECTED INDICATOR */}
            {active && (
              <span className="absolute right-2 top-2 flex h-4 w-4
                items-center justify-center rounded-full
                bg-brand-teal text-[10px] font-bold text-white">
                ✓
              </span>
            )}

            {/* COLOUR SWATCH */}
            {catalogVariantType === "colour" && (
              <span
                className="mb-3 block h-7 w-7 rounded-full
                  border border-black/10 shadow-sm"
                style={{
                  backgroundColor: variant.color_code || "#d1d5db",
                }}
              />
            )}

            {/* PACK SIZE ICON / SPACING */}
            {catalogVariantType === "pack_size" && (
              <span className="mb-3 flex h-7 w-7 items-center
                justify-center rounded-lg bg-[#EAF5F8]
                text-brand-teal text-sm font-bold">
                {variant.name?.charAt(0)?.toUpperCase() || "P"}
              </span>
            )}

            {/* VARIANT NAME */}
            <span className="w-full truncate text-[11px]
              font-bold text-brand-navy">
              {variant.name}
            </span>

            {/* PRICE */}
            <span className="mt-1 text-xs font-semibold text-brand-teal">
              ₹{formatPrice(variant.price)}
            </span>

            {/* STOCK */}
            <span className="mt-1 text-[9px] text-slate-400">
              {available
                ? `${variant.stock} available`
                : "Out of stock"}
            </span>

          </button>
        );
      })}
    </div>

    {/* SCROLL HINT */}
    {catalogVariants.length > 2 && (
      <div className="flex items-center justify-end gap-1
        text-[10px] font-medium text-slate-400">
        <span>Swipe for more</span>
        <span className="text-brand-teal">→</span>
      </div>
    )}

  </div>
)}


            {!isAccessory && !hasCatalogVariants && colors.length > 0 && <div><h2 className="mb-2 font-bold">Frame Colour</h2><div className="flex flex-wrap gap-2">{colors.map((color, index) => { const name = typeof color === "object" ? color.name || color.color || `Colour ${index + 1}` : color; return <button key={index} onClick={() => setSelectedColor(name)} className={`rounded-full border px-3 py-2 text-sm ${selectedColor === name ? "border-brand-teal bg-[#EAF8FA]" : "border-slate-200 bg-white"}`}>{name}</button>; })}</div></div>}

            {!isAccessory && sizes.length > 0 && <div><div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Frame Size</h2><button type="button" onClick={() => alert("Please contact Visiglasses for frame size guidance.")} className="text-xs font-semibold text-brand-teal">♢ Size Guide</button></div><div className="flex flex-wrap gap-2">{sizes.map((size, index) => { const name = typeof size === "object" ? size.name || size.size || `Size ${index + 1}` : size; return <button key={index} onClick={() => setSelectedSize(name)} className={`rounded-lg border px-4 py-2 text-sm ${selectedSize === name ? "border-brand-teal bg-[#E7F6F7] font-semibold" : "border-slate-200 bg-white"}`}>{name}</button>; })}</div></div>}

            {!isContactLens && <div><h2 className="mb-2 font-bold">Quantity</h2><div className="flex items-center gap-3"><button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-9 w-9 rounded-lg border border-slate-200 bg-white">−</button><span className="w-5 text-center font-semibold">{quantity}</span><button onClick={() => setQuantity((q) => Math.min(selectedStock || 1, q + 1))} disabled={isOutOfStock || quantity >= selectedStock} className="h-9 w-9 rounded-lg border border-slate-200 bg-white disabled:opacity-40">+</button><span className="text-xs text-slate-500">{isOutOfStock ? "Out of stock" : `${selectedStock} available`}</span></div></div>}

            {/* Lens customisation entry point */}
            {!isContactLens && !isAccessory && <button type="button" onClick={() => setShowLensModal(true)} className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#CDE8E8] bg-gradient-to-r from-[#E8F8F7] to-[#F0FAFB] p-4 text-left transition hover:border-brand-teal">
              <div><p className="font-bold text-[#173747]">Need Prescription Lenses?</p><p className="mt-1 text-xs leading-relaxed text-slate-600">Add your power, blue-light or anti-glare lenses and get it customised for you.</p><span className="mt-3 inline-flex rounded-full bg-brand-teal px-4 py-2 text-xs font-bold text-white">Choose Lens </span></div>
              {/* <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-4xl">👓</div> */}
            </button>}

            {/* <div className="grid grid-cols-4 gap-2 rounded-xl border border-slate-100 bg-white p-3 text-center">
              {[ ["♧", "Free Shipping", "Above ₹999"], ["↶", "Easy Returns", "30 Days"], ["▣", "Secure Payment", "100% Safe"], ["♢", "Warranty", "1 Year"] ].map(([icon, title, sub]) => <div key={title}><div className="text-lg">{icon}</div><p className="text-[10px] font-bold leading-tight">{title}</p><p className="mt-1 text-[9px] text-slate-500">{sub}</p></div>)}
            </div> */}

            <div className="hidden gap-3 pt-1 md:flex">
              <button onClick={handleAddToCart} disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock} className="flex-1 rounded-full border border-brand-teal py-3 font-bold text-brand-teal disabled:opacity-50">Add to Cart</button>
              <button onClick={handleWhatsAppOrder} disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock} className="flex-1 rounded-full bg-brand-teal py-3 font-bold text-white disabled:opacity-50">Order Now</button>
            </div>
          </div>
        </div>

        {/* Product overview and specifications */}
        <div className="mt-9 grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"><h2 className="font-extrabold">Product Overview</h2><p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description || `A stylish and lightweight ${product.name} designed for everyday wear, comfort and a confident look.`}</p></section>
          <section className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5"><h2 className="font-extrabold">Specifications</h2><div className="mt-3 divide-y divide-slate-100">{(isAccessory ? [["Product Type", "Accessory"], ["Category", accessoryCategoryName], ["Availability", isOutOfStock ? "Out of stock" : "In stock"]] : [["Frame Type", product.frame_type], ["Frame Shape", product.frame_shape], ["Lens Type", product.lens_type], ["Material", product.frame_material], ["Gender", product.gender], ...specifications.map(([key, value]) => [key.replaceAll("_", " "), displayValue(value)])]).filter(([, value]) => value !== undefined && value !== null && value !== "").map(([label, value]) => <div key={label} className="flex justify-between gap-4 py-2 text-sm"><span className="capitalize text-slate-500">{label}</span><span className="text-right font-medium text-slate-800">{value}</span></div>)}</div></section>
        </div>

        {/* Contact lens product controls retained */}
        {/* {contactLensSpecifications && <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-4"><h2 className="font-bold">Contact Lens Prescription Selection</h2><p className="mt-1 text-xs text-slate-500">Choose the required power for each eye.</p>{[ {eye:"OD",label:"Right Eye",enabled:includeOD,setEnabled:setIncludeOD,selected:selectedODVariant,setSelected:setSelectedODVariant,qty:odQuantity,setQty:setOdQuantity}, {eye:"OS",label:"Left Eye",enabled:includeOS,setEnabled:setIncludeOS,selected:selectedOSVariant,setSelected:setSelectedOSVariant,qty:osQuantity,setQty:setOsQuantity} ].map((eye) => <div key={eye.eye} className="mt-3 rounded-xl border border-slate-100 p-3"><label className="flex items-center justify-between text-sm font-semibold"><span>{eye.eye} · {eye.label}</span><input type="checkbox" checked={eye.enabled} onChange={(e) => eye.setEnabled(e.target.checked)} /></label>{eye.enabled && <select className="mt-3 w-full rounded-lg border border-slate-200 p-3 text-sm" value={Math.max(0, contactLensVariants.indexOf(eye.selected))} onChange={(e) => { eye.setSelected(contactLensVariants[Number(e.target.value)] || null); eye.setQty(1); }}>{contactLensVariants.map((variant, index) => <option key={index} value={index} disabled={Number(variant.stock) <= 0}>{getVariantLabel(variant)} · ₹{formatPrice(variant.price)} · {variant.stock} available</option>)}</select>}</div>)}</div>} */}
            {contactLensSpecifications && (
              <div className="space-y-4 mt-6 rounded-2xl border border-border bg-white p-4 md:p-5">
                <div>
                  <h2 className="font-bold text-brand-navy">Prescription selection</h2>
                  <p className="mt-1 text-xs text-text-secondary">
                    Select the right and left eye independently. You can choose different powers, colours and quantities.
                  </p>
                </div>

                {[
                  {
                    eye: "OD",
                    description: "Right Eye",
                    enabled: includeOD,
                    setEnabled: setIncludeOD,
                    selected: selectedODVariant,
                    setSelected: setSelectedODVariant,
                    quantity: odQuantity,
                    setQuantity: setOdQuantity,
                  },
                  {
                    eye: "OS",
                    description: "Left Eye",
                    enabled: includeOS,
                    setEnabled: setIncludeOS,
                    selected: selectedOSVariant,
                    setSelected: setSelectedOSVariant,
                    quantity: osQuantity,
                    setQuantity: setOsQuantity,
                  },
                ].map((eye) => {
                  const selectedIndex = contactLensVariants.findIndex(
                    (variant) => variant === eye.selected
                  );
                  const availableStock = Number(eye.selected?.stock || 0);
                  return (
                    <div key={eye.eye} className="rounded-xl border border-border p-3 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-brand-navy">{eye.eye} · {eye.description}</p>
                          {/* <p className="text-xs text-text-secondary">Select this eye for your order</p> */}
                        </div>
                        <label className="flex items-center gap-2 text-sm font-medium text-brand-navy">
                          <input
                            type="checkbox"
                            checked={eye.enabled}
                            onChange={(event) => eye.setEnabled(event.target.checked)}
                            className="h-4 w-4 accent-[#087E89]"
                          />
                          Include
                        </label>
                      </div>

                      {eye.enabled && (
                        <>
                          <select
                            value={selectedIndex >= 0 ? String(selectedIndex) : ""}
                            onChange={(event) => {
                              const next = contactLensVariants[Number(event.target.value)] || null;
                              eye.setSelected(next);
                              eye.setQuantity(1);
                            }}
                            className="w-full rounded-lg border border-border bg-white px-3 py-3 text-sm text-brand-navy"
                          >
                            <option value="" disabled>Select {isPowerContactLens ? "power" : "colour and power"}</option>
                            {contactLensVariants.map((variant, index) => {
                              const label = isPowerContactLens
                                ? `Power ${variant.power}`
                                : `${variant.colour} · ${variant.power_type} · Power ${variant.power}`;
                              return (
                                <option key={`${label}-${index}`} value={index} disabled={Number(variant.stock) <= 0}>
                                  {label} — ₹{formatPrice(variant.price)} ({variant.stock} in stock)
                                </option>
                              );
                            })}
                          </select>

                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => eye.setQuantity((value) => Math.max(1, value - 1))}
                                disabled={eye.quantity <= 1}
                                className="h-9 w-9 rounded-lg border border-border text-brand-navy disabled:opacity-40"
                              >−</button>
                              <span className="min-w-5 text-center font-semibold text-brand-navy">{eye.quantity}</span>
                              <button
                                type="button"
                                onClick={() => eye.setQuantity((value) => Math.min(availableStock || 1, value + 1))}
                                disabled={!eye.selected || eye.quantity >= availableStock}
                                className="h-9 w-9 rounded-lg border border-border text-brand-navy disabled:opacity-40"
                              >+</button>
                              <span className="text-xs text-text-secondary">Qty</span>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-text-secondary">Eye subtotal</p>
                              <p className="font-bold text-brand-teal">
                                ₹{formatPrice(Number(eye.selected?.price || 0) * eye.quantity)}
                              </p>
                            </div>
                          </div>
                          {eye.selected && (
                            <p className="text-xs text-text-secondary">
                              {getVariantLabel(eye.selected)} · {availableStock} available
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}

                <div className="flex items-center justify-between border-t border-border pt-3">
                  <span className="font-semibold text-brand-navy">Selected total</span>
                  <span className="text-xl font-bold text-brand-teal">₹{formatPrice(contactLensTotal)}</span>
                </div>
              </div>
            )}

        {/* You may also like */}
        {relatedProducts.length > 0 && <section className="mt-10"><div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-extrabold">You May Also Like</h2>
        
        
<button
  type="button"
  onClick={() => {
    const params = new URLSearchParams();

    // Keep the same product type
    params.set("product_type", product.product_type || "eyewear");

    // Keep the same category
    if (product.category) {
      params.set("category", product.category);
    }

    // Keep the same gender
    if (product.gender) {
      params.set("gender", product.gender);
    }

    // Preserve accessory category
    if (
      product.product_type === "accessory" &&
      product.accessory_category_id
    ) {
      params.set(
        "accessory_category_id",
        String(product.accessory_category_id)
      );
    }

    navigate(`/products?${params.toString()}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }}
  className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-teal transition-all duration-300 hover:text-brand-blue"
>
  View All
  <span className="transition-transform duration-300 group-hover:translate-x-1">
    →
  </span>
</button>        
        
        </div><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{relatedProducts.slice(0,6).map((item) => <button key={item.id} onClick={() => navigate(`/product/${item.id}`)} className="overflow-hidden rounded-2xl border border-slate-100 bg-white text-left transition hover:-translate-y-1 hover:shadow-md"><div className="bg-white p-2"><img src={item.images?.[0]?.image_url || ""} alt={item.name} className="aspect-square w-full object-contain" /></div><div className="p-3"><p className="line-clamp-2 text-xs font-medium">{item.name}</p><p className="mt-1 font-extrabold">₹{formatPrice(item.price)}</p></div></button>)}</div></section>}

<div className="mt-3 flex w-full justify-center">
  <button
    type="button"
    onClick={() => {
      const params = new URLSearchParams();

      params.set("product_type", product.product_type || "eyewear");

      if (product.category) {
        params.set("category", product.category);
      }

      if (product.gender) {
        params.set("gender", product.gender);
      }

      if (
        product.product_type === "accessory" &&
        product.accessory_category_id
      ) {
        params.set(
          "accessory_category_id",
          String(product.accessory_category_id)
        );
      }

      navigate(`/products?${params.toString()}`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }}
    className="inline-flex rounded-full bg-brand-teal
      px-9 py-3 text-s font-bold text-white
      shadow-sm transition-all hover:shadow-md
      hover:scale-105"
  >
    View All
  </button>
</div>

      </Container>

      {/* Fixed mobile purchase bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-[0_-5px_20px_rgba(15,40,60,0.08)] backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-2xl items-center gap-2.5">
          <div className="min-w-[52px]"><p className="font-extrabold text-[#172B3D]">₹{formatPrice(isContactLens ? contactLensTotal : price)}</p>{!isContactLens && hasDiscount && <p className="text-[10px] text-slate-400 line-through">₹{formatPrice(originalPrice)}</p>}</div>
          <button onClick={handleAddToCart} disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock} className="flex-1 rounded-full border border-brand-teal py-3 text-sm font-bold text-brand-teal disabled:opacity-50">Add to Cart</button>
          <button onClick={handleWhatsAppOrder} disabled={isContactLens ? !hasValidContactLensSelection : isOutOfStock} className="flex-1 rounded-full bg-brand-teal py-3 text-sm font-bold text-white disabled:opacity-50">Order Now</button>
        </div>
      </div>

      {/* Prescription lens customisation modal */}
      {showLensModal && <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/55 p-0 backdrop-blur-sm sm:items-center sm:p-4" onClick={() => setShowLensModal(false)}>
        <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:rounded-[26px]" onClick={(e) => e.stopPropagation()}>
          <div className="mb-4 flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-brand-teal">Visiglasses lens studio</p><h2 className="mt-1 text-xl font-extrabold text-[#172B3D]">Customise your lenses</h2><p className="mt-1 text-xs text-slate-500">Tell us what you need. Our team will confirm suitability and final pricing on WhatsApp.</p></div><button onClick={() => setShowLensModal(false)} aria-label="Close" className="rounded-full bg-slate-100 px-3 py-1.5 text-xl">×</button></div>

          <label className="mb-2 block text-sm font-bold">Lens type</label>
          <select value={lensForm.lensType} onChange={(e) => updateLensForm("lensType", e.target.value)} className="mb-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"><option>Single Vision</option><option>Progressive</option><option>Reading</option><option>Zero Power / Computer</option></select>

          <label className="mb-2 block text-sm font-bold">Do you have a prescription?</label>
          <div className="mb-4 grid grid-cols-2 gap-2">{["I have my prescription", "I need an eye test"].map((option) => <button key={option} type="button" onClick={() => updateLensForm("prescriptionStatus", option)} className={`rounded-xl border p-3 text-xs font-semibold ${lensForm.prescriptionStatus === option ? "border-brand-teal bg-[#EAF8F8] text-brand-teal" : "border-slate-200"}`}>{option}</button>)}</div>

          {lensForm.prescriptionStatus === "I have my prescription" && <div className="mb-4 rounded-2xl border border-slate-200 p-3"><p className="mb-3 text-sm font-bold">Prescription power (Dioptres)</p><p className="mb-2 text-[11px] text-slate-500">Enter SPH for both eyes. CYL and AXIS are optional if they appear on your prescription.</p><div className="grid grid-cols-[48px_1fr_1fr_1fr] items-center gap-2 text-[10px] font-bold text-slate-500"><span>Eye</span><span>SPH *</span><span>CYL</span><span>AXIS</span><span className="text-sm font-bold text-slate-800">OD</span><input value={lensForm.odSph} onChange={(e) => updateLensForm("odSph", e.target.value)} placeholder="-1.00" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /><input value={lensForm.odCyl} onChange={(e) => updateLensForm("odCyl", e.target.value)} placeholder="-0.50" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /><input value={lensForm.odAxis} onChange={(e) => updateLensForm("odAxis", e.target.value)} placeholder="180" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /><span className="text-sm font-bold text-slate-800">OS</span><input value={lensForm.osSph} onChange={(e) => updateLensForm("osSph", e.target.value)} placeholder="-1.25" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /><input value={lensForm.osCyl} onChange={(e) => updateLensForm("osCyl", e.target.value)} placeholder="-0.50" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /><input value={lensForm.osAxis} onChange={(e) => updateLensForm("osAxis", e.target.value)} placeholder="180" className="min-w-0 rounded-lg border border-slate-200 p-2 text-sm" /></div><div className="mt-3 grid grid-cols-2 gap-2"><label className="text-[11px] font-semibold text-slate-600">PD (optional)<input value={lensForm.pd} onChange={(e) => updateLensForm("pd", e.target.value)} placeholder="e.g. 63 mm" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm font-normal" /></label>{lensForm.lensType === "Progressive" && <label className="text-[11px] font-semibold text-slate-600">ADD power<input value={lensForm.addPower} onChange={(e) => updateLensForm("addPower", e.target.value)} placeholder="e.g. +1.50" className="mt-1 w-full rounded-lg border border-slate-200 p-2 text-sm font-normal" /></label>}</div><p className="mt-2 text-[10px] text-slate-500">If you are unsure about these values, choose “I need an eye test” or share a prescription photo in WhatsApp after opening the chat.</p></div>}

          <p className="mb-2 text-sm font-bold">Lens treatments</p><div className="mb-4 grid grid-cols-2 gap-2">{["Anti-glare", "Blue-light filter", "UV protection", "Scratch-resistant", "Photochromic"].map((coating) => <label key={coating} className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5 text-xs"><input type="checkbox" checked={lensForm.coatings.includes(coating)} onChange={() => toggleLensCoating(coating)} className="accent-[#087E89]" />{coating}</label>)}</div>

          <label className="mb-2 block text-sm font-bold">Additional notes (optional)</label><textarea value={lensForm.notes} onChange={(e) => updateLensForm("notes", e.target.value)} rows={2} placeholder="Any specific requirements or questions?" className="mb-4 w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-teal" />

          <div className="rounded-xl bg-[#F0F8F9] p-3 text-xs leading-relaxed text-slate-600">Your lens request will be sent to Visiglasses on WhatsApp. We will verify your prescription, confirm lens availability and share the final price before proceeding.</div>
          <button type="button" onClick={handleLensWhatsAppOrder} className="mt-4 w-full rounded-full bg-brand-teal py-3.5 text-sm font-bold text-white shadow-md">Continue to WhatsApp </button>
        </div>
      </div>}
    </section>
  );
}
