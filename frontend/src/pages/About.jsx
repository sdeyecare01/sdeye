import Container from "../components/common/Container";

export default function About() {
  return (
    <main className="min-h-screen bg-[#FFFDF8] py-14 md:py-20">
      <Container>
        <div className="max-w-4xl mx-auto">

          <div className="text-center mb-14">
            <p className="text-orange-600 uppercase tracking-[4px] text-xs font-semibold">
              Get to know us
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4">
              About <span className="text-orange-500">Visiglasses</span>
            </h1>

            <p className="text-gray-500 mt-5 max-w-2xl mx-auto leading-relaxed">
              Eyewear is more than an accessory. It is a part of
              your everyday comfort, personality and style.
            </p>
          </div>

          <div className="bg-[#F6EBDD] rounded-3xl p-8 md:p-12 text-center mb-12">
            <div className="text-6xl mb-5">👓</div>

            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              See Your Style. Find Your Vision.
            </h2>

            <p className="text-gray-700 leading-relaxed mt-5 max-w-2xl mx-auto">
              Visiglasses brings together a curated collection of
              eyewear for different styles, preferences and
              everyday needs. From classic eyeglasses to
              statement sunglasses, our collection is designed
              to help you explore the frames that suit you.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <section className="bg-white rounded-2xl border border-[#F0E5D5] p-7">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Our Vision
              </h2>

              <p className="text-gray-600 leading-relaxed">
                We want to make discovering eyewear simple and
                enjoyable. Our aim is to bring different frame
                styles and eyewear choices together in one
                convenient place.
              </p>
            </section>

            <section className="bg-white rounded-2xl border border-[#F0E5D5] p-7">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Our Approach
              </h2>

              <p className="text-gray-600 leading-relaxed">
                We focus on presenting our products clearly,
                helping customers explore available options and
                making product enquiries straightforward.
              </p>
            </section>
          </div>

          <section className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 text-center mb-7">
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
                  className="bg-[#F8F1E8] rounded-2xl p-5 text-center"
                >
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="font-semibold text-gray-800">
                    {item.title}
                  </h3>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-white border border-[#F0E5D5] rounded-2xl p-8 md:p-10 text-center">
            <h2 className="text-2xl font-bold text-gray-900">
              Find Your Next Favourite Frame
            </h2>

            <p className="text-gray-500 mt-3 leading-relaxed">
              Explore the Visiglasses collection and discover
              eyewear that fits your everyday style.
            </p>

            <a
              href="/products"
              className="inline-block mt-6 bg-orange-500 hover:bg-orange-600 text-white font-semibold px-8 py-3 rounded-full transition"
            >
              Explore Collection
            </a>
          </section>

        </div>
      </Container>
    </main>
  );
}
