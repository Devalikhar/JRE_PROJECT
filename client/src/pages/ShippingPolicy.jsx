
import "./Policy.css";

export default function ShippingPolicy() {
  return (
    <div className="policy-page">
      <div className="policy-banner">
        <h1>Shipping Policy</h1>
        <p>Information about delivery and order fulfilment.</p>
      </div>

      <div className="policy-content">
        <p>
          At Jaanta Raja Enterprises (JRE), we aim to provide
          a smooth and convenient delivery experience.
          Please read our shipping information below.
        </p>

        <section>
          <h2>1. Order Confirmation</h2>
          <p>
            Product enquiries and order requests are subject
            to confirmation. Our team will communicate the
            availability, price and delivery details before
            confirming an order.
          </p>
        </section>

        <section>
          <h2>2. Delivery Locations</h2>
          <p>
            Delivery availability depends on the product
            and delivery location. Please contact our team
            to confirm whether delivery is available in
            your area.
          </p>
        </section>

        <section>
          <h2>3. Delivery Time</h2>
          <p>
            Estimated delivery timelines will be shared
            during order confirmation. Actual delivery
            may vary depending on location, product
            availability and logistics.
          </p>
        </section>

        <section>
          <h2>4. Shipping Charges</h2>
          <p>
            Applicable shipping or delivery charges, if any,
            will be communicated before the order is confirmed.
          </p>
        </section>

        <section>
          <h2>5. Tracking and Updates</h2>
          <p>
            Where tracking is available, relevant shipment
            updates will be shared with the customer.
          </p>
        </section>

        <section>
          <h2>6. Damaged or Incorrect Products</h2>
          <p>
            If you receive a damaged or incorrect product,
            please contact our team promptly with your
            order details and supporting photographs.
          </p>
        </section>

        <section>
          <h2>7. Delivery Delays</h2>
          <p>
            Delivery may be delayed due to weather conditions,
            transportation issues or other circumstances
            beyond our control.
          </p>
        </section>

        <section>
          <h2>8. Contact Us</h2>
          <p>
            For shipping-related questions, please reach
            out through our Contact Us page.
          </p>
        </section>
      </div>
    </div>
  );
}
