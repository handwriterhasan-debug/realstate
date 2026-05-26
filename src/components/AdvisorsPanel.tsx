import { Agent } from '../types';
import { Mail, Phone, Award, BarChart3, TrendingUp, ShieldCheck, Star } from 'lucide-react';

interface AdvisorsPanelProps {
  agents: Agent[];
}

export default function AdvisorsPanel({ agents }: AdvisorsPanelProps) {
  // Stats Showcase
  const stats = [
    { label: 'Total Sales Volume (2025)', value: '$542M+', icon: Award },
    { label: 'Avg. Days on Luxury Market', value: '18 Days', icon: BarChart3 },
    { label: 'Active VIP Buyers Base', value: '1,200+', icon: TrendingUp },
    { label: 'Client Trust Rating', value: '4.98/5.0', icon: Star },
  ];

  const highlights = [
    {
      title: 'Bespoke Curatorship',
      description: 'We do not simply aggregate. We curate. Each structure represented in our portfolio undergoes rigorous architectural, visual, and physical diagnostics to assure ultimate merit.'
    },
    {
      title: 'Discreet Global Networks',
      description: 'Our transactions are completed primarily off-market. We sync private sellers with selected global funds, family offices, and verified collectors with absolute confidentiality.'
    },
    {
      title: 'Next-Gen Visual Strategy',
      description: 'Our proprietary marketing strategies incorporate cinematic short tours, spatial projection, and detailed appraiser appraisals that outline real estate asset potential.'
    }
  ];

  return (
    <div className="space-y-12 animate-slide-up">
      {/* 1. Track Record Statistics Deck */}
      <section className="bg-stone-900 text-white rounded-3xl p-8 md:p-12 border border-stone-800 shadow-xl relative overflow-hidden">
        {/* Absolute design accents */}
        <div className="absolute right-0 top-0 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative max-w-4xl">
          <span className="font-mono text-xs text-amber-500 uppercase tracking-[0.2em] block mb-2">
            VANGUARD TRACK RECORD
          </span>
          <h2 className="text-3xl md:text-5xl font-display font-light tracking-tight mb-4 text-stone-50">
            Pioneering the Future of <br />
            <span className="font-semibold text-amber-500">Elite Residential Architecture</span>
          </h2>
          <p className="text-stone-400 text-xs md:text-sm max-w-2xl leading-relaxed mb-10">
            Aura Estates handles some of the world’s most distinctive properties. Through architectural curatorship, targeted strategic placements, and absolute client discretion, we guarantee outstanding results.
          </p>
        </div>

        {/* Dynamic Metric Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 relative pt-8 border-t border-stone-800">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="space-y-2">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-amber-500" />
                  <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">{stat.label}</span>
                </div>
                <p className="text-2xl md:text-4xl font-display font-bold text-white tracking-tight">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 2. Elite Advisors List */}
      <section className="space-y-6">
        <div>
          <span className="font-mono text-[10px] text-stone-400 font-bold uppercase tracking-widest block">
            THE STRATEGISTS
          </span>
          <h3 className="text-2xl font-display font-bold text-stone-900 mt-1">
            Meet Our Principal Advisors
          </h3>
          <p className="text-stone-500 text-xs max-w-xl">
            A boutique counsel of dedicated brokers representing over $1.2B in collaborative career transactions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {agents.map((agent) => (
            <div 
              key={agent.id}
              className="bg-white rounded-2xl p-6 border border-stone-200/60 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col items-center text-center group"
            >
              {/* Profile Photo */}
              <div className="relative mb-4">
                <img
                  src={agent.avatar}
                  alt={agent.name}
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover border-4 border-stone-50 group-hover:border-stone-950/10 transition-colors duration-300 shadow-sm"
                />
                <span className="absolute bottom-1 right-1 bg-stone-900 border border-white text-[9px] text-white w-5 h-5 flex items-center justify-center rounded-full font-bold">
                  {agent.listingsCount}
                </span>
              </div>

              {/* Identity */}
              <h4 className="font-display font-bold text-base text-stone-900 group-hover:text-amber-700 transition-colors">
                {agent.name}
              </h4>
              <p className="text-stone-400 text-xs font-semibold uppercase tracking-wider mb-4">
                {agent.role}
              </p>

              {/* Bio snippet */}
              <p className="text-stone-500 text-xs leading-relaxed mb-6 px-2">
                Specializing in luxury portfolios, providing custom market guidance and absolute private representation to premium home purchasers.
              </p>

              {/* Contact Buttons */}
              <div className="flex items-center gap-2.5 pt-4 border-t border-stone-100 w-full justify-center">
                <a 
                  href={`mailto:${agent.email}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-100 hover:bg-stone-900 hover:text-white rounded-lg text-xs font-semibold text-stone-700 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
                <a 
                  href={`tel:${agent.phone}`}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-stone-50 hover:bg-stone-150 rounded-lg text-xs font-semibold text-stone-600 border border-stone-200"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Our Luxury Philosophy */}
      <section className="bg-white border border-stone-200/60 rounded-3xl p-8 md:p-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <span className="font-mono text-[10px] text-stone-400 font-bold uppercase tracking-widest block mb-1">
              OUR STANDARDS
            </span>
            <h3 className="text-2xl font-display font-extrabold text-stone-900 tracking-tight mb-4">
              A Singular Standard of Excellence
            </h3>
            <p className="text-stone-600 text-xs leading-relaxed mb-6">
              Aura Estates was formed to address a significant deficit in the modern brokerage market: the absence of refined physical custody and architecture integration. We operate with an uncompromising commitment to premium design and absolute discretion.
            </p>
            <div className="flex items-center gap-3 p-4 bg-stone-50 rounded-xl border border-stone-200">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <span className="text-stone-700 text-xs font-semibold">
                Sellers are fully indemnified under structural vetting guarantees.
              </span>
            </div>
          </div>

          <div className="space-y-6">
            {highlights.map((hlt, idx) => (
              <div key={idx} className="space-y-1">
                <h4 className="font-display font-bold text-sm text-stone-900 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-stone-950" />
                  {hlt.title}
                </h4>
                <p className="text-stone-500 text-xs leading-relaxed pl-4">
                  {hlt.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
