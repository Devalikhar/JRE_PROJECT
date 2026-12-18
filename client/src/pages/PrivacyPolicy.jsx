import "./Policy.css";

export default function PrivacyPolicy() {
  return (
    <div className="policy-page">
      <div className="policy-banner">
        <h1>Privacy Policy</h1>
        <p>Your privacy matters to us.</p>
      </div>

      <div className="policy-content">
        <p>
          At Jaanta Raja Enterprises (JRE), we respect your privacy
          and are committed to protecting your personal information.
          This policy explains how we collect, use and protect
          information when you visit our website.
        </p>

        <section>
          <h2>1. Information We Collect</h2>
          <p>We may collect the following information:</p>
          <ul>
            <li>Name and contact details.</li>
            <li>Email address and phone number.</li>
            <li>Delivery address when provided.</li>
            <li>Product enquiries and communication details.</li>
          </ul>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To respond to product enquiries.</li>
            <li>To provide customer support.</li>
            <li>To improve our website and services.</li>
            <li>To communicate important service updates.</li>
          </ul>
        </section>

        <section>
          <h2>3. Data Protection</h2>
          <p>
            We take reasonable measures to protect the information
            shared with us against unauthorized access, misuse
            or disclosure.
          </p>
        </section>

        <section>
          <h2>4. Cookies</h2>
          <p>
            Our website may use cookies or similar technologies
            to improve website functionality and user experience.
          </p>
        </section>

        <section>
          <h2>5. Third-Party Services</h2>
          <p>
            Some website features may use third-party services.
            Their privacy practices are governed by their own
            privacy policies.
          </p>
        </section>

        <section>
          <h2>6. Contact Us</h2>
          <p>
            If you have questions about this Privacy Policy,
            please contact Jaanta Raja Enterprises through
            our Contact Us page.
          </p>
        </section>
      </div>
    </div>
  );
}
