import { useState, useEffect } from 'react';
import { Property, Inquiry, Agent } from './types';
import { INITIAL_PROPERTIES, SYSTEM_AGENTS, INITIAL_INQUIRIES } from './data';
import Header from './components/Header';
import PropertyCard from './components/PropertyCard';
import PropertyDetails from './components/PropertyDetails';
import AdvisorsPanel from './components/AdvisorsPanel';
import MortgageCalculator from './components/MortgageCalculator';
import DreamHomeQuiz from './components/DreamHomeQuiz';
import BrokerConsole from './components/BrokerConsole';
import { Search, SlidersHorizontal, Sparkles, X, Check } from 'lucide-react';

export default function App() {
  // 1. Centralized Persistent States
  const [properties, setProperties] = useState<Property[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  
  // Tab Routing
  const [activeTab, setActiveTab] = useState<string>('explorer');
  
  // Modal Details Router
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  
  // Preloaded Mortgage Calculator Price target
  const [mortgageTargetPrice, setMortgageTargetPrice] = useState<number>(1200000);

  // Initialize data from LocalStorage or fallback preset memories
  useEffect(() => {
    const savedProps = localStorage.getItem('aura_properties_vault');
    if (savedProps) {
      setProperties(JSON.parse(savedProps));
    } else {
      setProperties(INITIAL_PROPERTIES);
      localStorage.setItem('aura_properties_vault', JSON.stringify(INITIAL_PROPERTIES));
    }

    const savedInquiries = localStorage.getItem('aura_inquiries_vault');
    if (savedInquiries) {
      setInquiries(JSON.parse(savedInquiries));
    } else {
      setInquiries(INITIAL_INQUIRIES);
      localStorage.setItem('aura_inquiries_vault', JSON.stringify(INITIAL_INQUIRIES));
    }

    const savedFavs = localStorage.getItem('aura_favorites_vault');
    if (savedFavs) {
      setFavorites(JSON.parse(savedFavs));
    }
  }, []);

  // Write handlers to sync localStorage and state in unison
  const syncProperties = (updated: Property[]) => {
    setProperties(updated);
    localStorage.setItem('aura_properties_vault', JSON.stringify(updated));
  };

  const syncInquiries = (updated: Inquiry[]) => {
    setInquiries(updated);
    localStorage.setItem('aura_inquiries_vault', JSON.stringify(updated));
  };

  const syncFavorites = (updated: string[]) => {
    setFavorites(updated);
    localStorage.setItem('aura_favorites_vault', JSON.stringify(updated));
  };

  // State Modifiers
  const handleAddProperty = (newProp: Property) => {
    syncProperties([newProp, ...properties]);
  };

  const handleEditProperty = (edited: Property) => {
    const updated = properties.map((p) => (p.id === edited.id ? edited : p));
    syncProperties(updated);
  };

  const handleDeleteProperty = (id: string) => {
    const updated = properties.filter((p) => p.id !== id);
    syncProperties(updated);
    // Cleanup favorite index if removed
    if (favorites.includes(id)) {
      syncFavorites(favorites.filter(favId => favId !== id));
    }
  };

  const handleCreateInquiry = (inq: Omit<Inquiry, 'id' | 'date' | 'status'>) => {
    const newInquiry: Inquiry = {
      ...inq,
      id: `inq-${Date.now()}`,
      date: new Date().toISOString(),
      status: 'new',
    };
    syncInquiries([newInquiry, ...inquiries]);
  };

  const handleUpdateInquiryStatus = (id: string, status: Inquiry['status']) => {
    const updated = inquiries.map((inq) => (inq.id === id ? { ...inq, status } : inq));
    syncInquiries(updated);
  };

  const handleDeleteInquiry = (id: string) => {
    const updated = inquiries.filter((inq) => inq.id !== id);
    syncInquiries(updated);
  };

  const handleToggleFavorite = (id: string) => {
    let updated: string[];
    if (favorites.includes(id)) {
      updated = favorites.filter((favId) => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    syncFavorites(updated);
  };

  // 2. Client Filtering Parameters State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterLocation, setFilterLocation] = useState<string>('all');
  const [filterPriceRange, setFilterPriceRange] = useState<string>('all');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Derive unique location categories pre-loaded in memory for filter menus
  const locations = Array.from(new Set(properties.map((p) => p.location)));

  // Perform dynamic in-memory filtering pipeline
  const filteredProperties = properties.filter((prop) => {
    // Search textual query check
    const matchesSearch = 
      prop.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prop.amenities.some(amen => amen.toLowerCase().includes(searchTerm.toLowerCase()));

    // Types match
    const matchesType = filterType === 'all' || prop.type === filterType;

    // Status match (buy/rent)
    const matchesStatus = filterStatus === 'all' || prop.status === filterStatus;

    // Location match
    const matchesLocation = filterLocation === 'all' || prop.location === filterLocation;

    // Price brackets match
    let matchesPrice = true;
    if (filterPriceRange !== 'all') {
      if (filterPriceRange === 'rent') {
        matchesPrice = prop.status === 'rent' && prop.price < 50000;
      } else if (filterPriceRange === 'mid') {
        matchesPrice = prop.status === 'buy' && prop.price < 4000000;
      } else if (filterPriceRange === 'high') {
        matchesPrice = prop.status === 'buy' && prop.price >= 4000000 && prop.price < 7000000;
      } else if (filterPriceRange === 'ultra') {
        matchesPrice = prop.status === 'buy' && prop.price >= 7000000;
      }
    }

    // Favorites filter
    const matchesFavorites = !showFavoritesOnly || favorites.includes(prop.id);

    return matchesSearch && matchesType && matchesStatus && matchesLocation && matchesPrice && matchesFavorites;
  });

  const handleJumpToMortgage = (price: number) => {
    setMortgageTargetPrice(price);
    setActiveTab('mortgage');
    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectQuizProperty = (prop: Property) => {
    setSelectedProperty(prop);
  };

  // Reset filters
  const handleClearFilters = () => {
    setSearchTerm('');
    setFilterType('all');
    setFilterStatus('all');
    setFilterLocation('all');
    setFilterPriceRange('all');
    setShowFavoritesOnly(false);
  };

  return (
    <div className="min-h-screen bg-[#f5f4ef] flex flex-col justify-between relative overflow-hidden">
      {/* Apple-style glowing ambient backdrops */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-[0]" id="ambient-orbs">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-amber-400/5 blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDuration: '12s' }} />
        <div className="absolute bottom-[20%] right-[-10%] w-[55vw] h-[55vw] rounded-full bg-stone-300/15 blur-[130px] mix-blend-darken animate-pulse" style={{ animationDuration: '18s' }} />
        <div className="absolute top-[40%] right-[30%] w-[35vw] h-[35vw] rounded-full bg-amber-200/4 blur-[100px] pointer-events-none" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen justify-between w-full">
        {/* Dynamic Navigation Bar Header */}
        <Header 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          favoritesCount={favorites.length} 
        />

      {/* Main Core View Area Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 md:py-12">
        
        {/* VIEW A: ESTATES EXPLORER PANEL */}
        {activeTab === 'explorer' && (
          <div className="space-y-8 animate-fade-in">
            
            {/* Majestic Hero Brand Landing Segment */}
            <section className="relative rounded-3xl overflow-hidden bg-stone-900 border border-stone-800 text-white p-8 md:p-14 shadow-xl flex flex-col justify-between min-h-[380px]">
              {/* Cinematic Backdrop Image Overlay */}
              <div 
                className="absolute inset-0 bg-cover bg-center mix-blend-overlay opacity-35" 
                style={{ 
                  backgroundImage: `url('https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1920&h=1080')` 
                }}
              />
              {/* Subtle visual gradient safety */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/40 to-transparent pointer-events-none" />

              <div className="relative z-10 max-w-2xl space-y-4">
                <span className="bg-amber-600/20 text-amber-500 text-[10px] font-bold uppercase tracking-[0.2em] px-3.5 py-1.5 rounded-full inline-block">
                  Vanguard Curated Placements
                </span>
                <h1 className="text-4xl md:text-6xl font-display font-light leading-none tracking-tight">
                  Discovering Distinctive <br />
                  <span className="font-extrabold text-white">Architectural Achievements</span>
                </h1>
                <p className="text-stone-300 text-xs md:text-sm leading-relaxed max-w-lg">
                  Aura Estates is a boutique counsel handling high-value freehold acquisitions and leaseholds for discerning collectors across prime global territories.
                </p>
              </div>

              {/* Instant Search Bar on Hero Container */}
              <div className="relative z-10 mt-8 max-w-md bg-white/10 backdrop-blur-md p-1.5 rounded-2xl border border-white/25 flex items-center shadow-lg">
                <Search className="w-4 h-4 text-stone-300 ml-3 shrink-0" />
                <input
                  id="hero-search"
                  type="text"
                  placeholder="Seach locations, design specs, beach bluffs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent border-none text-white placeholder-stone-400 text-xs py-2 px-3 focus:outline-none"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="p-1 hover:bg-white/10 rounded-full text-stone-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </section>

            {/* In-Depth Interactive Faceted Filter Station */}
            <section className="bg-white/30 backdrop-blur-md rounded-2xl p-5 border border-white/55 shadow-xs/70 space-y-4">
              <div className="flex items-center justify-between border-b border-stone-200/40 pb-3">
                <span className="text-xs font-bold text-stone-850 uppercase tracking-widest flex items-center gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-stone-400" />
                  <span>Appraisal Filter Matrix</span>
                </span>
                {(searchTerm || filterType !== 'all' || filterStatus !== 'all' || filterLocation !== 'all' || filterPriceRange !== 'all' || showFavoritesOnly) && (
                  <button
                    id="clear-filters-btn"
                    onClick={handleClearFilters}
                    className="text-[10px] text-amber-900 hover:text-amber-800 font-bold uppercase tracking-wider transition cursor-pointer"
                  >
                    Reset Filter Parameters
                  </button>
                )}
              </div>

              {/* Responsive Selectors Stack */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                
                {/* Select: Property Type */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Arch. Style</label>
                  <select
                    id="filter-type-select"
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full text-xs text-stone-800 font-semibold bg-white/40 backdrop-blur-sm border border-white/65 p-2.5 rounded-xl focus:outline-none focus:bg-white focus:border-stone-400 transition-all cursor-pointer"
                  >
                    <option value="all">All Structures (Glass & Concrete)</option>
                    <option value="villa">Luxury Villa Profiles</option>
                    <option value="penthouse">Solarium Penthouses</option>
                    <option value="house">Detached Houses</option>
                    <option value="apartment">Apartment Pockets</option>
                  </select>
                </div>

                {/* Select: Objective */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Aquisition Term</label>
                  <select
                    id="filter-status-select"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full text-xs text-stone-800 font-semibold bg-white/40 backdrop-blur-sm border border-white/65 p-2.5 rounded-xl focus:outline-none focus:bg-white focus:border-stone-400 transition-all cursor-pointer"
                  >
                    <option value="all">All Objectives</option>
                    <option value="buy">Purchase Freeholds</option>
                    <option value="rent">Lease Seasonal</option>
                  </select>
                </div>

                {/* Select: Location */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Territories</label>
                  <select
                    id="filter-location-select"
                    value={filterLocation}
                    onChange={(e) => setFilterLocation(e.target.value)}
                    className="w-full text-xs text-stone-800 font-semibold bg-white/40 backdrop-blur-sm border border-white/65 p-2.5 rounded-xl focus:outline-none focus:bg-white focus:border-stone-400 transition-all cursor-pointer"
                  >
                    <option value="all">Global Locations</option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Select: Price bracket */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold tracking-wider text-stone-450">Valuation Limit</label>
                  <select
                    id="filter-price-select"
                    value={filterPriceRange}
                    onChange={(e) => setFilterPriceRange(e.target.value)}
                    className="w-full text-xs text-stone-800 font-semibold bg-white/40 backdrop-blur-sm border border-white/65 p-2.5 rounded-xl focus:outline-none focus:bg-white focus:border-stone-400 transition-all cursor-pointer"
                  >
                    <option value="all">Any Financial Standard</option>
                    <option value="rent">Rental scale (&lt; $50K/mo)</option>
                    <option value="mid">Premium (&lt; $4.0M buy)</option>
                    <option value="high">Luxury ($4.0M - $7.0M buy)</option>
                    <option value="ultra">Master-built ($7.0M+ buy)</option>
                  </select>
                </div>

                {/* Toggle: Bookmarks indicator */}
                <div className="col-span-2 sm:col-span-4 lg:col-span-1 flex items-end">
                  <button
                    id="favorites-toggle-btn"
                    onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
                    className={`w-full py-2.5 rounded-xl text-center text-xs font-bold transition flex items-center justify-center gap-1.5 border cursor-pointer ${
                      showFavoritesOnly 
                        ? 'bg-amber-600 border-amber-600 text-white shadow-xs font-bold hover:bg-amber-700' 
                        : 'bg-white/40 backdrop-blur-sm border-white/60 text-stone-600 hover:text-stone-900 hover:bg-white/70'
                    }`}
                  >
                    <span>Flagged Cards ({favorites.length})</span>
                  </button>
                </div>

              </div>
            </section>

            {/* Computed Search Results Heading */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] text-stone-400 font-bold uppercase tracking-widest block">
                Portfolio Manifest ({filteredProperties.length} matches)
              </span>
            </div>

            {/* Main Listings Grid container */}
            {filteredProperties.length === 0 ? (
              <div className="p-16 text-center border border-dashed rounded-3xl bg-white border-stone-300">
                <span className="text-stone-400 block text-xs font-semibold mb-2">No active holdings match your guidelines.</span>
                <button
                  onClick={handleClearFilters}
                  className="px-4 py-2 bg-stone-900 text-white text-[10px] font-bold uppercase rounded-lg"
                >
                  Clear Appraisal Directives
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredProperties.map((prop) => (
                  <PropertyCard
                    key={prop.id}
                    property={prop}
                    isFavorite={favorites.includes(prop.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onViewDetails={(p) => setSelectedProperty(p)}
                  />
                ))}
              </div>
            )}

          </div>
        )}

        {/* VIEW B: INTEGRATED DESIGN QUIZ */}
        {activeTab === 'quiz' && (
          <DreamHomeQuiz 
            properties={properties} 
            onSelectProperty={handleSelectQuizProperty} 
          />
        )}

        {/* VIEW C: FINANCING / MORTGAGE CALCULATOR */}
        {activeTab === 'mortgage' && (
          <MortgageCalculator 
            initialPrice={mortgageTargetPrice} 
          />
        )}

        {/* VIEW D: EXPORTS & ADVISORS BOARD */}
        {activeTab === 'advisors' && (
          <AdvisorsPanel 
            agents={SYSTEM_AGENTS} 
          />
        )}

        {/* VIEW E: BROKER CONSOLE */}
        {activeTab === 'console' && (
          <BrokerConsole
            properties={properties}
            inquiries={inquiries}
            onAddProperty={handleAddProperty}
            onEditProperty={handleEditProperty}
            onDeleteProperty={handleDeleteProperty}
            onUpdateInquiryStatus={handleUpdateInquiryStatus}
            onDeleteInquiry={handleDeleteInquiry}
          />
        )}

      </main>

      {/* 3. Sliding Overlay Modal for detailed item description sheets */}
      {selectedProperty && (
        <PropertyDetails
          property={selectedProperty}
          agent={SYSTEM_AGENTS.find((a) => a.id === selectedProperty.agentId) || SYSTEM_AGENTS[0]}
          onClose={() => setSelectedProperty(null)}
          onSubmitInquiry={handleCreateInquiry}
          onJumpToMortgage={handleJumpToMortgage}
        />
      )}

      {/* Professional Footer Statement */}
      <footer className="w-full bg-stone-900 border-t border-stone-850 py-10 text-white mt-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="text-center sm:text-left">
            <span className="font-display font-bold text-sm tracking-widest text-white">AURA ESTATE PORTFOLIOS</span>
            <p className="text-stone-400 text-[10px] mt-1">© 2026 Aura Vanguard Residential Council. Confidential and Private Advisor Services.</p>
          </div>
          <div className="flex gap-4.5 text-[10px] text-stone-400 font-bold uppercase tracking-wider">
            <span className="hover:text-amber-500 cursor-pointer">Confidentiality Protocol</span>
            <span>•</span>
            <span className="hover:text-amber-500 cursor-pointer">Advisor Standards</span>
            <span>•</span>
            <span className="hover:text-amber-500 cursor-pointer" onClick={() => setActiveTab('console')}>Internal Clearance Portal</span>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
}
