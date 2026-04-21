const footerLinks = [
  { label: "Apparel", to: "/shop" },
  { label: "Collections", to: "/categories" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Footer() {
  return (
    <footer className="bg-charcoal px-4 py-12 text-white">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.3fr,1fr,1fr]">
        <div className="space-y-3">
          <div className="text-2xl font-semibold">ShopEase</div>
          <p className="text-sm text-gray-200">
            Luxury jewelry marketplace uniting reputable artisans, verified vendors, and collectors worldwide.
          </p>
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Luxury Concierge</p>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs uppercase tracking-[0.3em] text-gray-400">Quick links</h4>
          <div className="grid gap-1 text-sm text-gray-200">
            {footerLinks.map((link) => (
              <a key={link.label} href={link.to} className="transition hover:text-gold">
                {link.label}
              </a>
            ))}
          </div>
        </div>
        <div className="space-y-2">
          <h4 className="text-xs uppercase tracking-[0.3em] text-gray-400">Contact</h4>
          <p className="text-sm text-gray-200">hello@shopease.com</p>
          <p className="text-sm text-gray-200">+977 9800 000005</p>
          <p className="text-sm text-gray-200">Pokhara, Nepal</p>
        </div>
      </div>
      <div className="mt-8 border-t border-white/10 pt-6 text-center text-xs uppercase tracking-[0.3em] text-gray-400">
        © {new Date().getFullYear()} ShopEase • Luxury Jewelry Marketplace
      </div>
    </footer>
  );
}
