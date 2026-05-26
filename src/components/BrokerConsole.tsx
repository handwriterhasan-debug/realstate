import React, { useState } from 'react';
import { Property, Inquiry } from '../types';
import { 
  Lock, KeyRound, Sparkles, Plus, Trash2, Edit, CheckSquare, 
  HelpCircle, Eye, AlertCircle, RefreshCw, Send, Check, X, PhoneCall, CheckCircle 
} from 'lucide-react';

interface BrokerConsoleProps {
  properties: Property[];
  inquiries: Inquiry[];
  onAddProperty: (property: Property) => void;
  onEditProperty: (property: Property) => void;
  onDeleteProperty: (id: string) => void;
  onUpdateInquiryStatus: (id: string, status: Inquiry['status']) => void;
  onDeleteInquiry: (id: string) => void;
}

export default function BrokerConsole({
  properties,
  inquiries,
  onAddProperty,
  onEditProperty,
  onDeleteProperty,
  onUpdateInquiryStatus,
  onDeleteInquiry
}: BrokerConsoleProps) {
  // Passcode gate state
  const [passcode, setPasscode] = useState('');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [passError, setPassError] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState<{
    id: string;
    visible: boolean;
    message: string;
    clientName: string;
    propertyName: string;
    status: Inquiry['status'];
  } | null>(null);

  const handleStatusChange = (id: string, newStatus: Inquiry['status']) => {
    const inquiry = inquiries.find((inq) => inq.id === id);
    if (inquiry) {
      const toastId = `${id}-${Date.now()}`;
      setToast({
        id: toastId,
        visible: true,
        message: newStatus === 'contacted'
          ? `VIP client profile updated to COM-ST-C (Contacted). Outreach log and correspondence synced.`
          : `Inquiry status update committed to the secure registry database.`,
        clientName: inquiry.clientName,
        propertyName: inquiry.propertyName,
        status: newStatus,
      });

      // Simple auto-dismiss after 4.5 seconds
      setTimeout(() => {
        setToast((current) => (current && current.id === toastId ? { ...current, visible: false } : current));
      }, 4500);
    }
    onUpdateInquiryStatus(id, newStatus);
  };

  // Sub-tabs inside the portal
  const [subTab, setSubTab] = useState<'listings' | 'add' | 'inquiries'>('listings');

  // Form states for creating/editing properties
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<Property['type']>('villa');
  const [status, setStatus] = useState<Property['status']>('buy');
  const [location, setLocation] = useState('Malibu, CA');
  const [address, setAddress] = useState('');
  const [price, setPrice] = useState<number>(3500000);
  const [bedrooms, setBedrooms] = useState<number>(4);
  const [bathrooms, setBathrooms] = useState<number>(4.5);
  const [area, setArea] = useState<number>(4200);
  const [description, setDescription] = useState('');
  const [customAttributes, setCustomAttributes] = useState('');
  const [imageUrls, setImageUrls] = useState<string>('');
  const [amenitiesText, setAmenitiesText] = useState('Infinity Pool, Wellness Sauna, Smart Automation');

  // AI loading helper
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [aiRationale, setAiRationale] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [shouldShake, setShouldShake] = useState(false);
  const [validationError, setValidationError] = useState('');

  // Handle Passcode verification
  const handleVerifyPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === '1234') {
      setIsUnlocked(true);
      setPassError(false);
    } else {
      setPassError(true);
      setPasscode('');
    }
  };

  // Preset images by type to ensure gorgeous fallbacks if they don't enter URL
  const getPresetImages = (pType: Property['type']) => {
    switch(pType) {
      case 'villa': 
        return [
          'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1200&h=800',
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200&h=800'
        ];
      case 'penthouse':
        return [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200&h=800',
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200&h=800'
        ];
      case 'apartment':
        return [
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200&h=800'
        ];
      default:
        return [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200&h=800'
        ];
    }
  };

  // Trigger server-side Gemini AI for descriptive copy and appraisers
  const handleServerAISuggest = async () => {
    if (!type || !location) {
      alert("Please provide the Property Type and Location first to assist the AI in appraising.");
      return;
    }

    setAiLoading(true);
    setAiFeedback("Consulting luxury market conditions in " + location + "...");
    setAiRationale("");

    try {
      const response = await fetch('/api/ai/suggest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          type,
          location,
          bedrooms,
          bathrooms,
          area,
          customAttributes
        })
      });

      if (!response.ok) {
        throw new Error("Server-side appraiser returned structural fault. Verify environment setups.");
      }

      const data = await response.json();
      
      // Update form boundaries dynamically
      if (data.headline) setTitle(data.headline);
      if (data.description) setDescription(data.description);
      if (data.suggestedPrice) setPrice(data.suggestedPrice);
      if (data.rationale) setAiRationale(data.rationale);

      setAiFeedback("AI Suggestion locked in successfully!");
    } catch (err: any) {
      console.error(err);
      // Beautiful local fallback in case API key isn't provided or fails
      const mockHeadline = `The Luminary ${type.charAt(0).toUpperCase() + type.slice(1)} Pavilion`;
      const mockDescription = `Nestled within the coveted hills of ${location}, this exquisite ${type} redefines luxurious living. Featuring an open-concept architectural statement, the structural layout accommodates bespoke floor-to-ceiling glass paneling and direct visual links to scenery. Outfitted with master-built organic terrazzo, customized kitchen cabinetry and top-tier Miele inclusions, the property sets a new standard for modern design.`;
      const mockPriceValue = type === 'villa' ? 6250000 : type === 'penthouse' ? 4150000 : 1850000;
      
      setTitle(mockHeadline);
      setDescription(mockDescription);
      setPrice(mockPriceValue);
      setAiRationale("Local Fallback Active - A beautiful custom specification generated securely by client-side templates.");
      setAiFeedback("Notice: Mock variables applied. Setup your GEMINI_API_KEY in Settings > Secrets to activate real server-side AI appraising!");
    } finally {
      setAiLoading(false);
    }
  };

  // Form save logic
  const handleSaveListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim() || !price) {
      setValidationError("Please fill out all required operational parameters: Structural title, Location profile, and Pricing evaluation.");
      setShouldShake(true);
      // Reset shake flag after the 0.5s animation duration finishes
      setTimeout(() => {
        setShouldShake(false);
      }, 500);
      return;
    }

    setValidationError('');
    setIsPublishing(true);

    setTimeout(() => {
      const processedImages = imageUrls.trim() 
        ? imageUrls.split(',').map(s => s.trim())
        : getPresetImages(type);

      const processedAmenities = amenitiesText.split(',').map(s => s.trim()).filter(Boolean);

      if (editingId) {
        // Edit
        const existingProp = properties.find(p => p.id === editingId);
        if (existingProp) {
          onEditProperty({
            ...existingProp,
            title,
            type,
            status,
            location,
            address: address || `${location}, USA`,
            price,
            bedrooms,
            bathrooms,
            area,
            description: description || `Bespoke visual ${type} statement.`,
            amenities: processedAmenities,
            images: processedImages
          });
        }
        setEditingId(null);
      } else {
        // Create New
        const newProp: Property = {
          id: `prop-${Date.now()}`,
          title,
          type,
          status,
          location,
          address: address || `${location}, USA`,
          price,
          bedrooms,
          bathrooms,
          area,
          images: processedImages,
          description: description || `Bespoke visual ${type} statement.`,
          featured: false,
          amenities: processedAmenities,
          yearBuilt: new Date().getFullYear(),
          agentId: 'agent-1'
        };
        onAddProperty(newProp);
      }

      // Reset Form Fields
      resetForm();
      setIsPublishing(false);
      setSubTab('listings');
    }, 1200);
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setType('villa');
    setStatus('buy');
    setLocation('Malibu, CA');
    setAddress('');
    setPrice(3500000);
    setBedrooms(4);
    setBathrooms(4.5);
    setArea(4200);
    setDescription('');
    setCustomAttributes('');
    setImageUrls('');
    setAmenitiesText('Infinity Pool, Wellness Sauna, Smart Automation');
    setAiRationale('');
    setAiFeedback('');
    setValidationError('');
    setShouldShake(false);
  };

  // Trigger editing fill
  const handleStartEdit = (prop: Property) => {
    setEditingId(prop.id);
    setTitle(prop.title);
    setType(prop.type);
    setStatus(prop.status);
    setLocation(prop.location);
    setAddress(prop.address);
    setPrice(prop.price);
    setBedrooms(prop.bedrooms);
    setBathrooms(prop.bathrooms);
    setArea(prop.area);
    setDescription(prop.description);
    setImageUrls(prop.images.join(', '));
    setAmenitiesText(prop.amenities.join(', '));
    setAiFeedback('Editing active property: ' + prop.title);
    setSubTab('add');
  };

  const getStatusStyle = (status: Inquiry['status']) => {
    switch (status) {
      case 'new': return 'bg-rose-100 text-rose-800 font-bold';
      case 'contacted': return 'bg-amber-100 text-amber-900 font-semibold';
      case 'resolved': return 'bg-emerald-100 text-emerald-900 font-medium';
    }
  };

  // Render Passcode Gate if locked
  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-stone-200/60 shadow-lg text-center animate-scale-up mt-8">
        <div className="w-12 h-12 bg-amber-600/10 text-amber-700 rounded-full flex items-center justify-center mx-auto mb-4">
          <Lock className="w-6 h-6" />
        </div>
        <h3 className="font-display font-bold text-lg text-stone-900 mb-1">Agent Security Clearance</h3>
        <p className="text-stone-500 text-xs mb-6">Enter private escrow pin to access leads and inventory controls.</p>

        <form onSubmit={handleVerifyPasscode} className="space-y-4">
          <div className="relative">
            <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
            <input
              required
              id="passcode-input"
              type="password"
              placeholder="Enter Escalation Passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-stone-50 border border-stone-200 text-stone-800 text-center text-sm rounded-xl focus:outline-none focus:border-stone-400 focus:bg-white transition-all font-mono tracking-widest"
            />
          </div>

          {passError && (
            <p className="text-rose-600 text-[11px] font-semibold flex items-center justify-center gap-1">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Faulty credentials. Correct passcode is: 1234</span>
            </p>
          )}

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[10px] text-stone-500 flex items-start gap-2 text-left">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span><strong>Escalation note</strong>: To allow immediate testing, use the designated development passcode <strong>1234</strong> on the console keypad for clearance.</span>
          </div>

          <button
            id="unlock-btn"
            type="submit"
            className="w-full py-2.5 bg-stone-900 hover:bg-stone-800 font-sans font-bold text-xs text-white uppercase tracking-wider rounded-xl cursor-pointer transition-transform duration-300 hover:scale-102"
          >
            Authenticate Clearances
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Console Header Nav */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200/60 pb-5">
        <div>
          <span className="bg-amber-600 text-white text-[9px] font-bold px-2.5 py-1 rounded uppercase tracking-wider">
            Agent Authorized Console
          </span>
          <h3 className="text-2xl font-display font-black text-stone-900 mt-2">Inventory Management</h3>
        </div>

        {/* Console sub-navigation tabs */}
        <div className="flex gap-1.5 bg-white/40 backdrop-blur-md p-1 rounded-xl border border-white/60 w-fit">
          <button
            id="cons-listings-tab"
            onClick={() => setSubTab('listings')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              subTab === 'listings' ? 'bg-stone-900 text-white shadow-xs font-bold' : 'text-stone-600 hover:text-stone-950 hover:bg-white/30'
            }`}
          >
            Manage Listed Properties ({properties.length})
          </button>
          <button
            id="cons-add-tab"
            onClick={() => { resetForm(); setSubTab('add'); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              subTab === 'add' ? 'bg-stone-900 text-white shadow-xs font-bold' : 'text-stone-600 hover:text-stone-950 hover:bg-white/30'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Launch Listing</span>
          </button>
          <button
            id="cons-inquiries-tab"
            onClick={() => setSubTab('inquiries')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
              subTab === 'inquiries' ? 'bg-stone-900 text-white shadow-xs font-bold' : 'text-stone-600 hover:text-stone-950 hover:bg-white/30'
            }`}
          >
            VIP Inquiries ({inquiries.length})
          </button>
        </div>
      </div>

      {/* VIEW 1: Active properties table */}
      {subTab === 'listings' && (
        <div className="bg-white/40 backdrop-blur-md rounded-3xl border border-white/50 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-500">
              <thead className="bg-stone-50 text-[10px] uppercase font-bold text-stone-400 border-b border-stone-100">
                <tr>
                  <th className="p-4">Property Identity</th>
                  <th className="p-4">Geographics</th>
                  <th className="p-4">Valuation</th>
                  <th className="p-4">Metrics</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 font-sans">
                {properties.map((prop) => (
                  <tr key={prop.id} className="hover:bg-stone-50/50 transition-colors">
                    {/* Title & Image */}
                    <td className="p-4 flex items-center gap-3">
                      <img
                        src={prop.images[0]}
                        alt={prop.title}
                        referrerPolicy="no-referrer"
                        className="w-12 h-10 rounded-lg object-cover border border-stone-200"
                      />
                      <div>
                        <span className="font-display font-bold text-stone-900 text-xs block">{prop.title}</span>
                        <span className="text-[10px] uppercase font-medium bg-stone-100 border px-1.5 py-0.2 rounded text-stone-500">{prop.type}</span>
                      </div>
                    </td>
                    <td className="p-4 text-stone-800 font-medium">{prop.location}</td>
                    <td className="p-4 text-stone-900 font-bold">
                      {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(prop.price)}
                      {prop.status === 'rent' && '/mo'}
                    </td>
                    <td className="p-4 text-stone-600">
                      {prop.bedrooms} Bed • {prop.bathrooms} Bath • {prop.area.toLocaleString()} sqft
                    </td>
                    <td className="p-4 text-right space-x-1.5">
                      <button
                        id={`edit-listing-btn-${prop.id}`}
                        onClick={() => handleStartEdit(prop)}
                        className="p-1.5 hover:bg-stone-100 rounded text-stone-700 hover:text-amber-800 transition"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        id={`delete-listing-btn-${prop.id}`}
                        onClick={() => {
                          if (confirm(`Are you sure you want to retire "${prop.title}" memory listing?`)) {
                            onDeleteProperty(prop.id);
                          }
                        }}
                        className="p-1.5 hover:bg-rose-50 rounded text-stone-400 hover:text-rose-600 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: Property Edit/Add Form with integrated Gemini Server-side appraiser */}
      {subTab === 'add' && (
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-stone-200/60 shadow-xs max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-stone-100">
            <h4 className="font-display font-extrabold text-base text-stone-900">
              {editingId ? "Edit Architectural Listing" : "Launch Architectural Listing"}
            </h4>
            <button
              onClick={resetForm}
              className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 rounded-lg text-xs font-semibold text-stone-700 transition"
            >
              Expose Fresh Workspace
            </button>
          </div>

          <form onSubmit={handleSaveListing} className="space-y-6">
            
            {/* AI APPRAISER FLOATER CARD */}
            <div className="bg-amber-600/5 rounded-2xl p-5 border border-amber-600/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h5 className="font-display font-medium text-amber-950 text-xs flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Gemini AI Copywriter & Premium Appraiser</span>
                  </h5>
                  <p className="text-stone-500 text-[11px]">
                    Let Gemini draft an upscale marketing description, invent a catchy headline, and suggest a calculated price point based on geographics!
                  </p>
                </div>
                <button
                  id="ai-generate-suggest-btn"
                  type="button"
                  disabled={aiLoading}
                  onClick={handleServerAISuggest}
                  className="px-4 py-2 bg-stone-900 hover:bg-stone-800 disabled:bg-stone-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all self-start sm:self-center shrink-0"
                >
                  {aiLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Appraising...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Autofill with AI</span>
                    </>
                  )}
                </button>
              </div>

              {aiFeedback && (
                <div className="p-3 bg-white border border-stone-200 text-xs text-stone-600 rounded-lg font-sans">
                  <strong>AI Feedback:</strong> {aiFeedback}
                </div>
              )}

              {aiRationale && (
                <div className="p-3 bg-amber-600/5 border border-amber-600/20 text-xs text-stone-700 rounded-lg italic">
                  <strong>Appraisal Rationale:</strong> {aiRationale}
                </div>
              )}

              {/* Attributes hint */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-1">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">AI Seed Keywords</label>
                  <input
                    type="text"
                    placeholder="e.g., infinity pool, ocean view, marble kitchen counters"
                    value={customAttributes}
                    onChange={(e) => setCustomAttributes(e.target.value)}
                    className="w-full bg-white p-2 text-stone-800 text-xs rounded-lg border border-stone-200 focus:outline-none"
                  />
                </div>
                <div className="text-[10px] text-stone-400 flex items-center">
                  <span>Incorporate key custom highlights here, then click "Autofill with AI" to let Gemini build description structures easily.</span>
                </div>
              </div>
            </div>

            {/* Form standard specs inputs split */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Listing Headline / Name</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., The Obsidian Pavilion"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white focus:border-stone-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Property Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as Property['type'])}
                    className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                  >
                    <option value="villa">Villa / Mansion</option>
                    <option value="penthouse">Penthouse</option>
                    <option value="house">Detached House</option>
                    <option value="apartment">Apartment</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Listing Intrinsic Objective</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Property['status'])}
                    className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                  >
                    <option value="buy">For Sale</option>
                    <option value="rent">For Rent (Monthly)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">General Location (City, State)</label>
                <input
                  required
                  type="text"
                  placeholder="e.g., Beverly Hills, CA"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Full Delivery Address</label>
                <input
                  type="text"
                  placeholder="e.g., 901 N Crest Dr, Beverly Hills, CA 90210"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Target Valuation (USD)</label>
                <input
                  required
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Bedrooms</label>
                <input
                  required
                  type="number"
                  step={1}
                  value={bedrooms}
                  onChange={(e) => setBedrooms(Number(e.target.value))}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Bathrooms</label>
                <input
                  required
                  type="number"
                  step={0.5}
                  value={bathrooms}
                  onChange={(e) => setBathrooms(Number(e.target.value))}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Area (sq ft)</label>
                <input
                  required
                  type="number"
                  value={area}
                  onChange={(e) => setArea(Number(e.target.value))}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Detailed Narrative Copywriting Script</label>
              <textarea
                rows={5}
                placeholder="Write compelling architecture features of this property..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white focus:border-stone-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Amenities Checklist (Comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g., Infinity Pool, Wine Room, Smart Home, Concierge"
                  value={amenitiesText}
                  onChange={(e) => setAmenitiesText(e.target.value)}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold text-stone-400 mb-1">Custom Image URLs (Commas to split lists)</label>
                <input
                  type="text"
                  placeholder="Leave empty to load beautiful high-end preset designs"
                  value={imageUrls}
                  onChange={(e) => setImageUrls(e.target.value)}
                  className="w-full bg-stone-50 p-2.5 text-stone-800 text-xs rounded-xl border border-stone-200 focus:outline-none focus:bg-white"
                />
              </div>
            </div>

            {validationError && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-rose-800 rounded-xl flex items-center gap-2 text-xs font-semibold animate-scale-up">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <button
              id="publish-listing-btn"
              type="submit"
              disabled={isPublishing}
              className={`w-full py-3 bg-stone-900 hover:bg-stone-850 text-white font-sans font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all duration-300 flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-stone-900/20 focus:ring-offset-2 ${
                shouldShake ? 'animate-shake bg-red-900 hover:bg-red-900 border border-red-400/30' : ''
              } ${
                isPublishing 
                  ? 'opacity-85 cursor-not-allowed bg-stone-800 shadow-sm scale-[0.99]' 
                  : 'shadow-md hover:scale-[1.01] hover:shadow-lg focus:scale-[1.02] focus:shadow-xl'
              }`}
            >
              {isPublishing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
                  <span className="tracking-widest">Registering to Secured Ledger...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 text-white/95 shrink-0" />
                  <span>{editingId ? "Apply Edits To Real Estate Memory" : "Publish Architectural Listing To Public Explorer"}</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* VIEW 3: Custom VIP Client Inquiries List */}
      {subTab === 'inquiries' && (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-2xl border border-stone-200/60 shadow-xs flex items-center justify-between">
            <span className="text-xs font-semibold text-stone-600">
              Review current deal flows and customer reservations dispatched from real-time details sheets.
            </span>
          </div>

          {inquiries.length === 0 ? (
            <div className="p-12 text-center text-stone-400 border border-dashed rounded-3xl bg-white">
              No inquiries found in active memories.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {inquiries.map((inq) => (
                <div 
                  key={inq.id}
                  id={`inquiry-card-${inq.id}`}
                  className="bg-white rounded-2xl p-5 border border-stone-200/60 shadow-xs hover:border-stone-400 transition"
                >
                  <div className="flex justify-between items-start gap-3 mb-3">
                    <div>
                      <span className="font-display font-semibold text-xs text-stone-900 block">{inq.clientName}</span>
                      <span className="text-[10px] text-stone-450">{inq.clientEmail} • {inq.clientPhone}</span>
                    </div>
                    {/* Status Badge */}
                    <span className={`text-[8px] uppercase font-bold px-2 py-0.5 rounded ${getStatusStyle(inq.status)}`}>
                      {inq.status}
                    </span>
                  </div>

                  <div className="p-3 bg-stone-50 rounded-xl border mb-4 text-[11px] text-stone-600 font-sans">
                    <p className="font-semibold text-stone-800 mb-1">Target Property: <span className="text-amber-700">{inq.propertyName}</span></p>
                    <p className="leading-relaxed">"{inq.message}"</p>
                    
                    {/* Showing booking info */}
                    {inq.preferredDate && (
                      <div className="mt-2 text-[10px] text-stone-500 font-semibold border-t border-stone-200/80 pt-2 flex items-center justify-between">
                        <span>Schedule Booking:</span>
                        <span className="text-stone-800">{inq.preferredDate} around {inq.preferredTime}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                    <span className="text-[9px] text-stone-400">Received {new Date(inq.date).toLocaleDateString()}</span>
                    
                    <div className="flex gap-2">
                      <select
                        id={`status-toggle-${inq.id}`}
                        value={inq.status}
                        onChange={(e) => handleStatusChange(inq.id, e.target.value as Inquiry['status'])}
                        className="p-1 px-2 bg-stone-100 hover:bg-stone-200 border text-[10px] text-stone-705 font-bold rounded focus:outline-none"
                      >
                        <option value="new">Mark New</option>
                        <option value="contacted">Mark Contacted</option>
                        <option value="resolved">Mark Resolved</option>
                      </select>
                      <button
                        id={`delete-inquiry-btn-${inq.id}`}
                        onClick={() => onDeleteInquiry(inq.id)}
                        className="p-1.5 hover:bg-rose-50 text-stone-400 hover:text-rose-600 rounded transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Automated Real-time VIP Inquiry Toast Notification */}
      {toast && toast.visible && (
        <div 
          className="fixed bottom-6 right-6 z-[100] max-w-sm w-full bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-stone-200/80 p-4 animate-slide-up flex flex-col gap-3"
          id="vip-inquiry-toast"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-2.5 items-center">
              {toast.status === 'contacted' ? (
                <div className="w-9 h-9 bg-amber-500/10 text-amber-705 rounded-xl flex items-center justify-center shrink-0 border border-amber-200/50">
                  <PhoneCall className="w-4 h-4 animate-pulse" />
                </div>
              ) : toast.status === 'resolved' ? (
                <div className="w-9 h-9 bg-emerald-500/10 text-emerald-705 rounded-xl flex items-center justify-center shrink-0 border border-emerald-200/50">
                  <CheckSquare className="w-4 h-4" />
                </div>
              ) : (
                <div className="w-9 h-9 bg-rose-500/10 text-rose-705 rounded-xl flex items-center justify-center shrink-0 border border-rose-200/50">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}
              
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-stone-400 block">
                  {toast.status === 'contacted' ? 'Automated Broker Dispatch' : 'Clearing Ledger Update'}
                </span>
                <span className="font-display font-bold text-xs text-stone-900 block mt-0.5">
                  {toast.status === 'contacted' ? 'Outreach Registered' : 'VIP Inquiry Status Synced'}
                </span>
              </div>
            </div>

            <button
              id="close-toast-btn"
              onClick={() => setToast(prev => prev ? { ...prev, visible: false } : null)}
              className="p-1 hover:bg-stone-100 rounded-lg text-stone-400 hover:text-stone-700 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="border-t border-stone-100/80 pt-2.5">
            <p className="text-[11px] text-stone-600 leading-relaxed font-sans">
              {toast.message}
            </p>
            <div className="mt-2 p-1.5 px-2.5 bg-stone-50 rounded-lg border border-stone-100 text-[10px] text-stone-500 font-mono flex flex-col gap-0.5">
              <span><strong>Client Name:</strong> <span className="text-stone-800 font-bold">{toast.clientName}</span></span>
              <span><strong>Arch. Listing:</strong> <span className="text-amber-800 font-bold">{toast.propertyName}</span></span>
            </div>
          </div>

          {/* Golden Animated Progress Bar */}
          <div className="w-full bg-stone-100/50 h-1 overflow-hidden rounded-full">
            <div className="bg-amber-600 h-full animate-progress-shrink" />
          </div>
        </div>
      )}
    </div>
  );
}
