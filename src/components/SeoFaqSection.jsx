import React from 'react';
import { HelpCircle } from 'lucide-react';
import { STORE_DETAILS } from '../data/catalogData';

export default function SeoFaqSection() {
  const faqData = [
    {
      q: "Where is Manglam Garments / Manglam Traders store located?",
      a: `Manglam Garments (A Family Shop / Harshit Bhaiya Shop) is located Near State Bank of India (SBI), Bilsi, Budaun, Uttar Pradesh - 243633.`
    },
    {
      q: "Does Manglam Store offer online delivery in Bilsi and Budaun?",
      a: "Yes! You can order online via our website and Android mobile app. We deliver Men's, Ladies, and Kids clothing across Bilsi, Budaun, and all over India."
    },
    {
      q: "What categories of clothing are available at Manglam A Family Shop?",
      a: "We offer Men's Wear (Shirts, Jeans, Trousers, Lowers, Shorts, Hoodies, Sweaters, Tracksuits in Casual & Party wear), Ladies' Wear (Tops, Jeans, T-shirts, Kurtis, Kurti-sets, Co-ord sets), and Kids' Wear (Suits, Pant suits, Lowers, T-shirts)."
    },
    {
      q: "What payment methods are accepted for online shopping?",
      a: "We support instant 100% secure payments via Razorpay (GPay, PhonePe, Paytm UPI, Debit/Credit Cards) as well as Cash on Delivery (COD)."
    }
  ];

  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": STORE_DETAILS.name,
    "alternateName": STORE_DETAILS.subtitle,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Near State Bank of India (SBI)",
      "addressLocality": "Bilsi",
      "addressRegion": "Uttar Pradesh",
      "postalCode": "243633",
      "addressCountry": "IN"
    },
    "telephone": STORE_DETAILS.phone,
    "url": window.location.href,
    "sameAs": [STORE_DETAILS.instagram]
  };

  return (
    <section style={{ margin: '40px 0', borderTop: '1px solid var(--border-color)', paddingTop: '32px' }}>
      <script type="application/ld+json">
        {JSON.stringify(jsonLdSchema)}
      </script>

      <div className="section-header" style={{ marginBottom: '20px' }}>
        <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '20px', fontWeight: '800', color: 'var(--text-main)' }}>
          <HelpCircle color="var(--accent-rose)" size={22} /> Frequently Asked Questions (Store & Online Info)
        </h2>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
        {faqData.map((item, idx) => (
          <div
            key={idx}
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-md)',
              padding: '16px 20px'
            }}
          >
            <h4 style={{ fontSize: '14px', fontWeight: '800', color: 'var(--text-main)', marginBottom: '6px' }}>{item.q}</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
