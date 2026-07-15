import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProductCard from '../components/ui/ProductCard';
import {
  HeroSection,
  SectionHeader,
  TeamSelector,
  MaterialsFeature,
  NewsletterBanner,
} from '../components/sections';
import { api, Product } from '../services/api';
import { useCart } from '../context/CartContext';

const HomePage: React.FC = () => {
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [products, setProducts] = useState<Product[]>([]);
  const [dbTeams, setDbTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { addItem } = useCart();

  useEffect(() => {
    // Fetch Teams
    api.teams.getAll().then(res => {
      const mappedTeams = res.data.map(t => ({
        id: t._id,
        name: t.teamName,
        sponsor: t.sport || '',
        logo: t.logo ? `/img/${t.logo}` : 'https://placehold.co/200x200?text=Logo'
      }));
      setDbTeams(mappedTeams);
      if (mappedTeams.length > 0) {
        setSelectedTeam(mappedTeams[0].id);
      }
    }).catch(err => console.error('Failed to load teams', err));
  }, []);

  useEffect(() => {
    setLoading(true);
    if (!selectedTeam) return;
    api.product.getAll({ team: selectedTeam }).then(res => {
      setProducts(res.data.slice(0, 3));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [selectedTeam]);

  const handleAddToCart = (id: string | number) => {
    const product = products.find(p => p._id === String(id));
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
        image: product.images[0] ? `/img/${product.images[0]}` : '',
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
          heading={<>ENGINEERED<br />FOR <em>VELOCITY</em></>}
          description="The Apex Pro V1 Racing Suit. Aerospace-grade Nomex, 3D anatomical molding, and integrated telemetry. The absolute standard in professional motorsport protection."
          actions={[
            { label: 'SHOP THE SERIES', href: '/men', variant: 'primary' },
            { label: 'VIEW SPECS', href: '#', variant: 'ghost' },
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
              title="Pro Series Gear"
              description="Machined for performance. Designed for the limit."
              showNav
            />
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aspect-[3/4] bg-surface border border-border rounded-sm animate-pulse" />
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
                    originalPrice={p.originalPrice ? `$${p.originalPrice.toFixed(2)}` : undefined}
                    image={p.images[0] && (p.images[0].startsWith('http') || p.images[0].startsWith('/')) ? p.images[0] : p.images[0] ? `/img/${p.images[0]}` : ''}
                    description={p.description}
                    colors={p.variants.map(v => v.color)}
                    badge={p.isOnSale ? 'Sale' : undefined}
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
          heading={'UNCOMPROMISING\nMATERIALS'}
          body="We don't just make clothing, we engineer race-suit systems. Our suits undergo rigorous telemetry testing at Silverstone to ensure heat dissipation and drag reduction meet Formula 1 standards."
          image="/materials-feature.png"
          imageAlt="Radial telemetry engineering graphic"
          items={[
            { title: 'ULTRA-LOW DRAG COEFFICIENT', description: 'Every seam is laser-welded and offset from high pressure zones.' },
            { title: 'SERIES 3 FR ELECTRONICS', description: 'Nomex composite layers providing up to 45 seconds of protection.' },
            { title: 'SMART ISO MONITORING', description: 'Nano-conductive fibers monitor heart rate and temperature in real-time.' },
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
