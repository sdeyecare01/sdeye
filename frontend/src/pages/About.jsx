
import Container from "../components/common/Container";
import { Link } from "react-router-dom";

export default function About() {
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

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              {[
                { icon: "👓", title: "Eyeglasses" },
                { icon: "🕶️", title: "Sunglasses" },
                { icon: "👁️", title: "Power Glasses" },
                { icon: "🧒", title: "Kids Eyewear" },
              ].map((item) => (
                <div
                  key={item.title}
                  className="bg-surface-soft border
                    border-border rounded-2xl p-5
                    text-center transition-all duration-300
                    hover:-translate-y-1 hover:shadow-card"
                >

                  <div className="text-4xl mb-3">
                    {item.icon}
                  </div>

                  <h3 className="font-bold text-brand-navy">
                    {item.title}
                  </h3>

                </div>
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
