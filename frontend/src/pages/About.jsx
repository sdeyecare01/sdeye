
import Container from "../components/common/Container";
import { Link, useNavigate } from "react-router-dom";
const categories = [
  {
    name: "Eyeglasses",
    image: "/eyeglasses.png",
    color: "from-[#13B9D5] to-[#0876B9]",
    path: "/products?category=Eyeglasses",
  },
  {
    name: "Sunglasses",
    image: "/sunglasses.png",
    color: "from-[#078D9B] to-[#13B9D5]",
    path: "/products?category=Sunglasses",
  },
  {
    name: "Contact Lens",
    image: "/contact-lens.png",
    color: "from-[#3979C9] to-[#075BA9]",
    path: "/contact-lenses",
  },
  {
    name: "Kids",
    image: "/kids.png",
    color: "from-[#18B98D] to-[#008765]",
    path: "/products?category=Kids",
  },
];
export default function About() {
  const navigate = useNavigate();
  return (
    <main className="min-h-screen bg-page py-14 md:py-20">
      <Container>
        <div className="max-w-4xl mx-auto">

          {/* PAGE HEADING */}
          <div className="text-center mb-14">

            <p className="text-brand-teal uppercase
              tracking-[4px] text-xs font-bold">
              Get to know us
            </p>

            <h1 className="text-4xl md:text-5xl
              font-extrabold text-brand-navy mt-4">
              About{" "}
              <span className="text-brand-teal">
                Visiglasses
              </span>
            </h1>

            <p className="text-text-secondary mt-5
              max-w-2xl mx-auto leading-relaxed">
              Eyewear is more than an accessory. It is a part of
              your everyday comfort, personality and style.
            </p>

          </div>

          {/* INTRODUCTION */}
          <div className="bg-gradient-to-br from-surface-soft
            to-surface-muted rounded-3xl p-8 md:p-12
            text-center mb-12 border border-border">

            <div className="text-6xl mb-5">👓</div>

            <h2 className="text-2xl md:text-3xl
              font-extrabold text-brand-navy">
              See Your Style. Find Your Vision.
            </h2>

            <p className="text-text-body leading-relaxed
              mt-5 max-w-2xl mx-auto">
              Visiglasses brings together a curated collection of
              eyewear for different styles, preferences and
              everyday needs. From classic eyeglasses to
              statement sunglasses, our collection is designed
              to help you explore the frames that suit you.
            </p>

          </div>

          {/* VISION AND APPROACH */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">

            <section className="bg-surface rounded-2xl
              border border-border p-7 shadow-card">

              <h2 className="text-xl font-extrabold
                text-brand-navy mb-4">
                Our Vision
              </h2>

              <p className="text-text-body leading-relaxed">
                We want to make discovering eyewear simple and
                enjoyable. Our aim is to bring different frame
                styles and eyewear choices together in one
                convenient place.
              </p>

            </section>

            <section className="bg-surface rounded-2xl
              border border-border p-7 shadow-card">

              <h2 className="text-xl font-extrabold
                text-brand-navy mb-4">
                Our Approach
              </h2>

              <p className="text-text-body leading-relaxed">
                We focus on presenting our products clearly,
                helping customers explore available options and
                making product enquiries straightforward.
              </p>

            </section>

          </div>

          {/* COLLECTIONS */}
          <section className="mb-12">

            <h2 className="text-2xl font-extrabold
              text-brand-navy text-center mb-7">
              Explore Our Collections
            </h2>

<div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-5">

            {categories.map((category) => (
              <button
                key={category.name}
                onClick={() => navigate(category.path)}
                className={`group flex aspect-[1.14/1] w-full
                  flex-col items-center justify-center
                  gap-1.5 overflow-hidden rounded-[13px]
                  bg-gradient-to-br ${category.color}
                  px-1 py-2 text-white
                  shadow-[0_4px_12px_rgba(25,75,120,0.18)]
                  transition-all duration-300
                  hover:-translate-y-1 hover:shadow-lg
                  active:scale-95
                  sm:rounded-[15px]
                  md:gap-2.5 md:rounded-[20px]`}
              >

               
                <img
                  src={category.image}
                  alt=""
                  aria-hidden="true"
                  className="h-24 w-24 object-contain
                    brightness-0 invert
                    transition-transform duration-300
                    group-hover:scale-110
                    sm:h-36 sm:w-36
                    md:h-36 md:w-36"
                />

        
                <span className="whitespace-nowrap text-center
                  text-[12px] font-bold leading-tight
                  tracking-tight text-white
                  sm:text-[10px]
                  md:text-sm">
                  {category.name}
                </span>

              </button>
            ))}

          </div>

           

          </section>

          {/* CALL TO ACTION */}
          <section className="bg-surface border border-border
            rounded-2xl p-8 md:p-10 text-center shadow-card">

            <h2 className="text-2xl font-extrabold
              text-brand-navy">
              Find Your Next Favourite Frame
            </h2>

            <p className="text-text-secondary mt-3 leading-relaxed">
              Explore the Visiglasses collection and discover
              eyewear that fits your everyday style.
            </p>

            <Link
              to="/products"
              className="inline-flex items-center justify-center
                mt-6 bg-brand-teal hover:bg-brand-blue
                text-white font-bold px-8 py-3 rounded-full
                transition-all duration-300 hover:shadow-soft
                hover:-translate-y-0.5"
            >
              Explore Collection →
            </Link>

          </section>

        </div>
      </Container>
    </main>
  );
}
