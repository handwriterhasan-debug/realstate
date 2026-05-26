import { Property, Agent, Inquiry } from './types';

export const SYSTEM_AGENTS: Agent[] = [
  {
    id: 'agent-1',
    name: 'Seraphina Vance',
    role: 'Principal Partner & Luxury Estates',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=300&h=300',
    phone: '+1 (310) 555-0142',
    email: 'seraphina@elitevanguard.com',
    listingsCount: 12
  },
  {
    id: 'agent-2',
    name: 'Marcus Sterling',
    role: 'Managing Director of Listings & Development',
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=300&h=300',
    phone: '+1 (212) 555-0198',
    email: 'm.sterling@elitevanguard.com',
    listingsCount: 9
  },
  {
    id: 'agent-3',
    name: 'Elena Rostova',
    role: 'SVP, Coastal & Penthouse Portfolios',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=300&h=300',
    phone: '+1 (305) 555-0213',
    email: 'elena@elitevanguard.com',
    listingsCount: 15
  }
];

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: 'prop-1',
    title: 'The Obsidian Pavilion',
    price: 8450000,
    type: 'villa',
    status: 'buy',
    location: 'Malibu, CA',
    address: '27042 Pacific Coast Hwy, Malibu, CA 90265',
    bedrooms: 5,
    bathrooms: 6,
    area: 7200,
    images: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'A masterpiece of contemporary architecture on a dramatic Malibu bluff. Crafted as a series of interlocking glass volumes, The Obsidian Pavilion maximizes ocean panoramas from every space. Features hand-cut basalt tiles, custom white-oak millwork, a dramatic floating cantilever stairway, and a 75-foot zero-edge heated infinity pool that merges with the Pacific horizon.',
    featured: true,
    amenities: ['Infinity Pool', 'Home Cinema', 'Smart Automation', 'Wine Lounge', 'Private Path to Beach', 'Wellness Sauna'],
    yearBuilt: 2024,
    agentId: 'agent-3'
  },
  {
    id: 'prop-2',
    title: 'Aero Glass Solarium Penthouse',
    price: 4950000,
    type: 'penthouse',
    status: 'buy',
    location: 'Manhattan, NY',
    address: '77 Mercer St, PH-B, Soho, New York, NY 10012',
    bedrooms: 3,
    bathrooms: 4,
    area: 4100,
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'An architectural penthouse loft nestled atop Mercer Street in the heart of SoHo. This glass solarium features 16-foot vaulted structural ceilings, curated historic wide-plank maple floors, fully custom Gaggenau professional kitchen, and an expansive 1,200 sqft wraparound landscaping deck with full Manhattan skyline direct views.',
    featured: true,
    amenities: ['Private Elevator', 'Solarium', 'Landscaped Terrace', 'Steam Shower', 'Butler Pantry', '24h Concierge'],
    yearBuilt: 2023,
    agentId: 'agent-2'
  },
  {
    id: 'prop-3',
    title: 'Minimalist Monolith Pavilion',
    price: 5200000,
    type: 'house',
    status: 'buy',
    location: 'West Hollywood, CA',
    address: '1432 Sunset Plaza Dr, West Hollywood, CA 90069',
    bedrooms: 4,
    bathrooms: 5,
    area: 5800,
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'Rising like a sculpture on Sunset Plaza, this architectural triumph blends high-contrast brutalism with organic luxury. Impeccably framed sliding glass pockets invite absolute natural light. A state-of-the-art chef’s kitchen features custom imported Italian terrazzo counters and integrated Miele appliances. Includes high-security control center, state-of-the-art automation and stunning canyon views.',
    featured: false,
    amenities: ['Brutalist Architecture', 'Canyon Views', 'Custom Terrazzo', 'Smart Automation', 'Gym & Pilates Hub', 'Solar Outfitting'],
    yearBuilt: 2022,
    agentId: 'agent-1'
  },
  {
    id: 'prop-4',
    title: 'The Cascade Mid-Century Villa',
    price: 3200000,
    type: 'villa',
    status: 'buy',
    location: 'Palm Springs, CA',
    address: '198 Desert Estates Dr, Palm Springs, CA 92262',
    bedrooms: 4,
    bathrooms: 3.5,
    area: 3900,
    images: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'An meticulously restored 1964 mid-century architectural marvel, attributed to local design masters. Designed around an glass-atrium palm garden, the design offers unmatched indoor-outdoor flow. Complete with signature terrazzo floors, walnut partition walls, original restored fixtures, and an expansive kidney-shaped saltwater pool with majestic San Jacinto mountain backdrops.',
    featured: false,
    amenities: ['Saltwater Pool', 'Atrium Palm Garden', 'Terrazzo Flooring', 'Walnut Paneling', 'Mountain Views', 'Firepit Lounge'],
    yearBuilt: 1964,
    agentId: 'agent-1'
  },
  {
    id: 'prop-5',
    title: 'Shorham Vista Waterfront Residence',
    price: 24500,
    type: 'apartment',
    status: 'rent',
    location: 'Miami Beach, FL',
    address: '1000 West Ave, Penthouse 5, Miami Beach, FL 33139',
    bedrooms: 2,
    bathrooms: 2,
    area: 1950,
    images: [
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1502672023488-70e25813eb80?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'Enjoy ultimate resort-style coastal luxury. This pristine two-bedroom waterfront residence features limestone bathrooms, floor-to-ceiling double-paned storm glass, and a fully custom Italian kitchen. Includes private marina slips, premium wellness club access, and unparalleled panoramic sunsets looking over Biscayne Bay.',
    featured: false,
    amenities: ['Concierge Services', 'Marina Access', 'Sunset Bay views', 'Double Storm Glass', 'Heated Lap Pool', 'Luxury Gym'],
    yearBuilt: 2021,
    agentId: 'agent-3'
  },
  {
    id: 'prop-6',
    title: 'The Timberloft Sanctuary',
    price: 18000,
    type: 'townhouse',
    status: 'rent',
    location: 'Aspen, CO',
    address: '420 Red Mountain Rd, Aspen, CO 81611',
    bedrooms: 3,
    bathrooms: 3.5,
    area: 2800,
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200&h=800',
      'https://images.unsplash.com/photo-1512915922686-57c11dde9b6b?auto=format&fit=crop&q=80&w=1200&h=800'
    ],
    description: 'A cozy timberwood townhouse that redefines premium alpine living. Featuring striking vaulted logs, natural stone heated flooring, a dual-sided wood burning fireplace and high floor-to-ceiling windows showing absolute timber-covered valley views. Steps away from primary ski-lifts, providing ski-in ski-out ease.',
    featured: false,
    amenities: ['Ski-In/Ski-Out', 'Dual Fireplace', 'Heated Stone Flooring', 'Outdoor Jacuzzi', 'Private Garage', 'Wine Cellar'],
    yearBuilt: 2018,
    agentId: 'agent-2'
  }
];

