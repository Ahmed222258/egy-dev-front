import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Sidebar from '../components/layout/Sidebar';
import ProductCard from '../components/ui/ProductCard';
import { CategoryHero } from '../components/sections';
import { api, Product } from '../services/api';
import { useCart } from '../context/CartContext';

const SPEC_STATS = [
  { label: 'Thermal Cap', value: '900°C', pct: 90 },
  { label: 'Mass Load',   value: '0.05 KG', pct: 60 },
  { label: 'Abrasion',   value: 'CAT 4', pct: 80 },
  { label: 'Flex Rate',  value: '7% Hz', pct: 70 },
];

const TeamGearPage: React.FC = () => {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const [filter, setFilter] = useState('All Gear');
  const [secondaryFilter, setSecondaryFilter] = useState('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbTeams, setDbTeams] = useState<any[]>([]);
  const [subcategoryData, setSubcategoryData] = useState<Array<{ _id: string; subcategorieName: string; categorie?: { _id: string; categorieName: string } }>>([]);
  const subcategoryNames = Array.from(new Set(subcategoryData.map(s => s.subcategorieName)));

  const team = dbTeams.find((t) => t.id === teamId);

  useEffect(() => {
    api.teams.getAll().then(res => {
      const mapped = res.data.map(t => ({
        id: t._id,
        name: t.teamName,
        sponsor: t.sport || '',
        logo: t.logo ? `https://egydev-api.egydev.workers.dev/img/${t.logo}` : 'https://placehold.co/200x200?text=Logo'
      }));
      setDbTeams(mapped);
    }).catch(err => console.error('Failed to load teams', err));
  }, []);

  useEffect(() => {
    api.subcategories.getAll().then(res => {
      setSubcategoryData(res.data);
    }).catch(err => console.error('Failed to load subcategories', err));
  }, []);

  const handleSubcategoryChange = (sub: string) => {
    setFilter(sub);
    setSecondaryFilter('All');
  };

  const secondaryOptions: string[] = filter === 'All Gear'
    ? []
    : [
        'All',
        ...Array.from(new Set(
          subcategoryData
            .filter(s => s.subcategorieName === filter && s.categorie?.categorieName)
            .map(s => s.categorie!.categorieName)
        ))
      ];

  useEffect(() => {
    setLoading(true);
    api.product.getAll({ team: teamId }).then(res => {
      setProducts(res.data);
      setLoading(false);
    });
  }, [teamId]);

  const handleAddToCart = (id: string | number) => {
    const p = products.find(prod => prod._id === String(id));
    if (p) {
      if (p.variants && p.variants.length > 0) {
        navigate(`/product/${p._id}`);
        return;
      }
      const img = p.images[0];
      const imgUrl = img && (img.startsWith('http') || img.startsWith('/')) ? img : img ? `https://egydev-api.egydev.workers.dev/img/${img}` : '';
      addItem({ id: p._id, productId: p._id, name: p.productName, price: `$${p.price.toFixed(2)}`, image: imgUrl, quantity: 1 });
    }
  };

  const sidebarItems = dbTeams.map((t) => ({
    label: t.name,
    href: `/team/${t.id}`,
    active: t.id === teamId,
    icon: <Users size={15} />,
  }));

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-[1280px] mx-auto px-6">
          <div className="flex gap-8 py-8">
            {/* Sidebar */}
            <div className="hidden md:block shrink-0">
              <Sidebar
                categoryLabel={team?.sponsor ?? 'Racing Gear'}
                title={team ? `${team.name}` : 'Team Gear'}
                items={sidebarItems}
                categoryItems={[
                  { label: 'All Gear', active: filter === 'All Gear', onClick: () => handleSubcategoryChange('All Gear') },
                  ...subcategoryNames.map(sub => ({
                    label: sub,
                    active: filter === sub,
                    onClick: () => handleSubcategoryChange(sub),
                  })),
                ]}
                secondaryItems={secondaryOptions.length > 1 ? secondaryOptions.map(opt => ({
                  label: opt,
                  active: secondaryFilter === opt,
                  onClick: () => setSecondaryFilter(opt),
                })) : undefined}
              />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <CategoryHero
                eyebrow="Official Team Collection"
                title={team ? `${team.name} Gear` : 'Team Gear'}
                description={`Official ${team?.name ?? ''} performance gear engineered to the team's exact specifications.`}
                filterOptions={['All Gear', ...subcategoryNames]}
                selectedFilter={filter}
                onFilterChange={handleSubcategoryChange}
              />

              {loading ? (
                <div className="py-16 text-center font-mono text-sm text-text-muted animate-pulse">Loading products...</div>
              ) : (() => {
                let filtered = filter === 'All Gear'
                  ? products
                  : products.filter(p =>
                      p.subcategories?.some((s: any) =>
                        (s.subcategorieName ?? s) === filter
                      )
                    );
                if (filter !== 'All Gear' && secondaryFilter !== 'All') {
                  filtered = filtered.filter(p =>
                    p.subcategories?.some((s: any) =>
                      s.categorie?.categorieName === secondaryFilter ||
                      subcategoryData.find(sd => sd._id === (s._id ?? s))?.categorie?.categorieName === secondaryFilter
                    )
                  );
                }
                return filtered.length > 0 ? (
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filtered.map((p, i) => (
                    <ProductCard
                      key={p._id}
                      id={p._id}
                      name={p.productName}
                      price={`$${p.price.toFixed(2)}`}
                      originalPrice={p.originalPrice ? `$${p.originalPrice.toFixed(2)}` : undefined}
                      image={(() => { const img = p.images[0]; return img && (img.startsWith('http') || img.startsWith('/')) ? img : img ? `https://egydev-api.egydev.workers.dev/img/${img}` : ''; })()}
                      description={p.description}
                      colors={p.variants.map(v => v.color)}
                      badge={p.isOnSale ? 'Sale' : undefined}
                      isActive={i === 0}
                      onClick={() => navigate(`/product/${p._id}`)}
                      onAddToCart={handleAddToCart}
                    />
                  ))}

                  {/* Spec card */}
                  <div className="bg-surface border border-border rounded-sm p-5 flex flex-col gap-4">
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
                  </div>

                  {/* Clearance CTA */}
                  <div className="relative overflow-hidden rounded-sm bg-accent p-6 flex flex-col justify-end min-h-[200px]">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_70%,white_0%,transparent_60%)]" />
                    <div className="font-mono text-[9px] tracking-widest uppercase text-white/70 mb-1">Season Finale</div>
                    <div className="font-heading font-black text-4xl uppercase italic leading-none text-white mb-3">
                      Last<br />Chance<br />Clearance
                    </div>
                    <a href="#" className="font-heading font-bold text-xs uppercase tracking-wider text-white flex items-center gap-1 hover:gap-2 transition-all">
                      Shop Discounts →
                    </a>
                  </div>
                </div>
                ) : (
                <div className="mt-10 py-16 border border-dashed border-border rounded-sm text-center">
                  <div className="font-heading font-black text-2xl uppercase tracking-wide text-text-secondary mb-3">Collection Coming Soon</div>
                  <div className="font-mono text-[11px] text-text-muted tracking-wider uppercase">
                    The {team?.name ?? 'team'} collection is currently being prepared.
                  </div>
                </div>
                );
              })()}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TeamGearPage;
