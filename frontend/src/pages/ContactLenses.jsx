
import { useNavigate } from "react-router-dom";
import Container from "../components/common/Container";

const lensTypes = [
  {
    title: "Power Lenses",
    eyebrow: "Clear vision with your prescription",
    description: "Explore prescription contact lenses with power options to suit your vision needs.",
    icon: "👁️",
    image: "/power-lenses-bg.png",
    tag: "Prescription",
    collection: "power",
  },
  {
    title: "Colour Lenses",
    eyebrow: "A new look, your way",
    description: "Discover colour contact lenses, with options for plano and powered lenses.",
    icon: "🩵",
    image: "/colour-lenses-bg.png",
    tag: "Plano & Powered",
    collection: "colour",
  },
];

export default function ContactLenses() {
  const navigate = useNavigate();

  const openCollection = (collection) => {
    navigate(
      `/products?product_type=contact_lens&contact_lens_type=${encodeURIComponent(collection)}`
    );
  };

  return (
    <main className="min-h-screen bg-[#F2F9FF] pb-24">
      {/* Hero Section */}
      <section className="px-3 pt-5 md:pt-9">
        <Container>
          <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-[#EAF8FF] via-[#D5F2FC] to-[#A9E7F4] px-5 py-8 shadow-sm md:rounded-[30px] md:px-12 md:py-14">
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/35 blur-2xl md:h-80 md:w-80" />

            <div className="relative z-10 max-w-2xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#087E89] md:text-sm">
                Comfort meets clarity
              </p>

              <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#102C52] md:text-5xl">
                Contact Lenses
                <span className="mt-1 block text-[#078D9B]">
                  See life differently.
                </span>
              </h1>

              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#334B66] md:mt-5 md:text-base">
                Find the right lens for your vision and your style. Choose
                prescription power lenses or explore colour lenses.
              </p>
            </div>

            
          </div>
        </Container>
      </section>

      {/* Lens Collections */}
      <section className="px-3 py-7 md:py-12">
        <Container>
          <div className="mb-5 text-center md:mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#078D9B] md:text-xs">
              Choose your collection
            </p>

            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#102C52] md:text-3xl">
              Find Your Contact Lenses
            </h2>

            <p className="mx-auto mt-2 max-w-xl text-sm text-[#52677D]">
              Browse the collection that best matches what you are looking for.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 md:gap-6">
            {lensTypes.map((item) => (
              <button
                key={item.collection}
                type="button"
                onClick={() => openCollection(item.collection)}
                className="group relative flex min-h-[230px] w-full items-center justify-between overflow-hidden rounded-[22px] border border-[#D8EAF2] bg-cover bg-center bg-no-repeat p-5 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg md:min-h-[300px] md:rounded-[28px] md:p-8"
                style={{
                  backgroundImage: `url('${item.image}')`,
                }}
              >
                <span className="relative z-10 max-w-[72%]">
                  <span className="inline-flex rounded-full border border-white/80 bg-white/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#087E89] backdrop-blur-sm md:text-xs">
                    {item.tag}
                  </span>

                  <span className="mt-4 block text-2xl font-extrabold tracking-tight text-[#102C52] md:text-3xl">
                    {item.title}
                  </span>

                  <span className="mt-2 block text-xs font-semibold text-[#087E89] md:text-sm">
                    {item.eyebrow}
                  </span>

                  <span className="mt-3 block max-w-sm text-xs leading-relaxed text-[#405A70] md:text-sm">
                    {item.description}
                  </span>

                  <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#087E89] px-4 py-2 text-xs font-bold text-white shadow-sm transition group-hover:bg-[#102C52] md:text-sm">
                    Explore Collection
                    <span aria-hidden="true">→</span>
                  </span>
                </span>

                
              </button>
            ))}
          </div>
        </Container>
      </section>

      {/* Contact Section */}
      <section className="px-3 pb-8">
        <Container>
          <div className="rounded-2xl border border-[#D8EAF2] bg-white px-5 py-5 text-center md:px-8 md:py-7">
            <h2 className="text-base font-extrabold text-[#102C52] md:text-xl">
              Not sure which lenses to choose?
            </h2>

            <p className="mt-2 text-sm text-[#52677D]">
              Contact our team for help choosing the right collection.
            </p>

            <button
              type="button"
              onClick={() => navigate("/contact")}
              className="mt-4 rounded-full bg-[#087E89] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#102C52]"
            >
              Contact Us
            </button>
          </div>
        </Container>
      </section>
    </main>
  );
}
