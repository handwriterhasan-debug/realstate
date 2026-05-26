import { useState } from 'react';
import { Property } from '../types';
import { Compass, Sparkles, Check, ArrowRight, ArrowLeft } from 'lucide-react';

interface DreamHomeQuizProps {
  properties: Property[];
  onSelectProperty: (property: Property) => void;
}

export default function DreamHomeQuiz({ properties, onSelectProperty }: DreamHomeQuizProps) {
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<'buy' | 'rent'>('buy');
  const [locationType, setLocationType] = useState<string>('beach'); // beach, urban, desert, alpine
  const [maxBudget, setMaxBudget] = useState<number>(6000000);
  const [stylePreference, setStylePreference] = useState<string>('modern'); // modern, brutalist, mid-century, rustic
  const [householdSize, setHouseholdSize] = useState<number>(3); // 1, 2, 4+

  const [finished, setFinished] = useState(false);
  const [recommendations, setRecommendations] = useState<{ property: Property; score: number; ratio: string }[]>([]);

  const handleNext = () => {
    if (step < 5) {
      setStep((p) => p + 1);
    } else {
      calculateMatches();
      setFinished(true);
    }
  };

  const handlePrev = () => {
    if (step > 1) {
      setStep((p) => p - 1);
    }
  };

  const calculateMatches = () => {
    // Score each property based on proximity to preferences
    const scored = properties.map((prop) => {
      let score = 50; // baseline

      // 1. Goal match (+15 points)
      if (prop.status === goal) {
        score += 15;
      }

      // 2. Budget proximity
      if (prop.price <= maxBudget) {
        score += 15;
      } else {
        const overLimitRatio = (prop.price - maxBudget) / maxBudget;
        score -= Math.min(25, overLimitRatio * 40); // penalize budget overruns
      }

      // 3. Location match (+15 points)
      const locLower = prop.location.toLowerCase();
      if (locationType === 'beach' && (locLower.includes('malibu') || locLower.includes('miami'))) {
        score += 15;
      } else if (locationType === 'urban' && (locLower.includes('manhattan') || locLower.includes('hollywood'))) {
        score += 15;
      } else if (locationType === 'desert' && locLower.includes('springs')) {
        score += 15;
      } else if (locationType === 'alpine' && locLower.includes('aspen')) {
        score += 15;
      }

      // 4. Style and Inclusions match (+15 points)
      const descLower = prop.description.toLowerCase();
      const amenString = prop.amenities.join(' ').toLowerCase();
      if (stylePreference === 'brutalist' && (descLower.includes('brutalism') || descLower.includes('concrete') || descLower.includes('terrazzo'))) {
        score += 15;
      } else if (stylePreference === 'mid-century' && (descLower.includes('mid-century') || descLower.includes('1964') || descLower.includes('vintage'))) {
        score += 15;
      } else if (stylePreference === 'modern' && (descLower.includes('contemporary') || descLower.includes('glass solarium') || descLower.includes('smart'))) {
        score += 15;
      } else if (stylePreference === 'rustic' && (descLower.includes('timber') || descLower.includes('wood') || descLower.includes('alpine'))) {
        score += 15;
      }

      // 5. Size match (Bedrooms)
      if (householdSize === 1 && prop.bedrooms <= 2) {
        score += 10;
      } else if (householdSize === 2 && prop.bedrooms >= 2 && prop.bedrooms <= 4) {
        score += 10;
      } else if (householdSize >= 3 && prop.bedrooms >= 4) {
        score += 10;
      }

      // Cap at 99% to make it feel human
      const finalScore = Math.min(99, Math.max(30, Math.round(score)));

      // Generate logical ratio string
      let ratio = "Suited for deluxe lifestyles";
      if (finalScore >= 90) {
        ratio = "Absolute architectural fit matching your preferred aesthetic.";
      } else if (finalScore >= 75) {
        ratio = "High compatibility profile matching your budget and size metrics.";
      } else {
        ratio = "A beautiful property that features excellent material value.";
      }

      return {
        property: prop,
        score: finalScore,
        ratio
      };
    });

    // Sort by descending score
    const sorted = scored.sort((a, b) => b.score - a.score);
    // Return top 3
    setRecommendations(sorted.slice(0, 3));
  };

  const resetQuiz = () => {
    setStep(1);
    setFinished(false);
    setRecommendations([]);
  };

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-3xl p-6 md:p-10 border border-stone-200/60 shadow-xs animate-slide-up">
      {/* Quiz Title Banner */}
      <div className="flex items-center gap-3 border-b border-stone-100 pb-5 mb-8">
        <div className="w-10 h-10 rounded-full bg-amber-600/10 flex items-center justify-center text-amber-700">
          <Compass className="w-5 h-5 animate-spin-slow" />
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-stone-900 leading-tight">Elite Portfolio Matchmaker</h3>
          <p className="text-stone-400 text-xs">Curate your perfect architectural investment in under 1 minute</p>
        </div>
      </div>

      {!finished ? (
        <div className="space-y-8">
          {/* Progress Indicators */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Diagnostic Step {step} of 5
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <div 
                  key={s} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    s === step ? 'w-6 bg-stone-900' : s < step ? 'w-2 bg-stone-400' : 'w-2 bg-stone-100'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Step 1: Goal */}
          {step === 1 && (
            <div className="space-y-4">
              <h4 className="text-xl font-display font-extrabold text-stone-900">
                What is your primary investment objective?
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  id="quiz-btn-buy"
                  onClick={() => setGoal('buy')}
                  className={`p-6 text-left rounded-2xl border transition-all ${
                    goal === 'buy' 
                      ? 'bg-stone-900 text-white border-stone-900 shadow-md' 
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span className="font-display font-bold block text-sm mb-1">Estate Acquisition (Buy)</span>
                  <span className="text-[11px] opacity-75 leading-relaxed block">Secure long-term freehold property with full land ownership rights.</span>
                </button>
                <button
                  id="quiz-btn-rent"
                  onClick={() => setGoal('rent')}
                  className={`p-6 text-left rounded-2xl border transition-all ${
                    goal === 'rent' 
                      ? 'bg-stone-900 text-white border-stone-900 shadow-md' 
                      : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span className="font-display font-bold block text-sm mb-1">Portfolio Leasing (Rent)</span>
                  <span className="text-[11px] opacity-75 leading-relaxed block">Acquire ultra-premium seasonal leaseholds with full-service hospitality.</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Location Environment */}
          {step === 2 && (
            <div className="space-y-4">
              <h4 className="text-xl font-display font-extrabold text-stone-900">
                Which geographical setting inspires your lifestyle?
              </h4>
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { id: 'beach', label: 'Coastal Beachfront', desc: 'Malibu bluffs & ocean sounds' },
                  { id: 'urban', label: 'Metropolitan Pulse', desc: 'Manhattan Solariums & sunset plaza' },
                  { id: 'desert', label: 'Desert Oasis', desc: 'Palm Springs retro glass luxury' },
                  { id: 'alpine', label: 'Alpine Sanctuary', desc: 'CO timber chalets & ski access' }
                ].map((item) => (
                  <button
                    key={item.id}
                    id={`quiz-location-${item.id}`}
                    onClick={() => setLocationType(item.id)}
                    className={`p-4 text-left rounded-xl border transition-all ${
                      locationType === item.id 
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs' 
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="font-display font-bold block text-xs mb-0.5">{item.label}</span>
                    <span className="text-[10px] opacity-75 leading-tight block">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Maximum Budget */}
          {step === 3 && (
            <div className="space-y-5">
              <h4 className="text-xl font-display font-extrabold text-stone-900">
                What is your target financial ceiling?
              </h4>
              <p className="text-stone-400 text-xs">
                Allocating resources properly streamlines your private appraiser results.
              </p>
              
              <div className="space-y-2">
                <div className="flex justify-between font-display font-extrabold text-lg text-stone-900">
                  <span>Selected Ceiling:</span>
                  <span>{maxBudget === 10000000 ? 'Unlimited' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(maxBudget)}</span>
                </div>
                <input
                  type="range"
                  min={100000}
                  max={10000000}
                  step={100000}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  className="w-full h-1.5 bg-stone-100 rounded-lg appearance-none cursor-pointer accent-stone-900 focus:outline-none"
                />
                <div className="flex justify-between text-[10px] text-stone-400 font-bold">
                  <span>$100K (Rental Range)</span>
                  <span>$3M</span>
                  <span>$6M</span>
                  <span>Unlimited ($10M+)</span>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Design Style Preference */}
          {step === 4 && (
            <div className="space-y-4">
              <h4 className="text-xl font-display font-extrabold text-stone-900">
                Which architectural movement describes your ethos?
              </h4>
              <div className="grid grid-cols-2 gap-3.5">
                {[
                  { id: 'modern', label: 'Contemporary Glassism', desc: 'Vaulted profiles, massive glass solariums' },
                  { id: 'brutalist', label: 'Sculptural brutalism', desc: 'Artisanal slate concrete, hand-cut stone' },
                  { id: 'mid-century', label: 'Mid-Century Modern', desc: 'Original terrazzo, walnut panels, low lines' },
                  { id: 'rustic', label: 'Deluxe Alpine Timber', desc: 'Pre-treated log sanctuaries, double hearths' }
                ].map((item) => (
                  <button
                    key={item.id}
                    id={`quiz-style-${item.id}`}
                    onClick={() => setStylePreference(item.id)}
                    className={`p-4 text-left rounded-xl border transition-all ${
                      stylePreference === item.id 
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs' 
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="font-display font-bold block text-xs mb-0.5">{item.label}</span>
                    <span className="text-[10px] opacity-75 block">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Household details */}
          {step === 5 && (
            <div className="space-y-4">
              <h4 className="text-xl font-display font-extrabold text-stone-900">
                Who will reside in this estate portfolio?
              </h4>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { size: 1, label: 'Single Occupancy', desc: 'Private retreat, compact luxury' },
                  { size: 2, label: 'Dual Living', desc: 'Shared main suites, separate workspaces' },
                  { size: 4, label: 'Multi-Generation', desc: 'Full custom guest quarters & lawns' }
                ].map((item) => (
                  <button
                    key={item.size}
                    id={`quiz-size-${item.size}`}
                    onClick={() => setHouseholdSize(item.size)}
                    className={`p-4 text-left rounded-xl border transition-all flex flex-col justify-between min-h-[120px] ${
                      householdSize === item.size 
                        ? 'bg-stone-900 text-white border-stone-900 shadow-xs' 
                        : 'bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    <span className="font-display font-bold block text-xs mb-1">{item.label}</span>
                    <span className="text-[9px] opacity-75 mt-auto block">{item.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between border-t border-stone-100 pt-6">
            <button
              onClick={handlePrev}
              disabled={step === 1}
              className="px-4 py-2 bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-40"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>
            <button
              id="quiz-next-btn"
              onClick={handleNext}
              className="px-5 py-2.5 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-transform duration-300 hover:scale-102 cursor-pointer"
            >
              <span>{step === 5 ? 'Retrieve Architecture Recommendations' : 'Advance Diagnostic'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        /* Results Recommendation Display */
        <div className="space-y-6 animate-scale-up">
          <div className="text-center space-y-2 mb-8">
            <span className="bg-amber-600/10 text-amber-900 text-[10px] font-bold px-3 py-1.5 rounded-full inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Calculants Verified!</span>
            </span>
            <h4 className="text-2xl font-display font-bold text-stone-900">Your Recommended Inclusions</h4>
            <p className="text-stone-500 text-xs">
              Based on specialized appraisal matrices, these active listings outline ideal visual design options.
            </p>
          </div>

          <div className="space-y-4">
            {recommendations.map((rec) => (
              <div 
                key={rec.property.id}
                id={`rec-item-${rec.property.id}`}
                className="p-5 bg-stone-50 border border-stone-200/80 rounded-2xl flex flex-col md:flex-row gap-5 items-center justify-between hover:border-stone-400 transition-all duration-300 cursor-pointer group"
                onClick={() => onSelectProperty(rec.property)}
              >
                {/* Image & Main Info left */}
                <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-3/4">
                  <img
                    src={rec.property.images[0]}
                    alt={rec.property.title}
                    referrerPolicy="no-referrer"
                    className="w-24 h-20 rounded-xl object-cover border border-stone-200"
                  />
                  <div className="text-center md:text-left space-y-1">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-1.5">
                      <span className="font-display font-semibold text-xs text-stone-900 group-hover:text-amber-700 transition-colors">
                        {rec.property.title}
                      </span>
                      <span className="bg-amber-600 text-white text-[8px] font-bold uppercase rounded-full px-2 py-0.5">
                        {rec.score}% Match
                      </span>
                    </div>
                    <p className="text-stone-400 text-[10px] uppercase tracking-wide">
                      {rec.property.location} • {rec.property.bedrooms} Beds • {rec.property.area.toLocaleString()} sqft
                    </p>
                    <p className="text-stone-500 text-[10px] leading-relaxed italic pr-2">
                      "{rec.ratio}"
                    </p>
                  </div>
                </div>

                {/* Price and CTA right */}
                <div className="w-full md:w-auto flex flex-row md:flex-col items-center justify-between md:text-right gap-1 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-stone-200">
                  <div className="text-left md:text-right">
                    <span className="text-[10px] text-stone-400 block uppercase font-bold">Recommended Valuation</span>
                    <span className="font-display font-extrabold text-base text-stone-900">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(rec.property.price)}
                    </span>
                  </div>
                  <button className="px-3.5 py-1.5 bg-stone-900 group-hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold uppercase tracking-wide transition-colors">
                    Lock In
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-8 border-t border-stone-100">
            <button
              onClick={resetQuiz}
              className="px-5 py-2.5 bg-stone-100 hover:bg-stone-200 border border-stone-200 text-stone-700 rounded-xl text-xs font-bold transition-transform duration-300 hover:scale-102 cursor-pointer"
            >
              Reset Diagnostic Parameters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
