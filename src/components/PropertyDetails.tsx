import React, { useState } from 'react';
import { Property, Agent, Inquiry } from '../types';
import { 
  X, Bed, Bath, Move, Calendar, Shield, MapPin, 
  DollarSign, Sparkles, Send, Mail, Phone, Landmark 
} from 'lucide-react';
import InteractiveBlueprint from './InteractiveBlueprint';

interface PropertyDetailsProps {
  property: Property;
  agent: Agent;
  onClose: () => void;
  onSubmitInquiry: (inquiry: Omit<Inquiry, 'id' | 'date' | 'status'>) => void;
  onJumpToMortgage: (price: number) => void;
}

export default function PropertyDetails({ 
  property, 
  agent, 
  onClose, 
  onSubmitInquiry,
  onJumpToMortgage 
}: PropertyDetailsProps) {
  // Form submission state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState(`Hello, I would like to request further information regarding "${property.title}". Please advise on next steps.`);
  const [inquiryType, setInquiryType] = useState<'showing' | 'offer' | 'question'>('question');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const formatPrice = (price: number, status: string) => {
    const formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(price);
    return status === 'rent' ? `${formatted}/mo` : formatted;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !phone) {
      alert("Please provide your name, email, and phone number to route your inquiry.");
      return;
    }

    setIsSubmitting(true);
    // Simulate API delay
    setTimeout(() => {
      onSubmitInquiry({
        propertyId: property.id,
        propertyName: property.title,
        clientName: name,
        clientEmail: email,
        clientPhone: phone,
        message,
        type: inquiryType,
        preferredDate: inquiryType === 'showing' ? preferredDate : undefined,
        preferredTime: inquiryType === 'showing' ? preferredTime : undefined,
      });
      setIsSubmitting(false);
      setIsSuccess(true);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-md p-4 overflow-y-auto animate-fade-in animate-once">
      <div 
        id="property-detail-modal"
        className="relative bg-stone-50 w-full max-w-5xl rounded-3xl overflow-hidden shadow-2xl border border-stone-200 flex flex-col md:flex-row max-h-[92vh]"
      >
        {/* Close Button Top Right */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 z-10 w-10 h-10 rounded-full bg-stone-900/80 hover:bg-stone-900 text-white flex items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-105 shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Images & Core Metadata Scrollable */}
        <div className="w-full md:w-3/5 overflow-y-auto max-h-[50vh] md:max-h-[92vh] border-b md:border-b-0 md:border-r border-stone-200/80 p-6">
          
          {/* Photos Grid Scroll */}
          <div className="grid grid-cols-1 gap-3 mb-6">
            <img
              src={property.images[0]}
              alt={property.title}
              referrerPolicy="no-referrer"
              className="w-full h-80 object-cover rounded-2xl border border-stone-200 shadow-sm"
            />
            {property.images.length > 1 && (
              <div className="grid grid-cols-2 gap-3">
                {property.images.slice(1).map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${property.title} detailed-${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-44 object-cover rounded-xl border border-stone-200"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Headline Specs & Title */}
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="bg-stone-900 text-white text-[9px] font-sans font-bold tracking-widest uppercase px-3 py-1 rounded">
                For {property.status === 'buy' ? 'Sale' : 'Rent'}
              </span>
              <span className="bg-amber-600/10 text-amber-900 text-[10px] font-semibold px-2.5 py-1 rounded">
                Built {property.yearBuilt}
              </span>
              <span className="bg-stone-100 border border-stone-200 text-stone-700 text-[10px] font-semibold px-2.5 py-1 rounded flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-stone-500" />
                Vanguard Guarded
              </span>
            </div>

            <h2 className="text-3xl font-display font-bold tracking-tight text-stone-900 mb-2">
              {property.title}
            </h2>
            <div className="flex items-center gap-1.5 text-stone-500 text-sm">
              <MapPin className="w-4 h-4 text-stone-400" />
              <span>{property.address}</span>
            </div>
          </div>

          {/* Quick Specs Indicator Row */}
          <div className="grid grid-cols-3 gap-4 border-y border-stone-200/80 py-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-700">
                <Bed className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-stone-400 font-medium">Bedrooms</span>
                <span className="font-semibold text-sm text-stone-800">{property.bedrooms} Beds</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-700">
                <Bath className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-stone-400 font-medium">Bathrooms</span>
                <span className="font-semibold text-sm text-stone-800">{property.bathrooms} Baths</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-700">
                <Move className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-xs text-stone-400 font-medium">Total Area</span>
                <span className="font-semibold text-sm text-stone-800">{property.area.toLocaleString()} sqft</span>
              </div>
            </div>
          </div>

          {/* Narrative description */}
          <div className="mb-6">
            <h3 className="font-display font-bold text-base text-stone-900 mb-2">Architectural Statement</h3>
            <p className="text-stone-600 text-sm leading-relaxed whitespace-pre-line">
              {property.description}
            </p>
          </div>

          {/* Interactive Architectural Blueprint Cabinet */}
          <div className="mb-6">
            <h3 className="font-display font-bold text-base text-stone-900 mb-3">Architectural Blueprint Studio</h3>
            <InteractiveBlueprint property={property} />
          </div>

          {/* Premium Amenities Checklist */}
          <div className="mb-6">
            <h3 className="font-display font-bold text-base text-stone-900 mb-3 block">Premium Inclusions</h3>
            <div className="grid grid-cols-2 gap-2">
              {property.amenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-2 text-stone-700 text-xs py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                  <span className="font-medium">{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Fast Mortgage Shortcut */}
          <div className="p-4 bg-amber-600/5 rounded-2xl border border-amber-600/15 flex items-center justify-between gap-4">
            <div>
              <span className="font-display font-bold text-stone-800 text-xs block">Estimate Monthly Cost</span>
              <p className="text-stone-500 text-[10px]">Compute financing with local interest rates</p>
            </div>
            <button
              onClick={() => {
                onJumpToMortgage(property.price);
                onClose();
              }}
              className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-transform duration-300 hover:scale-102"
            >
              <Landmark className="w-3.5 h-3.5" />
              <span>Finance Tools</span>
            </button>
          </div>

        </div>

        {/* Right Side: Agent Card & Contact Lead form */}
        <div className="w-full md:w-2/5 p-6 bg-white flex flex-col justify-between overflow-y-auto max-h-[42vh] md:max-h-[92vh]">
          <div>
            <span className="font-mono text-[9px] tracking-widest text-stone-400 uppercase block mb-3">
              ASSIGNE ADVISOR
            </span>

            {/* Agent Detail Profile card */}
            <div className="flex items-center gap-4 bg-stone-50 p-4 rounded-2xl border border-stone-200/60 mb-6">
              <img
                src={agent.avatar}
                alt={agent.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border-2 border-amber-600/20"
              />
              <div className="flex-1">
                <h4 className="font-display font-bold text-sm text-stone-900">{agent.name}</h4>
                <p className="text-amber-700 text-[10px] font-semibold tracking-wide uppercase">{agent.role}</p>
                <div className="flex gap-2.5 mt-2.5 text-stone-500">
                  <a href={`mailto:${agent.email}`} className="hover:text-stone-900 transition-colors">
                    <Mail className="w-3.5 h-3.5" />
                  </a>
                  <a href={`tel:${agent.phone}`} className="hover:text-stone-900 transition-colors">
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Interactive VIP Proposal lead form */}
            <div className="border border-stone-100 bg-stone-50/50 p-5 rounded-2xl">
              <h4 className="font-display font-bold text-sm text-stone-900 mb-1 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Submit VIP Proposal</span>
              </h4>
              <p className="text-[11px] text-stone-500 mb-4 font-sans">
                Schedule luxury tour slots or submit directly to agent cabinet.
              </p>

              {isSuccess ? (
                <div className="p-4 bg-amber-600/10 text-stone-800 rounded-xl border border-amber-600/20 text-xs text-center animate-scale-up">
                  <p className="font-bold text-emerald-800 mb-1">Inquiry Dispatched Successfully!</p>
                  <p className="text-[11px] leading-relaxed">
                    Your request was routed directly to <strong>{agent.name}</strong>. An advisor has been notified and will verify slots within 2 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-3.5">
                  {/* Inquiry Type tabs */}
                  <div className="grid grid-cols-3 gap-1 bg-stone-100 p-0.5 rounded-lg text-[10px] font-bold">
                    {(['question', 'showing', 'offer'] as const).map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setInquiryType(type)}
                        className={`py-1.5 rounded-md capitalize transition-all ${
                          inquiryType === type 
                            ? 'bg-stone-900 text-white shadow-xs' 
                            : 'text-stone-500 hover:text-stone-800'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {/* Input stack */}
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Your Full Name</label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., Katherine Pierce"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-stone-100 p-2 text-stone-800 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-stone-400 focus:bg-white transit-transform duration-200"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Email Address</label>
                      <input
                        required
                        type="email"
                        placeholder="you@domain.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-stone-100 p-2 text-stone-800 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-stone-400 focus:bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Phone Number</label>
                      <input
                        required
                        type="tel"
                        placeholder="+1 (555) 000-0000"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full bg-stone-100 p-2 text-stone-800 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-stone-400 focus:bg-white"
                      />
                    </div>
                  </div>

                  {/* Showing details fields */}
                  {inquiryType === 'showing' && (
                    <div className="grid grid-cols-2 gap-2 p-3 bg-white border border-stone-200 rounded-xl">
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-stone-400 mb-1">Preferred Date</label>
                        <input
                          required
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="w-full text-xs text-stone-800 bg-stone-100 p-1.5 focus:outline-none rounded"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] uppercase font-bold text-stone-400 mb-1">Time Slot</label>
                        <select
                          required
                          value={preferredTime}
                          onChange={(e) => setPreferredTime(e.target.value)}
                          className="w-full text-xs text-stone-800 bg-stone-100 p-1.5 focus:outline-none rounded"
                        >
                          <option value="">Select slot</option>
                          <option value="09:00 AM">09:00 AM Morning</option>
                          <option value="11:30 AM">11:30 AM Morning</option>
                          <option value="02:00 PM">02:00 PM Afternoon</option>
                          <option value="04:30 PM">04:30 PM Sunset</option>
                        </select>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Your Narrative Message</label>
                    <textarea
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-stone-100 p-2 text-stone-800 text-xs rounded-lg border border-stone-200 focus:outline-none focus:border-stone-400 focus:bg-white resize-none"
                    />
                  </div>

                  <button
                    id="submit-lead-btn"
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-500 font-sans font-bold text-xs text-white uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{isSubmitting ? 'Routing VIP Dispatch...' : 'Dispatched VIP Lead'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-stone-200 text-center">
            <p className="text-[10px] text-stone-400 tracking-wide block">
              AURA VANGUARD • CONFIDENTIAL LUXURY SERVICES
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
