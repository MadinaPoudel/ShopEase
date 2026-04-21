const faq = [
  {
    question: "How are vendors approved?",
    answer:
      "Every vendor registration is reviewed by the admin team. Only once the vendor profile, documents, and samples pass review will their status change to approved.",
  },
  {
    question: "What makes a product verified?",
    answer:
      "Products must include certification links or authenticity badges. Each item is tagged with metadata (metal, purity, maker), and images go through Cloudinary for trusted delivery.",
  },
  {
    question: "How do I track my order?",
    answer:
      "Orders have a full status history inside your account. Once shipped, vendors push status updates via the dashboard, and you receive Socket.IO push events as well.",
  },
  {
    question: "Can I message the vendor directly?",
    answer:
      "Yes—every product detail page features chat access. Messages sit inside your account and the vendor center, keeping conversation threads synchronized in real-time.",
  },
];

export default function AboutPage() {
  return (
    <main className="space-y-16 px-4 py-16">
      <section className="max-w-5xl mx-auto space-y-6 rounded-3xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-charcoal">About ShopEase</h1>
        <p className="text-lg text-gray-600">
          ShopEase connects vetted vendors with jewelry lovers. Every vendor is approved by admin before they can publish.
        </p>
        <p className="text-sm text-gray-500">
          Role-based dashboards maintain trust, messaging keeps buyers in sync, and every order is tracked end-to-end.
        </p>
      </section>

      <section className="max-w-5xl mx-auto space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.4em] text-gold">FAQ</p>
          <h2 className="text-3xl font-semibold text-charcoal">Common questions</h2>
        </div>
        <div className="space-y-4">
          {faq.map((item) => (
            <details
              key={item.question}
              className="group rounded-3xl border border-gray-200 bg-white/90 p-5 shadow-sm transition hover:border-gold"
            >
              <summary className="flex cursor-pointer items-center justify-between text-sm font-semibold uppercase tracking-[0.3em] text-charcoal">
                {item.question}
                <span className="text-gray-400 group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-4 text-sm text-gray-500">{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
