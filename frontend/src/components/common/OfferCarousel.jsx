import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getActiveOfferBanners } from "../../services/offerService";

export default function OfferCarousel() {
  const navigate = useNavigate();
  const [offers, setOffers] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const loadOffers = async () => {
      try {
        const data = await getActiveOfferBanners();
        if (!cancelled) {
          setOffers(data);
          setActiveIndex(0);
        }
      } catch (error) {
        console.error("Offer banners loading error:", error);
        if (!cancelled) setOffers([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadOffers();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (offers.length < 2) return undefined;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % offers.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [offers.length]);

  if (loading || offers.length === 0) return null;

  const goTo = (index) => {
    setActiveIndex((index + offers.length) % offers.length);
  };

  return (
    <section
      aria-label="Special offers"
      className="px-3 py-3 md:py-5"
    >
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-2xl bg-white shadow-sm md:rounded-[24px]">
        <div className="relative aspect-[3/1] min-h-[112px] w-full sm:min-h-0">
          <button
            type="button"
            onClick={() => navigate(`/products?offer_id=${offers[activeIndex]?.id}`)}
            aria-label="Shop products on offer"
            className="absolute inset-0 z-10 h-full w-full cursor-pointer"
          >
            {offers.map((offer, index) => (
              <img
                key={offer.id}
                src={offer.image_url}
                alt={`Visiglasses special offer ${index + 1} — shop offer products`}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
                  index === activeIndex ? "z-10 opacity-100" : "z-0 opacity-0"
                }`}
                loading={index === 0 ? "eager" : "lazy"}
                draggable="false"
              />
            ))}
          </button>
        </div>

        {offers.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous offer"
              className="absolute left-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#102C52] shadow-md backdrop-blur transition hover:bg-white sm:left-4 sm:h-10 sm:w-10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next offer"
              className="absolute right-2 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-[#102C52] shadow-md backdrop-blur transition hover:bg-white sm:right-4 sm:h-10 sm:w-10"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            <div className="absolute bottom-2 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-3">
              {offers.map((offer, index) => (
                <button
                  key={offer.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Show offer ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={`h-1.5 rounded-full transition-all sm:h-2 ${
                    index === activeIndex
                      ? "w-5 bg-white shadow sm:w-7"
                      : "w-1.5 bg-white/65 hover:bg-white sm:w-2"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
