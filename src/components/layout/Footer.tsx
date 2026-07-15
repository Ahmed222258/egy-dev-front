import React from 'react';
import { Globe, Share2, Video } from 'lucide-react';

interface FooterColumn {
  title: string;
  links: Array<{ label: string; href?: string }>;
}

interface FooterProps {
  brandName?: string;
  tagline?: string;
  columns?: FooterColumn[];
  copyright?: string;
  metaText?: string;
  metaAccent?: string;
}

const defaultColumns: FooterColumn[] = [
  {
    title: 'Technical',
    links: [
      { label: 'Technical Specs', href: '#' },
      { label: 'Sizing Guides', href: '#' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Shipping & Returns', href: '#' },
      { label: 'Contact Us', href: '#' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Use', href: '#' },
    ],
  },
];

const Footer: React.FC<FooterProps> = ({
  brandName = 'DRIFT_EGY',
  tagline = 'Engineered for the asphalt. High-performance racing gear for those who live on the redline.',
  columns = defaultColumns,
  copyright = `© ${new Date().getFullYear()} DRIFT_EGY Performance. All rights reserved.`,
  metaText = 'Designed for Speed',
  metaAccent = 'Pole Position Only',
}) => (
  <footer className="bg-surface border-t border-border py-16 px-0 mb-0">
    <div className="max-w-[1280px] mx-auto px-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-8 pb-10 border-b border-border">
        {/* Brand */}
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <img src="/Logo.png" alt="DRIFT_EGY Logo" className="h-10 w-auto object-contain" />
            <div className="font-heading font-black text-xl tracking-wider text-white uppercase">{brandName}</div>
          </div>
          <p className="text-xs text-text-muted leading-relaxed max-w-[280px] mb-5">{tagline}</p>
          <div className="flex gap-2">
            {[Globe, Share2, Video].map((Icon, i) => (
              <a className="flex items-center justify-center w-8.5 h-8.5 border border-border-2 rounded text-text-muted hover:text-white hover:border-text-muted transition-colors duration-150" href="#" aria-label="Social link" key={i}>
                <Icon size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Columns */}
        {columns.map((col) => (
          <div key={col.title}>
            <div className="font-heading font-bold text-[11px] tracking-widest uppercase text-text-muted mb-4">{col.title}</div>
            <nav className="flex flex-col gap-3">
              {col.links.map((link) => (
                <a key={link.label} href={link.href ?? '#'} className="text-sm text-text-secondary hover:text-accent transition-colors duration-150">
                  {link.label}
                </a>
              ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6">
        <span className="text-[11px] text-text-dim uppercase tracking-wider">{copyright}</span>
        <div className="text-[11px] text-text-dim uppercase tracking-wider flex gap-4">
          {metaText} · <span className="text-accent font-semibold">{metaAccent}</span>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
