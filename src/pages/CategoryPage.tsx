import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import Sidebar from "../components/layout/Sidebar";
import ProductCard from "../components/ui/ProductCard";
import { CategoryHero } from "../components/sections";
import { api, Product } from "../services/api";
import { useCart } from "../context/CartContext";

const SPEC_STATS = [
  { label: "Thermal Cap", value: "900°C", pct: 90 },
  { label: "Mass Load", value: "0.05 KG", pct: 60 },
  { label: "Abrasion", value: "CAT 4", pct: 80 },
  { label: "Flex Rate", value: "7% Hz", pct: 70 },
];

const CategoryPage: React.FC = () => {
  const [filter, setFilter] = useState("All Suits");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.product.getAll().then((res) => {
      setProducts(res.data.filter((p) => p.type === "suit"));
      setLoading(false);
    });
  }, []);

  const handleAddToCart = (id: string | number) => {
    const product = products.find((p) => p._id === String(id));
    if (product) {
      if (product.variants && product.variants.length > 0) {
        navigate(`/product/${product._id}`);
        return;
      }
      const img = product.images[0];
      const imgUrl =
        img && (img.startsWith("http") || img.startsWith("/"))
          ? img
          : img
            ? `https://egydev-api.egydev.workers.dev/img/${img}`
            : "";
      addItem({
        id: product._id,
        productId: product._id,
        name: product.productName,
        price: `$${product.price.toFixed(2)}`,
        image: imgUrl,
        quantity: 1,
      });
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex gap-8 py-8">
            {/* Sidebar */}
            <div className="hidden md:block shrink-0">
              <Sidebar
                categoryLabel="Racing Gear"
                title="Categories"
                items={[
                  {
                    label: "Shop By Team",
                    href: "/shop-by-team",
                    active: false,
                  },
                  { label: "Men", href: "/men", active: true },
                  { label: "Clearance", href: "#", active: false },
                ]}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <CategoryHero
                eyebrow="Elite Performance"
                title="Racing Suits"
                description="Engineered for the split-second decisions of the world's most demanding drivers. Flame-resistant, ultra-lightweight, aerodynamically optimised."
                filterOptions={["All Suits", "Teams", "Custom"]}
                selectedFilter={filter}
                onFilterChange={setFilter}
                rightContent={
                  <button className="flex items-center gap-2 font-heading font-bold text-xs uppercase tracking-widest text-text-muted hover:text-white transition-colors duration-150 px-3 py-2 border border-border rounded-sm">
                    <SlidersHorizontal size={14} />
                    Filter
                  </button>
                }
              />

              {loading ? (
                <div className="py-16 text-center font-mono text-sm text-text-muted animate-pulse">
                  Loading products...
                </div>
              ) : (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {products.map((p) => (
                    <ProductCard
                      key={p._id}
                      id={p._id}
                      name={p.productName}
                      price={`$${p.price.toFixed(2)}`}
                      originalPrice={
                        p.originalPrice
                          ? `$${p.originalPrice.toFixed(2)}`
                          : undefined
                      }
                      image={(() => {
                        const img = p.images[0];
                        return img &&
                          (img.startsWith("http") || img.startsWith("/"))
                          ? img
                          : img
                            ? `https://egydev-api.egydev.workers.dev/img/${img}`
                            : "";
                      })()}
                      description={p.description}
                      colors={p.variants.map((v) => v.color)}
                      badge={p.isOnSale ? "Sale" : undefined}
                      badgeVariant="accent"
                      onClick={() => navigate(`/product/${p._id}`)}
                      onAddToCart={handleAddToCart}
                    />
                  ))}

                  {/* Spec card */}
                  {/* <div className="bg-surface border border-border rounded-sm p-5 flex flex-col gap-4">
                    <div className="font-mono text-[9px] tracking-widest uppercase text-text-dim">Maximum Limits ↑↑</div>
                    {SPEC_STATS.map((s) => (
                      <div key={s.label}>
                        <div className="font-mono text-[9px] tracking-wider uppercase text-text-dim mb-1.5">{s.label}</div>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-0.5 bg-border-2 rounded-sm overflow-hidden">
                            <div className="h-full bg-accent rounded-sm" style={{ width: `${s.pct}%` }} />
                          </div>
                          <span className="font-mono text-xs text-text-secondary shrink-0">{s.value}</span>
                        </div>
                      </div>
                    ))}
                  </div> */}

                  {/* Clearance CTA */}
                  <div className="relative overflow-hidden rounded-sm bg-accent p-6 flex flex-col justify-end min-h-[200px]">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_70%,white_0%,transparent_60%)]" />
                    <div className="font-mono text-[9px] tracking-widest uppercase text-white/70 mb-1">
                      Season Finale
                    </div>
                    <div className="font-heading font-black text-4xl uppercase italic leading-none text-white mb-3">
                      Last
                      <br />
                      Chance
                      <br />
                      Clearance
                    </div>
                    <a
                      href="#"
                      className="font-heading font-bold text-xs uppercase tracking-wider text-white flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      Shop Discounts →
                    </a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CategoryPage;
