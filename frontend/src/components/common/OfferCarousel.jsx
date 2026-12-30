
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getActiveOfferBanners } from "../../services/offerService";

export default function OfferCarousel() {
  const navigate = useNavigate();

  const [offers, setOffers] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const mouseStartX = useRef(0);
  const isDragging = useRef(false);
  const suppressClick = useRef(false);

  // Load active offers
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

  // Automatic sliding
  useEffect(() => {
    if (offers.length < 2) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % offers.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [offers.length]);

  if (loading || offers.length === 0) return null;

  // Navigate slides
  const goTo = (index) => {
    setActiveIndex((index + offers.length) % offers.length);
  };

  // Touch swipe start
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  // Touch swipe end
  const handleTouchEnd = (e) => {
    const diffX = touchStartX.current - e.changedTouches[0].clientX;
    const diffY = touchStartY.current - e.changedTouches[0].clientY;

    // Ignore vertical scrolling
    if (Math.abs(diffY) > Math.abs(diffX)) return;

    if (Math.abs(diffX) > 45) {
      suppressClick.current = true;

      if (diffX > 0) {
        goTo(activeIndex + 1);
      } else {
        goTo(activeIndex - 1);
      }

      window.setTimeout(() => {
        suppressClick.current = false;
      }, 350);
    }
  };

  // Desktop mouse drag
  const handleMouseDown = (e) => {
    mouseStartX.current = e.clientX;
    isDragging.current = true;
  };

  const handleMouseUp = (e) => {
    if (!isDragging.current) return;

    const diff = mouseStartX.current - e.clientX;
    isDragging.current = false;

    if (Math.abs(diff) > 45) {
      suppressClick.current = true;

      if (diff > 0) {
        goTo(activeIndex + 1);
      } else {
        goTo(activeIndex - 1);
      }

      window.setTimeout(() => {
        suppressClick.current = false;
      }, 350);
    }
  };

  const handleMouseLeave = () => {
    isDragging.current = false;
  };

  // Open offer products
  const handleOfferClick = () => {
    if (suppressClick.current) return;

    navigate(`/products?offer_id=${offers[activeIndex]?.id}`);
  };

  return (
    <section
      aria-label="Special offers"
      className="px-3 py-3 md:py-5"
    >
      <div
        className="relative mx-auto max-w-7xl overflow-hidden
          rounded-2xl bg-white shadow-sm
          md:rounded-[24px]"
      >
        <div
          className="relative aspect-[3/1] min-h-[112px] w-full
            overflow-hidden cursor-grab active:cursor-grabbing
            select-none sm:min-h-0"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onClick={handleOfferClick}
        >
          {offers.map((offer, index) => (
            <img
              key={offer.id}
              src={offer.image_url}
              alt={`Visiglasses special offer ${index + 1}`}
              draggable="false"
              className={`
                pointer-events-none absolute inset-0
                h-full w-full object-cover
                transition-all duration-700 ease-in-out
                ${
                  index === activeIndex
                    ? "z-10 opacity-100 scale-100"
                    : "z-0 opacity-0 scale-[1.02]"
                }
              `}
              loading={index === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>

        {/* Slide Indicators */}
        {offers.length > 1 && (
          <div
            className="absolute bottom-2 left-1/2 z-20
              flex -translate-x-1/2 items-center gap-1.5
              rounded-full bg-black/15 px-2.5 py-1.5
              backdrop-blur-sm sm:bottom-3"
          >
            {offers.map((offer, index) => (
              <span
                key={offer.id}
                className={`
                  h-1.5 rounded-full transition-all duration-300
                  ${
                    index === activeIndex
                      ? "w-5 bg-white shadow sm:w-7"
                      : "w-1.5 bg-white/60"
                  }
                `}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
