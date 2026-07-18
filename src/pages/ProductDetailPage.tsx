import React, { useState, useEffect } from 'react';
import { ShoppingCart, Heart, CheckCircle, Truck } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/ui/Button';
import { SpecWidget, ColorSwatch, SizeSelector } from '../components/ui/Controls';
import { Tabs, ProductImageGallery, SectionHeader } from '../components/sections';
import ProductCard from '../components/ui/ProductCard';
import { api, Product } from '../services/api';
import { useCart } from '../context/CartContext';

const ProductDetailPage: React.FC = () => {
  const [selectedColorIndex, setSelectedColorIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('M');
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();
  const navigate = useNavigate();
  const { id: productId } = useParams<{ id: string }>();

  useEffect(() => {
    if (!productId) return;
    const fetchData = async () => {
      setLoading(true);
      setProduct(null);
      try {
        const [prodRes, relRes] = await Promise.all([
          api.product.getById(productId),
          api.product.getRelated(productId),
        ]);
        const prod = prodRes.data;
        setProduct(prod);
        setRelated(relRes.data.slice(0, 3));

        // Auto-select initial color and size dynamically based on backend variants
        if (prod.variants && prod.variants.length > 0) {
          const availableColors = [...new Set(prod.variants.map(v => v.color).filter(Boolean))];
          setSelectedColorIndex(0);

          const currentColor = availableColors[0];
          const variantsForColor = prod.variants.filter(v => v.color === currentColor);

          const sizesToShow = variantsForColor.length > 0
            ? [...new Set(variantsForColor.map(v => v.size).filter(Boolean))]
            : [...new Set(prod.variants.map(v => v.size).filter(Boolean))];

          // Prefer first in-stock size, fallback to first size
          const firstInStockVariant = variantsForColor.find(v => v.stock > 0) || prod.variants.find(v => v.stock > 0);
          if (firstInStockVariant) {
            setSelectedSize(firstInStockVariant.size);
          } else if (sizesToShow.length > 0) {
            setSelectedSize(sizesToShow[0]);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [productId]);

  const handleAddToCart = () => {
    if (!product) return;
    const img = product.images[0];
    const imgUrl = img && (img.startsWith('http') || img.startsWith('/')) ? img : img ? `https://egydev-api.egydev.workers.dev/img/${img}` : '';
    const availableColors = product.variants ? [...new Set(product.variants.map(v => v.color).filter(Boolean))] : [];
    const selectedVariantColor = availableColors[selectedColorIndex];
    const variant = product.variants?.find(v => v.color === selectedVariantColor && v.size === selectedSize);
    
    // Fallback composite ID if variant isn't strictly resolved
    const localId = variant 
      ? `${product._id}-${variant._id}` 
      : `${product._id}-${selectedVariantColor || 'default'}-${selectedSize || 'default'}`;

    addItem({
      id: localId,
      productId: product._id,
      variantId: variant?._id,
      size: selectedSize,
      color: selectedVariantColor,
      name: product.productName,
      price: `$${product.price.toFixed(2)}`,
      image: imgUrl,
      quantity: 1,
    });
  };

  const specRows = [
    { label: 'Construction', value: 'External Seams for Max Comfort' },
    { label: 'Grip Type', value: 'Siliconised 3D Printed Pattern' },
    { label: 'Weight', value: '45g Per Glove (Size M)' },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-[1280px] mx-auto px-6 py-8">
          {loading ? (
            <div className="flex items-center justify-center py-32 text-text-muted font-mono text-sm tracking-wider">
              <span className="animate-pulse">LOADING PRODUCT DATA...</span>
            </div>
          ) : product ? (
            <>
              {/* Main product layout */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
                {/* Gallery */}
                <ProductImageGallery
                  images={product.images.map(img =>
                    img && (img.startsWith('http') || img.startsWith('/')) ? img : `https://egydev-api.egydev.workers.dev/img/${img}`
                  )}
                  badge="Pro Spec"
                  altPrefix={product.productName}
                  selectedColor={(() => {
                    const availableColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
                    return availableColors[selectedColorIndex];
                  })()}
                />

                {/* Options */}
                <div className="flex flex-col gap-6">
                  {/* Title row */}
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="w-4 h-0.5 bg-accent" />
                      <span className="font-mono text-[10px] uppercase tracking-widest text-accent">Performance Series</span>
                    </div>
                    <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white leading-none">
                      {product.productName}
                    </h1>
                  </div>

                  {/* Price */}
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono font-semibold text-2xl text-white">${product.price.toFixed(2)}</span>
                    {product.originalPrice && (
                      <span className="font-mono text-sm text-text-dim line-through">${product.originalPrice.toFixed(2)}</span>
                    )}
                    {product.discountPercentage && (
                      <span className="font-heading font-bold text-[11px] tracking-wider uppercase px-2 py-0.5 bg-accent/15 border border-accent/30 text-accent rounded-sm">
                        -{product.discountPercentage}%
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-text-secondary leading-relaxed">{product.description}</p>

                  {/* Color */}
                  {product.variants.length > 0 && (() => {
                    const availableColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
                    return availableColors.length > 0 ? (
                      <div className="flex flex-col gap-2">
                        <div className="flex items-center justify-between">
                          <span className="font-heading font-bold text-xs uppercase tracking-wider text-text-secondary">Select Colorway</span>
                          <span className="font-mono text-[10px] text-text-muted uppercase tracking-wider">
                            {availableColors[selectedColorIndex] || '—'}
                          </span>
                        </div>
                        <ColorSwatch
                          colors={availableColors}
                          selected={selectedColorIndex}
                          showLabel
                          onChange={(idx) => {
                            setSelectedColorIndex(idx);
                            // Auto-select first available size for new color
                            const newColor = availableColors[idx];
                            const availableSizesForNewColor = product.variants
                              .filter(v => v.color === newColor && v.stock > 0)
                              .map(v => v.size);
                            if (availableSizesForNewColor.length > 0 && !availableSizesForNewColor.includes(selectedSize)) {
                              setSelectedSize(availableSizesForNewColor[0]);
                            }
                          }}
                        />
                      </div>
                    ) : null;
                  })()}

                  {/* Size */}
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-heading font-bold text-xs uppercase tracking-wider text-text-secondary">Select Size (EU)</span>
                      <button
                        type="button"
                        onClick={() => setIsSizeGuideOpen(true)}
                        className="font-mono text-[10px] uppercase tracking-wider text-accent hover:underline focus:outline-none cursor-pointer"
                      >
                        Sizing Guide
                      </button>
                    </div>
                    {(() => {
                      const availableColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
                      const currentColor = availableColors[selectedColorIndex];
                      
                      // All sizes that exist for this color
                      const variantsForColor = product.variants.filter(v => v.color === currentColor);
                      
                      const sizesToShow = variantsForColor.length > 0 
                        ? [...new Set(variantsForColor.map(v => v.size).filter(Boolean))]
                        : product.variants.length > 0 
                          ? [...new Set(product.variants.map(v => v.size).filter(Boolean))]
                          : ['XS', 'S', 'M', 'L', 'XL'];
                          
                      const disabledSizes = variantsForColor
                        .filter(v => v.stock === 0)
                        .map(v => v.size);

                      return (
                        <SizeSelector
                          sizes={sizesToShow}
                          selected={selectedSize}
                          onChange={setSelectedSize}
                          disabledSizes={disabledSizes}
                        />
                      );
                    })()}
                  </div>

                  {/* Live stock indicator for selected variant */}
                  {(() => {
                    const availableColors = [...new Set(product.variants.map(v => v.color).filter(Boolean))];
                    const selectedColor = availableColors[selectedColorIndex];
                    const variant = product.variants.find(
                      v => v.color === selectedColor && v.size === selectedSize
                    ) ?? (product.variants.length === 1 ? product.variants[0] : null);
                    if (!variant) return null;
                    const stock = variant.stock ?? 0;
                    const badgeClass =
                      stock === 0
                        ? 'bg-red-500/10 border-red-500/30 text-red-400'
                        : stock <= 3
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                        : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400';
                    const label =
                      stock === 0
                        ? 'Out of Stock'
                        : stock <= 3
                        ? `Only ${stock} left`
                        : 'In Stock';
                    return (
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-[10px] uppercase tracking-widest w-fit ${badgeClass}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${stock === 0 ? 'bg-red-400' : stock <= 3 ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        {label}
                      </div>
                    );
                  })()}

                  {/* Spec Widgets */}
                  <div className="grid grid-cols-3 gap-3">
                    <SpecWidget label="Tactile Sensitivity" value="9.8" />
                    <SpecWidget label="Fire Pro Level" value="S3" />
                    <SpecWidget label="Grip Index" value="95%" />
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2.5">
                    <Button variant="primary" full leftIcon={<ShoppingCart size={16} />} onClick={handleAddToCart}>
                      Add to Cart
                    </Button>
                    <Button variant="ghost" full leftIcon={<Heart size={16} />}>
                      Add to Wishlist
                    </Button>
                  </div>

                  {/* Trust signals */}
                  <div className="flex flex-col gap-2 pt-2 border-t border-border">
                    {[
                      { icon: <CheckCircle size={13} />, text: 'FIA 8856-2018 Homologated' },
                      { icon: <Truck size={13} />, text: 'Express Overnight Shipping Available' },
                    ].map((s, i) => (
                      <div key={i} className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-muted">
                        <span className="text-emerald-400">{s.icon}</span>
                        {s.text}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tabs section */}
              <div className="border-t border-border pt-10 mb-16">
                <Tabs
                  tabs={[
                    {
                      id: 'specs',
                      label: 'Technical Specs',
                      content: (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 py-6">
                          <div>
                            <h2 className="font-heading font-black text-2xl uppercase italic tracking-tight text-white mb-4">
                              Engineered for the Limit
                            </h2>
                            <p className="text-sm text-text-muted leading-relaxed mb-6">
                              Constructed with double-layered Nomex® and integrated silicone grip palm inserts. Unparalleled tactile feedback with the highest levels of thermal protection.
                            </p>
                            {specRows.map((row) => (
                              <div key={row.label} className="flex justify-between py-3 border-b border-border">
                                <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">{row.label}</span>
                                <span className="text-xs text-text-secondary">{row.value}</span>
                              </div>
                            ))}
                          </div>
                          <div className="bg-surface-2 border border-border rounded-sm p-6 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                              <span className="font-heading font-bold text-sm uppercase tracking-wider text-white">Pit Lane Ready</span>
                              <span className="text-accent font-bold text-lg">✕</span>
                            </div>
                            <p className="text-xs text-text-muted leading-relaxed">
                              Every pair undergoes stress-testing mimicking 24-hour endurance conditions. Pre-curved fingers reduce fatigue during high-G maneuvers.
                            </p>
                            <div className="mt-auto">
                              <div className="h-1.5 bg-border-2 rounded-sm overflow-hidden mb-1">
                                <div className="w-[78%] h-full bg-accent rounded-sm" />
                              </div>
                              <div className="font-mono text-[9px] uppercase tracking-widest text-text-dim text-right">Durability Index 78%</div>
                            </div>
                          </div>
                        </div>
                      ),
                    },
                    {
                      id: 'material',
                      label: 'Material Science',
                      content: <p className="text-sm text-text-muted py-6">Material science content coming soon.</p>,
                    },
                    {
                      id: 'care',
                      label: 'Care Instructions',
                      content: <p className="text-sm text-text-muted py-6">Care instructions coming soon.</p>,
                    },
                  ]}
                />
              </div>

              {/* Related Products */}
              {related.length > 0 && (
                <div className="mb-16">
                  <SectionHeader title="Related Gear" description="From the same team collection" />
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {related.map((p) => (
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
                        badgeVariant="accent"
                        onClick={() => navigate(`/product/${p._id}`)}
                        onAddToCart={(id) => {
                          addItem({
                            id: p._id,
                            productId: p._id,
                            name: p.productName,
                            price: `$${p.price.toFixed(2)}`,
                            image: (() => { const img = p.images[0]; return img && (img.startsWith('http') || img.startsWith('/')) ? img : img ? `https://egydev-api.egydev.workers.dev/img/${img}` : ''; })(),
                            quantity: 1,
                          });
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="py-24 text-center font-mono text-text-muted">Product not found</div>
          )}
        </div>
      </main>

      {/* Sizing Guide Bottom Sheet Drawer */}
      {isSizeGuideOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-50 transition-opacity duration-300 animate-fadeIn"
          onClick={() => setIsSizeGuideOpen(false)}
        />
      )}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-[#0c0c0e] border-t border-border/80 rounded-t-2xl z-[100] max-w-lg mx-auto w-full p-6 transition-all duration-300 ease-out shadow-2xl flex flex-col gap-6 transform ${
          isSizeGuideOpen ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
        style={{ height: 'auto', maxHeight: '90vh' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/40 pb-3">
          <div className="flex items-center gap-2">
            <span className="w-3 h-0.5 bg-accent" />
            <span className="font-heading font-black text-lg uppercase tracking-tight text-white">Sizing Guide</span>
          </div>
          <button
            onClick={() => setIsSizeGuideOpen(false)}
            className="text-text-muted hover:text-white transition-colors duration-150 text-xl font-bold font-mono px-2 py-1 cursor-pointer"
            aria-label="Close sizing guide"
          >
            ✕
          </button>
        </div>

        {/* Body Content */}
        <div className="flex flex-col gap-6 overflow-y-auto pb-4 items-center justify-center">
          {/* T-Shirt SVG Diagram */}
          <div className="relative flex justify-center items-center w-full py-4 bg-black/40 rounded-lg border border-border/20">
            <svg viewBox="0 0 200 220" className="w-48 h-48 text-white" fill="none" stroke="currentColor" strokeWidth="1.5">
              {/* Collar outer */}
              <path d="M 70,30 C 70,55 130,55 130,30" />
              {/* Collar inner */}
              <path d="M 73,30 C 73,50 127,50 127,30" strokeWidth="0.8" opacity="0.6" />
              
              {/* Main T-Shirt Body Outline */}
              <path d="
                M 70,30 
                L 35,45 
                L 15,80 
                L 40,95 
                L 55,85 
                L 55,160 
                L 145,160 
                L 145,85 
                L 160,95 
                L 185,80 
                L 150,45 
                L 130,30 
                Z
              " strokeLinejoin="round" />

              {/* Double stitching on bottom hem */}
              <line x1="55" y1="154" x2="145" y2="154" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />
              <line x1="55" y1="156" x2="145" y2="156" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />

              {/* Double stitching on left sleeve */}
              <line x1="18" y1="77" x2="38" y2="89" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />
              <line x1="20" y1="75" x2="40" y2="87" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />

              {/* Double stitching on right sleeve */}
              <line x1="182" y1="77" x2="162" y2="89" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />
              <line x1="180" y1="75" x2="160" y2="87" strokeWidth="0.8" strokeDasharray="2,2" opacity="0.8" />
            </svg>
          </div>

          {/* Sizing Table */}
          <div className="w-full border border-white/20 rounded-xl overflow-hidden bg-black font-sans shadow-lg">
            <table className="w-full text-center border-collapse text-white">
              <thead>
                <tr className="border-b border-white/20 bg-white/5">
                  <th className="py-3 font-heading font-black text-xs uppercase tracking-wider border-r border-white/20 w-1/3">Size</th>
                  <th className="py-3 font-heading font-black text-xs uppercase tracking-wider border-r border-white/20 w-1/3">Length</th>
                  <th className="py-3 font-heading font-black text-xs uppercase tracking-wider w-1/3">Width</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-white/20 font-mono text-sm font-bold">
                  <td className="py-3 border-r border-white/20">S/M</td>
                  <td className="py-3 border-r border-white/20 text-text-secondary">58 cm</td>
                  <td className="py-3 text-text-secondary">56 cm</td>
                </tr>
                <tr className="border-b border-white/20 font-mono text-sm font-bold">
                  <td className="py-3 border-r border-white/20">M/L</td>
                  <td className="py-3 border-r border-white/20 text-text-secondary">66 cm</td>
                  <td className="py-3 text-text-secondary">54 cm</td>
                </tr>
                <tr className="font-mono text-sm font-bold">
                  <td className="py-3 border-r border-white/20">L/XL</td>
                  <td className="py-3 border-r border-white/20 text-text-secondary">71 cm</td>
                  <td className="py-3 text-text-secondary">57 cm</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductDetailPage;
