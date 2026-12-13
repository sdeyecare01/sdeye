import Container from "../components/common/Container";

const PHONE = "+91 9557201975";
const WHATSAPP = "919557201975";
const EMAIL = "deepfashionshowroom@gmail.com";

export default function Contact() {
  return (
    <main className="min-h-screen bg-[#FFFDF8] py-14 md:py-20">
      <Container>
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-12">
            <p className="text-orange-600 uppercase tracking-[3px] text-xs font-semibold">
              We're here to help
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-3">
              Contact <span className="text-orange-500">Visiglasses</span>
            </h1>

            <p className="text-gray-500 mt-4 max-w-xl mx-auto">
              Have a question about our eyewear collection?
              Get in touch with us.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            <div className="bg-white rounded-3xl border border-[#F0E5D5] p-7 md:p-9 space-y-7">

              <div>
                <div className="text-3xl mb-3">📞</div>
                <h2 className="font-semibold text-gray-900">
                  Phone
                </h2>
                <a
                  href={`tel:${PHONE.replace(/\s/g, "")}`}
                  className="text-gray-600 hover:text-orange-600 mt-1 inline-block"
                >
                  {PHONE}
                </a>
              </div>

              <div>
                <div className="text-3xl mb-3">✉️</div>
                <h2 className="font-semibold text-gray-900">
                  Email
                </h2>
                <a
                  href={`mailto:${EMAIL}`}
                  className="text-gray-600 hover:text-orange-600 mt-1 inline-block break-all"
                >
                  {EMAIL}
                </a>
              </div>

              <div>
                <div className="text-3xl mb-3">📍</div>
                <h2 className="font-semibold text-gray-900">
                  Store Location
                </h2>
                <p className="text-gray-600 leading-7 mt-1">
                  Opposite Gurdwara, near Chawla Ultrasound,
                  <br />
                  Sarsawa, Saharanpur,
                  <br />
                  Uttar Pradesh – 247232
                </p>
              </div>

              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-full transition"
              >
                Chat with Us on WhatsApp
              </a>
            </div>

            <div className="bg-[#F6EBDD] rounded-3xl p-7 md:p-9 flex flex-col justify-center">
              <div className="text-5xl mb-5">👓</div>

              <h2 className="text-2xl font-bold text-gray-900">
                Need Help Choosing Eyewear?
              </h2>

              <p className="text-gray-600 leading-7 mt-4">
                Contact our team for product availability,
                frame details, colour options and order enquiries.
              </p>

              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
                  "Hello Visiglasses, I would like to enquire about your eyewear collection."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block self-start mt-7 bg-gray-900 hover:bg-gray-800 text-white px-7 py-3 rounded-full font-semibold transition"
              >
                Send an Enquiry →
              </a>
            </div>
          </div>

          <div className="mt-10 bg-white rounded-3xl overflow-hidden border border-[#F0E5D5]">
            <div className="p-5">
              <h2 className="text-xl font-bold text-gray-900">
                Find Our Store
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Sarsawa, Saharanpur, Uttar Pradesh
              </p>
            </div>

            <iframe
              title="Visiglasses Store Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3454.64832894248!2d77.4012545!3d30.01825269999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390eef000b7f731f%3A0xfdcbc50422e0e439!2sDeep%20fashion%20sarsawa!5e0!3m2!1sen!2sin!4v1771327490589!5m2!1sen!2sin"
              width="100%"
              height="350"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full"
            />
          </div>

        </div>
      </Container>
    </main>
  );
}
