import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// ─── HeroSection ─────────────────────────────────────────────────────────────
interface HeroAction {
  label: string;
  href?: string;
  variant?: 'primary' | 'ghost';
}

interface HeroSectionProps {
  eyebrow?: string;
  heading: React.ReactNode;
  description?: string;
  actions?: HeroAction[];
  image?: string;
  imageAlt?: string;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  eyebrow,
  heading,
  description,
  actions = [],
  image,
  imageAlt = '',
}) => (
  <section className="relative min-h-[80vh] flex items-center overflow-hidden bg-bg">
    {/* Background grid pattern */}
    <div className="absolute inset-0 opacity-[0.04]" style={{
      backgroundImage: 'linear-gradient(rgba(232,0,13,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(232,0,13,0.5) 1px, transparent 1px)',
      backgroundSize: '80px 80px',
    }} aria-hidden />
    {/* Red accent glow */}
    <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl" aria-hidden />

    <div className="relative z-10 w-full max-w-[1280px] mx-auto px-8 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      {/* Content */}
      <div className="flex flex-col gap-6">
        {eyebrow && (
          <div className="flex items-center gap-3">
            <span className="w-8 h-0.5 bg-accent" />
            <span className="font-mono text-[11px] uppercase tracking-widest text-accent">{eyebrow}</span>
          </div>
        )}
        <h1 className="font-heading font-black text-6xl md:text-7xl lg:text-8xl uppercase leading-none tracking-tight text-white [&>em]:text-accent [&>em]:not-italic">
          {heading}
        </h1>
        {description && (
          <p className="text-sm text-text-secondary leading-relaxed max-w-lg">{description}</p>
        )}
        {actions.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2">
            {actions.map((a, i) => (
              <a
                key={i}
                href={a.href ?? '#'}
                className={`inline-flex items-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase px-6 py-3 rounded-sm border-[1.5px] transition-all duration-150 ${
                  a.variant === 'ghost'
                    ? 'bg-transparent text-white border-border-2 hover:border-white'
                    : 'bg-accent text-white border-accent hover:bg-accent-hover hover:border-accent-hover hover:shadow-red'
                }`}
              >
                {a.label}
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Image */}
      {image && (
        <div className="relative flex items-center justify-center">
          {/* Black square card background */}
          <div className="relative w-full max-w-[520px] aspect-square bg-black rounded-2xl overflow-hidden flex items-end justify-center shadow-2xl border border-white/5">
            {/* Pink/red radial glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: 'radial-gradient(ellipse 70% 55% at 50% 100%, rgba(232,0,13,0.35) 0%, rgba(255,100,120,0.12) 45%, transparent 75%)',
              }}
            />
            {/* Suit image — fills the card */}
            <img
              className="relative z-10 w-[85%] h-[92%] object-contain object-bottom drop-shadow-2xl"
              src={image}
              alt={imageAlt}
            />
          </div>
        </div>
      )}
    </div>
  </section>
);

// ─── SectionHeader ────────────────────────────────────────────────────────────
interface SectionHeaderProps {
  label?: string;
  title: string;
  description?: string;
  showNav?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  rightContent?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  label,
  title,
  description,
  showNav = false,
  onPrev,
  onNext,
  rightContent,
}) => (
  <div className="flex items-start justify-between gap-4 mb-8">
    <div className="flex flex-col gap-1">
      {label && (
        <div className="flex items-center gap-2">
          <span className="w-5 h-0.5 bg-accent" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent">{label}</span>
        </div>
      )}
      <h2 className="font-heading font-black text-3xl md:text-4xl uppercase tracking-tight text-white">{title}</h2>
      {description && (
        <p className="text-sm text-text-muted mt-1">{description}</p>
      )}
    </div>
    <div className="flex items-center gap-2 shrink-0 mt-2">
      {showNav && (
        <>
          <button
            className="flex items-center justify-center w-9 h-9 border border-border-2 rounded-sm text-text-secondary hover:text-white hover:border-text-secondary transition-all duration-150"
            onClick={onPrev} aria-label="Previous"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            className="flex items-center justify-center w-9 h-9 border border-border-2 rounded-sm text-text-secondary hover:text-white hover:border-text-secondary transition-all duration-150"
            onClick={onNext} aria-label="Next"
          >
            <ChevronRight size={18} />
          </button>
        </>
      )}
      {rightContent}
    </div>
  </div>
);

// ─── TeamSelector ────────────────────────────────────────────────────────────
interface TeamSelectorItem {
  id: string | number;
  name: string;
  logo: string;
}

interface TeamSelectorProps {
  teams: TeamSelectorItem[];
  selected?: string | number;
  onSelect?: (id: string | number) => void;
  seeAllHref?: string;
  seeAllLabel?: string;
}

export const TeamSelector: React.FC<TeamSelectorProps> = ({
  teams,
  selected,
  onSelect,
  seeAllHref = '#',
  seeAllLabel = 'See All →',
}) => (
  <div className="border-y border-border bg-surface/50 py-5">
    <div className="max-w-[1280px] mx-auto px-6 flex items-center gap-6 overflow-x-auto scrollbar-none">
      <span className="font-heading font-bold text-xs tracking-widest uppercase text-text-muted shrink-0 hidden md:block">Shop Your Team</span>
      <div className="flex items-center gap-3 flex-1">
        {teams.map((team) => (
          <button
            key={team.id}
            className={`flex flex-col items-center gap-2 p-2.5 rounded-sm border transition-all duration-200 shrink-0 group ${
              selected === team.id
                ? 'border-accent bg-accent/10'
                : 'border-transparent hover:border-border-2 hover:bg-surface-2'
            }`}
            onClick={() => onSelect?.(team.id)}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center p-1.5 transition-all duration-200 ${
              selected === team.id ? 'bg-surface-2' : 'bg-surface-3 group-hover:bg-surface-2'
            }`}>
              <img src={team.logo} alt={team.name} className="w-full h-full object-contain" />
            </div>
            <span className={`font-heading font-bold text-[9px] uppercase tracking-wider transition-colors duration-150 max-w-[60px] text-center leading-tight ${
              selected === team.id ? 'text-white' : 'text-text-muted group-hover:text-text-secondary'
            }`}>{team.name}</span>
          </button>
        ))}
      </div>
      <a
        className="font-heading font-bold text-[11px] tracking-wider uppercase text-accent hover:text-accent-hover transition-colors duration-150 shrink-0 whitespace-nowrap"
        href={seeAllHref}
      >
        {seeAllLabel}
      </a>
    </div>
  </div>
);

// ─── MaterialsFeature ────────────────────────────────────────────────────────
interface MaterialItem {
  title: string;
  description: string;
}

interface MaterialsFeatureProps {
  heading: string;
  body?: string;
  image?: string;
  imageAlt?: string;
  items?: MaterialItem[];
}

export const MaterialsFeature: React.FC<MaterialsFeatureProps> = ({
  heading,
  body,
  image,
  imageAlt = '',
  items = [],
}) => (
  <section className="py-20 bg-surface-2/30 border-y border-border">
    <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      {image && (
        <div className="relative order-2 lg:order-1">
          <div className="absolute inset-0 rounded-sm bg-accent/5 blur-2xl" />
          <img
            className="relative z-10 w-full h-auto rounded-sm object-cover shadow-xl shadow-black/50"
            src={image}
            alt={imageAlt}
          />
        </div>
      )}
      <div className="order-1 lg:order-2 flex flex-col gap-6">
        <h2 className="font-heading font-black text-4xl md:text-5xl uppercase leading-tight text-white whitespace-pre-line tracking-tight">
          {heading}
        </h2>
        {body && <p className="text-sm text-text-secondary leading-relaxed">{body}</p>}
        <ul className="flex flex-col gap-5 mt-2">
          {items.map((item, i) => (
            <li key={i} className="flex gap-4 items-start">
              <div className="shrink-0 w-8 h-8 rounded-sm bg-accent/10 border border-accent/30 flex items-center justify-center font-heading font-black text-accent text-sm">
                {i + 1}
              </div>
              <div className="flex flex-col gap-1">
                <strong className="font-heading font-bold text-sm uppercase tracking-wider text-white">{item.title}</strong>
                <span className="text-xs text-text-muted leading-relaxed">{item.description}</span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

// ─── NewsletterBanner ─────────────────────────────────────────────────────────
interface NewsletterBannerProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  placeholder?: string;
  buttonLabel?: string;
  onSubmit?: (email: string) => void;
}

export const NewsletterBanner: React.FC<NewsletterBannerProps> = ({
  eyebrow = 'Technical Gear',
  title = 'Secure Pole Position',
  description = 'Get exclusive access to new launches and professional race papers.',
  placeholder = 'Enter Racing License Email',
  buttonLabel = 'Subscribe',
  onSubmit,
}) => {
  const [email, setEmail] = React.useState('');
  return (
    <section className="relative py-20 bg-bg overflow-hidden">
      {/* Decorative shape */}
      <div className="absolute -top-40 right-0 w-96 h-96 rounded-full bg-accent/8 blur-3xl" aria-hidden />
      <div className="relative z-10 max-w-[1280px] mx-auto px-6 flex flex-col items-center text-center gap-6">
        {eyebrow && (
          <span className="font-mono text-[10px] tracking-widest uppercase text-accent">{eyebrow}</span>
        )}
        <h2 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">{title}</h2>
        <p className="text-sm text-text-secondary max-w-lg leading-relaxed">{description}</p>
        <form
          className="flex w-full max-w-md overflow-hidden rounded-sm border border-border focus-within:border-border-2 transition-colors duration-150"
          onSubmit={(e) => { e.preventDefault(); onSubmit?.(email); }}
        >
          <input
            className="flex-1 px-4 py-3 bg-surface-2 text-sm text-text-secondary placeholder:text-text-dim placeholder:text-[11px] placeholder:uppercase placeholder:tracking-wider font-mono"
            type="email"
            placeholder={placeholder}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-label="Email address"
          />
          <button
            type="submit"
            className="px-6 bg-accent text-white font-heading font-bold text-[13px] uppercase tracking-widest hover:bg-accent-hover transition-colors duration-150 shrink-0"
          >
            {buttonLabel}
          </button>
        </form>
      </div>
    </section>
  );
};

// ─── InfoStrip ────────────────────────────────────────────────────────────────
interface InfoItem {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface InfoStripProps {
  items: InfoItem[];
}

export const InfoStrip: React.FC<InfoStripProps> = ({ items }) => (
  <div className="max-w-[1280px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-4 py-8">
    {items.map((item, i) => (
      <div className="flex items-start gap-3 p-4 bg-surface border border-border rounded-sm" key={i}>
        <div className="text-accent shrink-0">{item.icon}</div>
        <div>
          <div className="font-heading font-bold text-xs uppercase tracking-wider text-white mb-0.5">{item.title}</div>
          <div className="text-[11px] text-text-muted leading-relaxed">{item.description}</div>
        </div>
      </div>
    ))}
  </div>
);

// ─── Breadcrumb ───────────────────────────────────────────────────────────────
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => (
  <nav className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest" aria-label="Breadcrumb">
    {items.map((item, i) => (
      <React.Fragment key={i}>
        {i > 0 && <span className="text-text-dim">/</span>}
        <span className={i === items.length - 1 ? 'text-text-secondary' : 'text-text-dim hover:text-text-secondary transition-colors'}>{item.label}</span>
      </React.Fragment>
    ))}
  </nav>
);

// ─── PageHeader ───────────────────────────────────────────────────────────────
interface PageHeaderProps {
  breadcrumb?: BreadcrumbItem[];
  title: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({ breadcrumb, title }) => (
  <div className="py-8 border-b border-border">
    <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-3">
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">{title}</h1>
    </div>
  </div>
);

// ─── Tabs ─────────────────────────────────────────────────────────────────────
interface TabItem {
  id: string;
  label: string;
  content: React.ReactNode;
}

interface TabsProps {
  tabs: TabItem[];
  defaultTab?: string;
}

export const Tabs: React.FC<TabsProps> = ({ tabs, defaultTab }) => {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  const current = tabs.find((t) => t.id === active);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex border-b border-border" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={active === tab.id}
            className={`px-5 py-3 font-heading font-bold text-xs tracking-widest uppercase transition-all duration-150 border-b-2 -mb-px ${
              active === tab.id
                ? 'border-accent text-white'
                : 'border-transparent text-text-muted hover:text-text-secondary'
            }`}
            onClick={() => setActive(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">{current?.content}</div>
    </div>
  );
};

// ─── TabFilter ────────────────────────────────────────────────────────────────
interface TabFilterProps {
  options: string[];
  selected?: string;
  onChange?: (option: string) => void;
}

export const TabFilter: React.FC<TabFilterProps> = ({ options, selected, onChange }) => (
  <div className="flex flex-wrap gap-1.5">
    {options.map((opt) => (
      <button
        key={opt}
        className={`font-heading font-bold text-[11px] tracking-widest uppercase px-3.5 py-1.5 rounded-sm border transition-all duration-150 ${
          selected === opt
            ? 'bg-accent border-accent text-white'
            : 'bg-transparent border-border-2 text-text-muted hover:border-text-secondary hover:text-white'
        }`}
        onClick={() => onChange?.(opt)}
      >
        {opt}
      </button>
    ))}
  </div>
);

// ─── ProductImageGallery ──────────────────────────────────────────────────────
interface ProductImageGalleryProps {
  images: string[];
  badge?: string;
  altPrefix?: string;
  /** When set, auto-jumps to the first image whose filename contains this color */
  selectedColor?: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  badge,
  altPrefix = 'Product',
  selectedColor,
}) => {
  const [selected, setSelected] = useState(0);

  // Auto-jump to colour-matched image when colour selection changes
  React.useEffect(() => {
    if (!selectedColor || images.length === 0) return;
    const lc = selectedColor.toLowerCase();
    const matchIdx = images.findIndex((img) =>
      img.toLowerCase().includes(lc)
    );
    if (matchIdx !== -1) setSelected(matchIdx);
  }, [selectedColor, images]);

  return (
    <div className="flex flex-col gap-3">
      {/* Main image */}
      <div className="relative aspect-square bg-surface-2 rounded-sm overflow-hidden border border-border group">
        <img
          key={selected}
          className="w-full h-full object-cover transition-all duration-400 ease-in-out"
          src={images[selected]}
          alt={`${altPrefix} view ${selected + 1}`}
        />
        {badge && (
          <div className="absolute top-3 left-3">
            <span className="inline-flex items-center font-heading font-black text-[9px] tracking-widest uppercase px-2.5 py-1 rounded-sm border bg-accent text-white border-accent">
              {badge}
            </span>
          </div>
        )}
        {/* Image counter */}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 font-mono text-[9px] tracking-widest text-text-muted bg-black/60 backdrop-blur-sm px-2 py-1 rounded-sm border border-border">
            {selected + 1} / {images.length}
          </div>
        )}
        {/* Nav arrows for large galleries */}
        {images.length > 1 && (
          <>
            <button
              className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/50 backdrop-blur-sm border border-border rounded-sm text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/80"
              onClick={() => setSelected((s) => (s - 1 + images.length) % images.length)}
              aria-label="Previous image"
            >
              ‹
            </button>
            <button
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-black/50 backdrop-blur-sm border border-border rounded-sm text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-black/80"
              onClick={() => setSelected((s) => (s + 1) % images.length)}
              aria-label="Next image"
            >
              ›
            </button>
          </>
        )}
        {/* Corner brackets */}
        <div className="absolute top-2 right-2 w-5 h-5 border-t border-r border-accent/50" />
        <div className="absolute bottom-2 left-2 w-5 h-5 border-b border-l border-accent/50" />
      </div>
      {/* Thumbnails */}
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {images.map((img, i) => {
            const isColorMatch =
              selectedColor &&
              img.toLowerCase().includes(selectedColor.toLowerCase());
            return (
              <div
                key={i}
                className={`w-16 h-16 shrink-0 rounded-sm overflow-hidden cursor-pointer border-2 transition-all duration-150 ${
                  selected === i
                    ? 'border-accent'
                    : isColorMatch
                    ? 'border-accent/40 opacity-80 hover:border-accent'
                    : 'border-border hover:border-border-2'
                }`}
                onClick={() => setSelected(i)}
              >
                <img
                  src={img}
                  alt={`${altPrefix} thumbnail ${i + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// ─── PolePositionPanel ────────────────────────────────────────────────────────
interface PolePositionPanelProps {
  title?: string;
  description?: string;
  stats?: Array<{ label: string; value: number; displayValue?: string }>;
}

export const PolePositionPanel: React.FC<PolePositionPanelProps> = ({
  title = 'Pole Position Precision',
  description,
  stats = [],
}) => (
  <div className="bg-surface-2 border border-border rounded-sm p-6 flex flex-col gap-4">
    <h3 className="font-heading font-bold text-base uppercase tracking-wider text-white">{title}</h3>
    {description && <p className="text-xs text-text-muted">{description}</p>}
    {stats.map((s, i) => (
      <div key={i} className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[9px] tracking-widest uppercase text-text-muted">{s.label}</span>
          <span className="font-mono text-xs text-text-secondary">{s.displayValue ?? `${s.value}%`}</span>
        </div>
        <div className="h-1 bg-border-2 rounded-sm overflow-hidden">
          <div className="h-full bg-accent rounded-sm transition-all duration-1000" style={{ width: `${s.value}%` }} />
        </div>
      </div>
    ))}
  </div>
);

// ─── CategoryHero ─────────────────────────────────────────────────────────────
interface CategoryHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  filterOptions?: string[];
  selectedFilter?: string;
  onFilterChange?: (opt: string) => void;
  rightContent?: React.ReactNode;
}

export const CategoryHero: React.FC<CategoryHeroProps> = ({
  eyebrow,
  title,
  description,
  filterOptions = [],
  selectedFilter,
  onFilterChange,
  rightContent,
}) => (
  <div className="py-8 border-b border-border">
    <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-4">
      {eyebrow && (
        <div className="flex items-center gap-2">
          <span className="w-5 h-0.5 bg-accent" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-accent">{eyebrow}</span>
        </div>
      )}
      <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">{title}</h1>
      {description && <p className="text-sm text-text-muted max-w-xl leading-relaxed">{description}</p>}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
        {filterOptions.length > 0 && (
          <TabFilter
            options={filterOptions}
            selected={selectedFilter}
            onChange={onFilterChange}
          />
        )}
        {rightContent}
      </div>
    </div>
  </div>
);
