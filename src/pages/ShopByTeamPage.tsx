import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Sidebar from '../components/layout/Sidebar';
import ProductCard from '../components/ui/ProductCard';
import { api, Product } from '../services/api';
import { useCart } from '../context/CartContext';

const IMG_BASE = 'https://egydev-api.egydev.workers.dev/img/';

function productImage(img: string | undefined) {
  if (!img) return '';
  return img.startsWith('http') || img.startsWith('/') ? img : `${IMG_BASE}${img}`;
}

interface CatItem {
  _id: string;
  categorieName: string;
}

interface SubCatItem {
  _id: string;
  subcategorieName: string;
  categorie?: { _id: string; categorieName: string };
}

const ShopByTeamPage: React.FC = () => {
  const navigate = useNavigate();
  const { addItem } = useCart();

  // ── Teams ──────────────────────────────────────────────────────────────
  const [teams, setTeams] = useState<Array<{ id: string; name: string; logo: string; sponsor: string }>>([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [selectedTeam, setSelectedTeam] = useState<string>('all');

  // ── Categories / Subcategories ────────────────────────────────────────
  const [categories, setCategories] = useState<CatItem[]>([]);
  const [subcategories, setSubcategories] = useState<SubCatItem[]>([]);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All Gear');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // ── Products ──────────────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // ── Sort ──────────────────────────────────────────────────────────────
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'newest'>('default');
  const [showSort, setShowSort] = useState(false);

  // ── Mobile sidebar toggle ─────────────────────────────────────────────
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  // ── Load teams ────────────────────────────────────────────────────────
  useEffect(() => {
    api.teams.getAll()
      .then(res => {
        setTeams(res.data.map(t => ({
          id: t._id,
          name: t.teamName,
          sponsor: t.sport || '',
          logo: t.logo ? `${IMG_BASE}${t.logo}` : 'https://placehold.co/200x200?text=Logo',
        })));
      })
      .catch(err => console.error('Failed to load teams', err))
      .finally(() => setLoadingTeams(false));
  }, []);

  // ── Load categories & subcategories ───────────────────────────────────
  useEffect(() => {
    api.categories.getAll()
      .then(res => setCategories(res.data))
      .catch(err => console.error('Failed to load categories', err));

    api.subcategories.getAll()
      .then(res => setSubcategories(res.data))
      .catch(err => console.error('Failed to load subcategories', err));
  }, []);

  // ── Load products when filters change ─────────────────────────────────
  useEffect(() => {
    setLoadingProducts(true);
    const filters: Record<string, string> = {};
    if (selectedTeam !== 'all') filters.team = selectedTeam;
    api.product.getAll(filters)
      .then(res => setProducts(res.data))
      .catch(err => console.error('Failed to load products', err))
      .finally(() => setLoadingProducts(false));
  }, [selectedTeam]);

  // ── Helpers ───────────────────────────────────────────────────────────
  const handleAddToCart = (id: string | number) => {
    const p = products.find(prod => prod._id === String(id));
    if (!p) return;
    if (p.variants && p.variants.length > 0) { navigate(`/product/${p._id}`); return; }
    addItem({ id: p._id, productId: p._id, name: p.productName, price: `$${p.price.toFixed(2)}`, image: productImage(p.images[0]), quantity: 1 });
  };

  const handleSubcategoryChange = (sub: string) => {
    setSelectedSubcategory(sub);
    setSelectedCategory('All');
  };

  const subcategoryNames = Array.from(new Set(subcategories.map(s => s.subcategorieName.trim())));

  const secondaryOptions: string[] = selectedSubcategory === 'All Gear'
    ? []
    : [
        'All',
        ...Array.from(new Set(
          subcategories
            .filter(s => s.subcategorieName.trim().toUpperCase() === selectedSubcategory.trim().toUpperCase() && s.categorie?.categorieName)
            .map(s => s.categorie!.categorieName.trim())
        ))
      ];

  // Client-side category/subcategory filter on top of API results
  const clientFiltered = products.filter(p => {
    // 1. Subcategory filter (CATEGORIES)
    if (selectedSubcategory !== 'All Gear') {
      const matchSub = p.subcategories?.some((s: any) => {
        const subId = s._id ?? s;
        const sc = subcategories.find(sd => sd._id === subId);
        const name = s.subcategorieName ?? sc?.subcategorieName;
        return name?.trim().toUpperCase() === selectedSubcategory.trim().toUpperCase();
      });
      if (!matchSub) return false;
    }

    // 2. Category filter (FILTER BY)
    if (selectedSubcategory !== 'All Gear' && selectedCategory !== 'All') {
      const matchCat = p.subcategories?.some((s: any) => {
        const subId = s._id ?? s;
        const sc = subcategories.find(sd => sd._id === subId);
        const catName = sc?.categorie?.categorieName ?? s.categorie?.categorieName;
        return catName?.trim().toUpperCase() === selectedCategory.trim().toUpperCase();
      });
      if (!matchCat) return false;
    }

    return true;
  });

  const sortedProducts = [...clientFiltered].sort((a, b) => {
    if (sortBy === 'price-asc') return a.price - b.price;
    if (sortBy === 'price-desc') return b.price - a.price;
    if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return 0;
  });

  const selectedTeamObj = teams.find(t => t.id === selectedTeam);

  const sortLabels: Record<string, string> = {
    default: 'Default',
    'price-asc': 'Price: Low → High',
    'price-desc': 'Price: High → Low',
    newest: 'Newest First',
  };

  const scrollLeft = () => scrollRef.current?.scrollBy({ left: -200, behavior: 'smooth' });
  const scrollRight = () => scrollRef.current?.scrollBy({ left: 200, behavior: 'smooth' });

  const hasActiveFilter = selectedSubcategory !== 'All Gear' || selectedCategory !== 'All';
  const clearAllFilters = () => {
    setSelectedTeam('all');
    setSelectedSubcategory('All Gear');
    setSelectedCategory('All');
  };

  // No custom SidebarContent function needed anymore since we use the imported Sidebar component directly

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-[1280px] mx-auto px-6">

          {/* ── Page Header ──────────────────────────────────────── */}
          <div className="py-10 border-b-[3px] border-accent">
            <div className="font-mono text-[10px] tracking-widest uppercase text-text-muted mb-2">Technical Gear</div>
            <div className="flex items-end justify-between gap-4 flex-wrap">
              <div>
                <h1 className="font-heading font-black text-5xl md:text-6xl uppercase tracking-tight text-white leading-none">
                  {selectedTeam === 'all' && selectedSubcategory === 'All Gear' ? (
                    'All Products'
                  ) : selectedTeam !== 'all' ? (
                    <><span className="text-accent">{selectedTeamObj?.name}</span><span> Gear</span></>
                  ) : (
                    <><span className="text-accent">{selectedSubcategory}</span></>
                  )}
                </h1>
                <p className="font-mono text-xs text-text-muted mt-2 tracking-wide flex items-center gap-3 flex-wrap">
                  {loadingProducts ? 'Loading…' : `${sortedProducts.length} products`}
                  {(selectedTeam !== 'all' || hasActiveFilter) && (
                    <button onClick={clearAllFilters} className="text-accent hover:text-white transition-colors inline-flex items-center gap-1">
                      <X size={11} /> Clear filters
                    </button>
                  )}
                </p>
              </div>

              {/* Mobile filter toggle */}
              <button
                onClick={() => setSidebarOpen(v => !v)}
                className="md:hidden flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white border border-border hover:border-border-2 px-4 py-2.5 rounded-sm transition-all"
              >
                <SlidersHorizontal size={13} /> Filters
              </button>

              {/* Sort control */}
              <div className="relative hidden md:block">
                <button
                  id="sort-btn"
                  onClick={() => setShowSort(v => !v)}
                  className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white border border-border hover:border-border-2 px-4 py-2.5 rounded-sm transition-all duration-150"
                >
                  <SlidersHorizontal size={13} />
                  {sortLabels[sortBy]}
                </button>
                {showSort && (
                  <div className="absolute right-0 top-full mt-1 z-50 bg-surface border border-border rounded-sm shadow-2xl shadow-black/60 min-w-[180px]">
                    {Object.entries(sortLabels).map(([key, label]) => (
                      <button
                        key={key}
                        onClick={() => { setSortBy(key as typeof sortBy); setShowSort(false); }}
                        className={`block w-full text-left px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider transition-colors duration-100 ${
                          sortBy === key ? 'text-accent bg-accent/10' : 'text-text-muted hover:text-white hover:bg-surface-2'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── Team Filter Bar ───────────────────────────────────── */}
          <div className="sticky top-0 z-30 bg-bg/95 backdrop-blur-sm border-b border-border py-3">
            <div className="flex items-center gap-2">
              <button onClick={scrollLeft} className="hidden sm:flex shrink-0 w-7 h-7 items-center justify-center border border-border rounded-sm text-text-muted hover:text-white hover:border-border-2 transition-all">
                <ChevronLeft size={14} />
              </button>
              <div ref={scrollRef} className="flex items-center gap-2 overflow-x-auto flex-1" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                <button
                  id="filter-all"
                  onClick={() => setSelectedTeam('all')}
                  className={`shrink-0 flex items-center gap-2 px-4 py-1.5 rounded-full border font-mono text-[11px] uppercase tracking-widest transition-all duration-200 ${
                    selectedTeam === 'all' ? 'bg-accent border-accent text-white' : 'bg-transparent border-border text-text-muted hover:border-border-2 hover:text-white'
                  }`}
                >
                  All Teams
                </button>
                {loadingTeams
                  ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="shrink-0 h-8 w-28 bg-surface rounded-full animate-pulse" />)
                  : teams.map(team => (
                      <button
                        key={team.id}
                        id={`filter-${team.id}`}
                        onClick={() => setSelectedTeam(team.id)}
                        className={`shrink-0 flex items-center gap-2 pl-1.5 pr-4 py-1 rounded-full border font-mono text-[11px] uppercase tracking-widest transition-all duration-200 ${
                          selectedTeam === team.id ? 'bg-accent border-accent text-white' : 'bg-transparent border-border text-text-muted hover:border-border-2 hover:text-white'
                        }`}
                      >
                        <img src={team.logo} alt={team.name} className="w-6 h-6 rounded-full object-contain bg-surface-2 p-0.5" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        {team.name}
                      </button>
                    ))}
              </div>
              <button onClick={scrollRight} className="hidden sm:flex shrink-0 w-7 h-7 items-center justify-center border border-border rounded-sm text-text-muted hover:text-white hover:border-border-2 transition-all">
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* ── Body: Sidebar + Products ──────────────────────────── */}
          <div className="flex gap-8 py-8 items-start">

            {/* ── Desktop Sidebar ───────────────────────────────── */}
            <div className="hidden md:block shrink-0">
              <Sidebar
                categoryLabel={selectedTeamObj?.sponsor ?? 'Racing Gear'}
                title={selectedTeamObj ? `${selectedTeamObj.name}` : 'All Teams'}
                items={[]}
                categoryItems={[
                  { label: 'All Gear', active: selectedSubcategory === 'All Gear', onClick: () => handleSubcategoryChange('All Gear') },
                  ...subcategoryNames.map(sub => ({
                    label: sub,
                    active: selectedSubcategory === sub,
                    onClick: () => handleSubcategoryChange(sub),
                  })),
                ]}
                secondaryItems={secondaryOptions.length > 1 ? secondaryOptions.map(opt => ({
                  label: opt,
                  active: selectedCategory === opt,
                  onClick: () => setSelectedCategory(opt),
                })) : undefined}
              />
            </div>

            {/* ── Mobile Sidebar Drawer ─────────────────────────── */}
            {sidebarOpen && (
              <div className="md:hidden fixed inset-0 z-50 flex">
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
                <div className="relative z-10 w-72 bg-surface border-r border-border overflow-y-auto h-full">
                  <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                    <span className="font-heading font-black text-sm uppercase tracking-wider text-white">Filters</span>
                    <button onClick={() => setSidebarOpen(false)} className="text-text-muted hover:text-white transition-colors">
                      <X size={18} />
                    </button>
                  </div>
                  <Sidebar
                    categoryLabel={selectedTeamObj?.sponsor ?? 'Racing Gear'}
                    title={selectedTeamObj ? `${selectedTeamObj.name}` : 'All Teams'}
                    items={[]}
                    categoryItems={[
                      { label: 'All Gear', active: selectedSubcategory === 'All Gear', onClick: () => handleSubcategoryChange('All Gear') },
                      ...subcategoryNames.map(sub => ({
                        label: sub,
                        active: selectedSubcategory === sub,
                        onClick: () => handleSubcategoryChange(sub),
                      })),
                    ]}
                    secondaryItems={secondaryOptions.length > 1 ? secondaryOptions.map(opt => ({
                      label: opt,
                      active: selectedCategory === opt,
                      onClick: () => setSelectedCategory(opt),
                    })) : undefined}
                  />
                </div>
              </div>
            )}

            {/* ── Products Grid ─────────────────────────────────── */}
            <div className="flex-1 min-w-0">
              {/* Mobile sort */}
              <div className="flex items-center justify-between mb-5 md:hidden">
                <span className="font-mono text-xs text-text-muted">{sortedProducts.length} products</span>
                <div className="relative">
                  <button onClick={() => setShowSort(v => !v)} className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white border border-border px-3 py-2 rounded-sm transition-all">
                    <SlidersHorizontal size={12} /> {sortLabels[sortBy]}
                  </button>
                  {showSort && (
                    <div className="absolute right-0 top-full mt-1 z-50 bg-surface border border-border rounded-sm shadow-2xl shadow-black/60 min-w-[180px]">
                      {Object.entries(sortLabels).map(([key, label]) => (
                        <button key={key} onClick={() => { setSortBy(key as typeof sortBy); setShowSort(false); }} className={`block w-full text-left px-4 py-2.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${sortBy === key ? 'text-accent bg-accent/10' : 'text-text-muted hover:text-white hover:bg-surface-2'}`}>{label}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {loadingProducts ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="aspect-[3/4] bg-surface border border-border rounded-sm animate-pulse" />
                  ))}
                </div>
              ) : sortedProducts.length === 0 ? (
                <div className="py-24 border border-dashed border-border rounded-sm text-center">
                  <div className="font-heading font-black text-3xl uppercase tracking-wide text-text-secondary mb-3">No Products Found</div>
                  <div className="font-mono text-[11px] text-text-muted tracking-wider uppercase mb-6">
                    {selectedTeam !== 'all' ? `The ${selectedTeamObj?.name ?? 'selected team'} collection is coming soon.` : 'No products match the selected filters.'}
                  </div>
                  <button onClick={clearAllFilters} className="font-mono text-[11px] uppercase tracking-wider text-accent hover:text-white border border-accent hover:bg-accent px-5 py-2.5 rounded-sm transition-all duration-150">
                    View All Products
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                  {sortedProducts.map((p, i) => (
                    <ProductCard
                      key={p._id}
                      id={p._id}
                      name={p.productName}
                      price={`$${p.price.toFixed(2)}`}
                      originalPrice={p.originalPrice ? `$${p.originalPrice.toFixed(2)}` : undefined}
                      image={productImage(p.images[0])}
                      description={p.description}
                      colors={p.variants.map(v => v.color)}
                      badge={p.isOnSale ? 'Sale' : undefined}
                      isActive={i === 0 && selectedTeam !== 'all'}
                      onClick={() => navigate(`/product/${p._id}`)}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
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

export default ShopByTeamPage;
