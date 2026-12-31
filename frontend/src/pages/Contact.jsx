
import Container from "../components/common/Container";

const PHONE = "+91 8077799516";
const WHATSAPP = "918077799516";
const EMAIL = "visiglasses.india@gmail.com";

export default function Contact() {
  return (
    <main className="min-h-screen bg-page py-14 md:py-20">
      <Container>
        <div className="max-w-5xl mx-auto">

          <div className="text-center mb-12">
            <p className="text-brand-teal uppercase tracking-[3px] text-xs font-semibold">
              We're here to help
            </p>

            <h1 className="text-4xl md:text-5xl font-bold text-brand-navy mt-3">
              Contact <span className="text-brand-teal">Visiglasses</span>
            </h1>

            <p className="text-text-secondary mt-4 max-w-xl mx-auto">
              Have a question about our eyewear collection?
              Get in touch with us.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">

            <div className="bg-white rounded-3xl border border-border p-7 md:p-9 space-y-7 shadow-card">

              <div>
                <div className="text-3xl mb-3">📞</div>
                <h2 className="font-semibold text-brand-navy">
                  Phone
                </h2>
                <a
                  href={`tel:${PHONE.replace(/\s/g, "")}`}
                  className="text-text-body hover:text-brand-teal mt-1 inline-block transition"
                >
                  {PHONE}
                </a>
              </div>

              <div>
                <div className="text-3xl mb-3">✉️</div>
                <h2 className="font-semibold text-brand-navy">
                  Email
                </h2>
                <a
                  href={`mailto:${EMAIL}`}
                  className="text-text-body hover:text-brand-teal mt-1 inline-block break-all transition"
                >
                  {EMAIL}
                </a>
              </div>

              <div>
                <div className="text-3xl mb-3">📍</div>
                <h2 className="font-semibold text-brand-navy">
                  Store Location
                </h2>
                <p className="text-text-body leading-7 mt-1">
                  Punjabi Gurudwara Samiti(Regd.),
                  <br />
                  Gaushala Road, Saharanpur
                  <br />
                  Uttar Pradesh – 247001
                </p>
              </div>

              <a
                href={`https://wa.me/${WHATSAPP}`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center bg-brand-teal hover:bg-brand-blue text-white font-semibold px-6 py-3 rounded-full transition"
              >
                Chat with Us on WhatsApp
              </a>
            </div>

            <div className="bg-gradient-to-br from-surface-soft to-surface-muted rounded-3xl p-7 md:p-9 flex flex-col justify-center border border-border">
              <div className="text-5xl mb-5">👓</div>

              <h2 className="text-2xl font-bold text-brand-navy">
                Need Help Choosing Eyewear?
              </h2>

              <p className="text-text-body leading-7 mt-4">
                Contact our team for product availability,
                frame details, colour options and order enquiries.
              </p>

              <a
                href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
                  "Hello Visiglasses, I would like to enquire about your eyewear collection."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block self-start mt-7 bg-brand-navy hover:bg-brand-blue text-white px-7 py-3 rounded-full font-semibold transition"
              >
                Send an Enquiry 
              </a>
            </div>
          </div>

          <div className="mt-10 bg-white rounded-3xl overflow-hidden border border-border shadow-card">
            <div className="p-5">
              <h2 className="text-xl font-bold text-brand-navy">
                Find Our Store
              </h2>
              <p className="text-sm text-text-secondary mt-1">
                Punjabi Gurudwara Samiti(Regd.), Gaushala Road, Saharanpur
              </p>
            </div>

            <iframe
              title="Visiglasses Store Location"
              
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d19651.852507083753!2d77.55258790105802!3d29.980116911616634!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390eeb70a638401f%3A0x227752cba63270fa!2sVisiglasses!5e0!3m2!1sen!2sin!4v1798750258534!5m2!1sen!2sin"
              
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
