import React from 'react';
import Button from './Button';

interface TeamCardProps {
  name: string;
  sponsor?: string;
  logo: string;
  onViewGear?: () => void;
  href?: string;
}

const TeamCard: React.FC<TeamCardProps> = ({
  name,
  sponsor,
  logo,
  onViewGear,
  href = '#',
}) => (
  <div className="bg-surface border border-border rounded-md overflow-hidden flex flex-col p-4 transition-all duration-300 hover:border-accent hover:-translate-y-1 hover:shadow-lg hover:shadow-black/70 cursor-pointer">
    {sponsor && (
      <div className="flex justify-end mb-3">
        <span className="font-mono text-[9px] tracking-wider text-text-muted uppercase">{sponsor}</span>
      </div>
    )}
    <div className="aspect-square bg-surface-2 rounded-sm flex items-center justify-center overflow-hidden mb-4 p-4">
      <img className="w-4/5 h-4/5 object-contain" src={logo} alt={`${name} logo`} />
    </div>
    <h3 className="font-heading font-black text-lg tracking-wider uppercase text-center mb-4 text-white">{name}</h3>
    <Button variant="primary" full as="a" href={href} onClick={onViewGear}>
      View Gear
    </Button>
  </div>
);

export default TeamCard;
