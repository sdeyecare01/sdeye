
import Container from "../components/common/Container";

const Section = ({ title, children }) => (
  <section className="mb-8">
    <h2 className="text-lg md:text-xl font-semibold text-brand-navy mb-3">
      {title}
    </h2>
    <div className="text-text-body leading-7 space-y-3">
      {children}
    </div>
  </section>
);

export default function Terms() {
  return (
    <main className="min-h-screen bg-page py-12 md:py-16">
      <Container>
        <article className="max-w-4xl mx-auto bg-white rounded-2xl border border-border p-6 md:p-10">

          <p className="text-xs uppercase tracking-[3px] text-brand-teal font-semibold">
            Visiglasses
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mt-3 mb-4">
            Terms & Conditions
          </h1>

          <p className="text-text-secondary mb-8">
            Please read these terms before browsing or placing an order
            through the Visiglasses website.
          </p>

          <Section title="1. Acceptance of Terms">
            <p>
              By accessing or using the Visiglasses website, you agree to
              follow these Terms & Conditions. If you do not agree,
              please discontinue use of the website.
            </p>
          </Section>

          <Section title="2. Website Information">
            <p>
              We aim to present product names, images, descriptions,
              prices and availability as accurately as possible.
              However, display variations, errors or updates may occur.
            </p>
            <p>
              Product specifications and availability should be confirmed
              with Visiglasses before an order is finalised.
            </p>
          </Section>

          <Section title="3. Product Prices">
            <p>
              Prices displayed on the website are in Indian Rupees (INR).
              Prices, offers and product availability may change without
              prior notice.
            </p>
            <p>
              The final order details and applicable charges will be
              confirmed during communication with Visiglasses.
            </p>
          </Section>

          <Section title="4. Orders">
            <p>
              Customers can initiate an order using the WhatsApp ordering
              option available on the website.
            </p>
            <p>
              Sending an order message does not by itself constitute
              final acceptance of an order. Orders are subject to
              confirmation of product availability, price and other
              applicable details by Visiglasses.
            </p>
          </Section>

          <Section title="5. Payments">
            <p>
              The website currently provides a WhatsApp-based ordering
              flow and does not itself process online card, UPI or
              banking payments.
            </p>
            <p>
              Payment method and payment instructions will be communicated
              separately during order confirmation.
            </p>
          </Section>

          <Section title="6. Product Usage and Eyewear">
            <p>
              Product descriptions are provided for general shopping
              information. Customers should confirm frame dimensions,
              lens specifications and other product details before
              purchasing.
            </p>
            <p>
              Product listings are not a substitute for a professional
              eye examination, prescription or medical advice.
            </p>
          </Section>

          <Section title="7. Intellectual Property">
            <p>
              Website text, branding, graphics, design elements and
              other content may be protected by applicable intellectual
              property laws.
            </p>
            <p>
              You may not reproduce, distribute or commercially use
              website content without appropriate permission.
            </p>
          </Section>

          <Section title="8. Website Use">
            <p>
              You agree not to misuse the website, attempt unauthorised
              access, interfere with its operation or use it for unlawful
              purposes.
            </p>
          </Section>

          <Section title="9. Third-Party Services">
            <p>
              The website may link to or use third-party services,
              including WhatsApp and hosting or database providers.
              Their services are subject to their own terms and policies.
            </p>
          </Section>

          <Section title="10. Limitation of Liability">
            <p>
              To the extent permitted by applicable law, Visiglasses is
              not responsible for losses arising from temporary website
              unavailability, third-party service interruptions or
              inaccuracies that could not reasonably be prevented.
            </p>
          </Section>

          <Section title="11. Changes to These Terms">
            <p>
              Visiglasses may update these Terms & Conditions when needed.
              Updated terms will be published on this page.
            </p>
          </Section>

          <Section title="12. Governing Law">
            <p>
              These terms are subject to applicable laws of India.
              Any disputes will be handled by the competent courts
              having jurisdiction under applicable law.
            </p>
          </Section>

          <div className="border-t border-border pt-5 mt-10 text-sm text-text-secondary">
            Last updated: November 2026
          </div>
        </article>
      </Container>
    </main>
  );
}
