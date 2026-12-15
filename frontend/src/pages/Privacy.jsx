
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

export default function Privacy() {
  return (
    <main className="min-h-screen bg-page py-12 md:py-16">
      <Container>
        <article className="max-w-4xl mx-auto bg-white rounded-2xl border border-border p-6 md:p-10">

          <p className="text-xs uppercase tracking-[3px] text-brand-teal font-semibold">
            Visiglasses
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mt-3 mb-4">
            Privacy Policy
          </h1>

          <p className="text-text-secondary mb-8">
            This Privacy Policy explains how Visiglasses handles information
            when you visit and use our website.
          </p>

          <Section title="1. Information You Provide">
            <p>
              When you contact Visiglasses or place an order through WhatsApp,
              you may voluntarily share information such as your name,
              phone number, delivery address and product preferences.
            </p>
            <p>
              This information is used to respond to enquiries,
              communicate about orders and coordinate delivery.
            </p>
          </Section>

          <Section title="2. Shopping Cart">
            <p>
              Our website uses your browser's local storage to remember
              products added to your shopping cart. This allows your cart
              to remain available when you navigate between pages.
            </p>
            <p>
              Cart information is stored in your browser and is not
              submitted as an online payment transaction by the cart itself.
              Clearing browser storage may remove saved cart items.
            </p>
          </Section>

          <Section title="3. Product Information and Database">
            <p>
              Product catalogue information and product images may be
              retrieved from our database and image storage services.
              These services help display product details on the website.
            </p>
            <p>
              Product browsing does not require customers to provide
              payment card or banking information.
            </p>
          </Section>

          <Section title="4. Orders and Payments">
            <p>
              Product orders and enquiries are initiated through WhatsApp.
              When you choose to continue to WhatsApp, information included
              in your order message is shared with that platform.
            </p>
            <p>
              Visiglasses does not collect card, UPI or banking credentials
              through the website's WhatsApp ordering redirect. Any payment
              arrangements are communicated separately during order
              confirmation.
            </p>
          </Section>

          <Section title="5. Third-Party Services">
            <p>
              Our website may use or link to third-party services, including
              Supabase for product data and storage, and WhatsApp for
              customer communication.
            </p>
            <p>
              These services may process information according to their
              own privacy policies and terms.
            </p>
          </Section>

          <Section title="6. Cookies and Browser Storage">
            <p>
              The website uses browser local storage for shopping cart
              functionality. Your browser may also manage cookies or other
              website data depending on the services and settings in use.
            </p>
            <p>
              You can manage or clear website data through your browser
              settings. Doing so may affect some website features.
            </p>
          </Section>

          <Section title="7. Data Security">
            <p>
              We take reasonable technical measures to protect the website
              and the information handled through its services. However,
              no internet transmission or electronic storage method can
              be guaranteed to be completely secure.
            </p>
          </Section>

          <Section title="8. Children's Privacy">
            <p>
              The website is intended for general audiences. Purchases or
              enquiries made on behalf of children should be handled by a
              parent or legal guardian.
            </p>
          </Section>

          <Section title="9. Your Choices">
            <p>
              You may choose not to share personal information through
              WhatsApp. You can also clear locally stored cart data using
              your browser settings.
            </p>
            <p>
              For questions about information shared with Visiglasses,
              please contact us through our official contact channels.
            </p>
          </Section>

          <Section title="10. Policy Updates">
            <p>
              We may revise this Privacy Policy when our website,
              services or data practices change. Updated information
              will be published on this page.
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
