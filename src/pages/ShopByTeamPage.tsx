import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import TeamCard from '../components/ui/TeamCard';
import { PolePositionPanel } from '../components/sections';
import { api } from '../services/api';

const ShopByTeamPage: React.FC = () => {
  const [dbTeams, setDbTeams] = useState<any[]>([]);

  useEffect(() => {
    api.teams.getAll().then(res => {
      const mappedTeams = res.data.map(t => ({
        id: t._id,
        name: t.teamName,
        sponsor: t.sport || '',
        logo: t.logo ? `/img/${t.logo}` : 'https://placehold.co/200x200?text=Logo'
      }));
      setDbTeams(mappedTeams);
    }).catch(err => console.error('Failed to load teams', err));
  }, []);

  const displayTeams = dbTeams;

  return (
  <div className="min-h-screen bg-bg flex flex-col">
    <Navbar />

    <main className="flex-1">
      <div className="max-w-[1280px] mx-auto px-6">
        {/* Header */}
        <div className="py-10 border-b-[3px] border-accent mb-8">
          <div className="font-mono text-[10px] tracking-widest uppercase text-text-muted mb-2">Technical Gear</div>
          <div className="flex items-center justify-between gap-4">
            <h1 className="font-heading font-black text-5xl md:text-6xl uppercase tracking-tight text-white">
              Shop by Team
            </h1>
            <button className="font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white transition-colors duration-150 flex items-center gap-1.5 shrink-0">
              ⊕ Add Favorites
            </button>
          </div>
        </div>

        {/* Team Grid */}
        <section className="mb-12">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {displayTeams.map((team) => (
              <TeamCard
                key={team.id}
                name={team.name}
                sponsor={team.sponsor}
                logo={team.logo}
                href={`/team/${team.id}`}
              />
            ))}
          </div>
        </section>

        {/* Pole Position Panel */}
        <div className="mb-16">
          <PolePositionPanel
            title="Pole Position Precision"
            description="Every stitch, every seam, and every fiber is engineered for maximum performance. Our team-wear collections are identical to what you see in the garage."
            stats={[
              { label: 'Aerodynamic Rating', value: 98 },
              { label: 'Thermal Regulation', value: 92 },
              { label: 'Impact Resistance', value: 87 },
            ]}
          />
        </div>
      </div>
    </main>

    <Footer />
  </div>
  );
};

export default ShopByTeamPage;
