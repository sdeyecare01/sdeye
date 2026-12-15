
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

export default function Refund() {
  return (
    <main className="min-h-screen bg-page py-12 md:py-16">
      <Container>
        <article className="max-w-4xl mx-auto bg-white rounded-2xl border border-border p-6 md:p-10">

          <p className="text-xs uppercase tracking-[3px] text-brand-teal font-semibold">
            Visiglasses
          </p>

          <h1 className="text-3xl md:text-4xl font-bold text-brand-navy mt-3 mb-4">
            Refund & Return Policy
          </h1>

          <p className="text-text-secondary mb-8">
            Please review this policy before confirming an eyewear order
            with Visiglasses.
          </p>

          <Section title="1. Order Confirmation">
            <p>
              Orders are initiated through WhatsApp. Before confirming
              an order, customers should verify the product, frame colour,
              size, lens details, price and delivery information.
            </p>
          </Section>

          <Section title="2. Return Requests">
            <p>
              If you receive a product that is damaged, defective or
              different from the confirmed order, contact Visiglasses
              through the official customer support channel.
            </p>
            <p>
              Please provide your order details and clear photographs
              or videos where relevant so that the issue can be reviewed.
            </p>
          </Section>

          <Section title="3. Eligibility Review">
            <p>
              Return or replacement requests will be reviewed based
              on the condition of the product, the issue reported and
              the details confirmed at the time of ordering.
            </p>
            <p>
              Products should be kept in their original condition,
              with their packaging and accessories, wherever possible,
              until the request has been reviewed.
            </p>
          </Section>

          <Section title="4. Refunds">
            <p>
              If a refund is approved, the refund method and expected
              processing time will be communicated to the customer.
            </p>
            <p>
              Any applicable refund will be handled according to the
              confirmed order terms and applicable consumer protection laws.
            </p>
          </Section>

          <Section title="5. Exchanges and Replacements">
            <p>
              Replacement or exchange requests may be considered
              depending on product availability and the reason for
              the request.
            </p>
            <p>
              Please contact Visiglasses before sending any product back.
              Do not dispatch a return without receiving instructions.
            </p>
          </Section>

          <Section title="6. Prescription and Customised Products">
            <p>
              For prescription lenses or customised eyewear, customers
              should carefully verify the prescription and product
              specifications before confirming the order.
            </p>
            <p>
              Any return or correction request for customised products
              will be reviewed according to the confirmed order details
              and applicable law.
            </p>
          </Section>

          <Section title="7. Shipping and Return Costs">
            <p>
              Responsibility for return shipping or replacement delivery
              costs will be communicated when the return request is
              reviewed, subject to applicable law.
            </p>
          </Section>

          <Section title="8. How to Request Support">
            <p>
              Contact Visiglasses through its official WhatsApp or customer
              support channel. Include your order details, a description
              of the issue and supporting photographs where applicable.
            </p>
          </Section>

          <Section title="9. Policy Updates">
            <p>
              Visiglasses may update this policy when its order and
              customer service procedures change. The latest version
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
