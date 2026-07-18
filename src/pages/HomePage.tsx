import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import ProductCard from "../components/ui/ProductCard";
import {
  HeroSection,
  SectionHeader,
  TeamSelector,
  MaterialsFeature,
  NewsletterBanner,
} from "../components/sections";
import { api, Product } from "../services/api";
import { useCart } from "../context/CartContext";

const HomePage: React.FC = () => {
  const [selectedTeam, setSelectedTeam] = useState<string>("");
  const [products, setProducts] = useState<Product[]>([]);
  const [dbTeams, setDbTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addItem } = useCart();

  useEffect(() => {
    // Fetch Teams
    api.teams
      .getAll()
      .then((res) => {
        const mappedTeams = res.data.map((t) => ({
          id: t._id,
          name: t.teamName,
          sponsor: t.sport || "",
          logo: t.logo
            ? `https://egydev-api.egydev.workers.dev/img/${t.logo}`
            : "https://placehold.co/200x200?text=Logo",
        }));
        setDbTeams(mappedTeams);
        if (mappedTeams.length > 0) {
          setSelectedTeam(mappedTeams[0].id);
        }
      })
      .catch((err) => console.error("Failed to load teams", err));
  }, []);

  useEffect(() => {
    setLoading(true);
    if (!selectedTeam) return;
    api.product
      .getAll({ team: selectedTeam })
      .then((res) => {
        setProducts(res.data.slice(0, 3));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [selectedTeam]);

  const handleAddToCart = (id: string | number) => {
    const product = products.find((p) => p._id === String(id));
    if (product) {
      if (product.variants && product.variants.length > 0) {
        navigate(`/product/${product._id}`);
        return;
      }
      addItem({
        id: product._id,
        productId: product._id,
        name: product.productName,
        price: `$${product.price.toFixed(2)}`,
        image: product.images[0]
          ? `https://egydev-api.egydev.workers.dev/img/${product.images[0]}`
          : "",
        quantity: 1,
      });
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <HeroSection
          eyebrow="100% ELITE SERIES"
          heading={
            <>
              {" "}
              DRIVE FAST
              <br />
              <em>, DRIVE CHIC</em>
            </>
          }
          description="DRIFT is a contemporary streetwear brand inspired by the speed, precision, and competitive spirit of Formula 1. Designed for those who value individuality and confidence, DRIFT combines premium-quality essentials with bold, motorsport-inspired aesthetics to create timeless pieces that stand out both on and off the track. Built on the idea of movement, ambition, and self-expression, DRIFT is more than a clothing brand—it is a lifestyle that celebrates those who are driven to push boundaries and make their own mark."
          actions={[
            {
              label: "SHOP THE SERIES",
              href: "/shop-by-team",
              variant: "primary",
            },
            { label: "VIEW SPECS", href: "#", variant: "ghost" },
          ]}
          image="/hero-suit.png"
          imageAlt="Oracle Red Bull Racing suit"
        />

        {/* Team Selector */}
        <TeamSelector
          teams={dbTeams.slice(0, 6)}
          selected={selectedTeam}
          onSelect={(id) => setSelectedTeam(String(id))}
          seeAllHref="/shop-by-team"
          seeAllLabel="ADD FAVORITES >"
        />

        {/* Pro Series Gear */}
        <section className="py-16">
          <div className="max-w-[1280px] mx-auto px-6">
            <SectionHeader
              title="COLLECTION"
              description="Designed for car enthusiasts and F1 lovers"
              showNav
            />
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="aspect-[3/4] bg-surface border border-border rounded-sm animate-pulse"
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {products.map((p, i) => (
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
                    image={
                      p.images[0] &&
                      (p.images[0].startsWith("http") ||
                        p.images[0].startsWith("/"))
                        ? p.images[0]
                        : p.images[0]
                          ? `https://egydev-api.egydev.workers.dev/img/${p.images[0]}`
                          : ""
                    }
                    description={p.description}
                    colors={p.variants.map((v) => v.color)}
                    badge={p.isOnSale ? "Sale" : undefined}
                    isActive={i === 1}
                    onClick={() => navigate(`/product/${p._id}`)}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Materials Feature */}
        <MaterialsFeature
          heading={"OUR\nQUALITY"}
          body="At DRIFT, quality is at the core of everything we create. Our garments are crafted from premium heavyweight cotton for exceptional comfort, durability, and a structured fit. Every detail, from the stitching to the finishing, is carefully refined to meet the highest standards. We create timeless pieces designed to look and feel premium with every wear."
          image="/materials-feature.png"
          imageAlt="Radial telemetry engineering graphic"
          items={[
            {
              title: "Print doesn’t fade",
              description: " with washing and maintains its colours ",
            },
            {
              title: " Soft feel ",
              description: "Made from ultra-soft cotton for all-day comfort.",
            },
            {
              title: "Premium stitching",
              description:
                "Reinforced stitching for enhanced durability and long-lasting wear.",
            },
            {
              title: " High-quality fabric",
              description:
                "Made from premium cotton that feels substantial without sacrificing comfort.",
            },
          ]}
        />

        {/* Newsletter */}
        <NewsletterBanner
          eyebrow=""
          title="SECURE POLE POSITION"
          description="Get exclusive early access to team drops and technical white papers. Join the elite network of performance racing."
          placeholder="ENTER RACING LICENSE EMAIL"
          buttonLabel="SUBSCRIBE"
        />
      </main>

      <Footer />
    </div>
  );
};

export default HomePage;