export const ALL_AMENITIES = [
  'Infinity Pool',
  'Home Cinema',
  'Smart Automation',
  'Wine Lounge',
  'Private Path to Beach',
  'Wellness Sauna',
  'Private Elevator',
  'Solarium',
  'Landscaped Terrace',
  'Steam Shower',
  'Butler Pantry',
  '24h Concierge',
  'Brutalist Architecture',
  'Canyon Views',
  'Custom Terrazzo',
  'Gym & Pilates Hub',
  'Solar Outfitting',
  'Saltwater Pool',
  'Atrium Palm Garden',
  'Terrazzo Flooring',
  'Walnut Paneling',
  'Mountain Views',
  'Firepit Lounge',
  'Marina Access',
  'Sunset Bay views',
  'Double Storm Glass',
  'Heated Lap Pool',
  'Luxury Gym',
  'Ski-In/Ski-Out',
  'Dual Fireplace',
  'Heated Stone Flooring',
  'Outdoor Jacuzzi',
  'Private Garage',
  'Wine Cellar'
];

export const INITIAL_INQUIRIES: Inquiry[] = [
  {
    id: 'inq-1',
    propertyId: 'prop-1',
    propertyName: 'The Obsidian Pavilion',
    clientName: 'Julian Draxler',
    clientEmail: 'julian.draxler@example.com',
    clientPhone: '+1 (415) 321-9988',
    message: 'Hello, I am extremely interested in scheduling an in-person private showing of The Obsidian Pavilion this upcoming weekend. I am pre-approved for purchase. Thank you.',
    date: '2026-05-24T14:32:00Z',
    type: 'showing',
    preferredDate: '2026-05-30',
    preferredTime: '11:00 AM',
    status: 'new'
  },
  {
    id: 'inq-2',
    propertyId: 'prop-3',
    propertyName: 'Minimalist Monolith Pavilion',
    clientName: 'Sophia Loren',
    clientEmail: 'sophia@lorendesign.it',
    clientPhone: '+39 333 445588',
    message: 'Is the canyon view fully unobstructed? Also, what security systems are pre-installed? Looking forward to your details.',
    date: '2026-05-25T10:15:00Z',
    type: 'question',
    status: 'contacted'
  }
];
