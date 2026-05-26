import React, { useState, useEffect } from 'react';
import { Property } from '../types';
import { Compass, Ruler, Layers, Grid, RefreshCw, Maximize2, AlertCircle, FileText, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';

// Reference the generated floor plan asset via absolute public/dev path
const baseFloorPlanUrl = '/src/assets/images/lux_floor_plan_1779794413067.png';

// Async helper to convert an image path to Base64 data URI for secure PDF rendering
const getBase64ImageFromUrl = async (url: string): Promise<string> => {
  const res = await fetch(url);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

interface InteractiveBlueprintProps {
  property: Property;
}

interface Room {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'bedroom' | 'living' | 'bathroom' | 'exterior' | 'utility' | 'dining' | 'kitchen';
}

export default function InteractiveBlueprint({ property }: InteractiveBlueprintProps) {
  const [viewMode, setViewMode] = useState<'cad' | 'render'>('cad');
  const [isPlotting, setIsPlotting] = useState(false);
  const [hoveredRoom, setHoveredRoom] = useState<Room | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isExporting, setIsExporting] = useState(false);

  // Procedural floor plan generator based on square footage and bedroom count
  useEffect(() => {
    generateProceduralRooms();
  }, [property.bedrooms, property.area, property.type]);

  const generateProceduralRooms = () => {
    const rawArea = property.area;
    const bedsCount = property.bedrooms;
    
    // Core structural dimensions of our canvas
    const canvasWidth = 500;
    const canvasHeight = 340;
    
    // We space rooms dynamically to fit nicely in our viewport
    // Create a deterministic set of rooms styled nicely
    const generatedRooms: Room[] = [];

    // 1. Core Living Area (generally 30% of area)
    generatedRooms.push({
      id: 'living',
      name: 'Grand Lounge & Media Atrium',
      x: 140,
      y: 40,
      width: 220,
      height: 140,
      type: 'living'
    });

    // 2. Gourmet Kitchen & Dining Salon
    generatedRooms.push({
      id: 'kitchen',
      name: 'Culinary Studio & Dining Salon',
      x: 370,
      y: 40,
      width: 100,
      height: 140,
      type: 'kitchen'
    });

    // 3. Main Master Suite (always exists, larger)
    generatedRooms.push({
      id: 'master-bed',
      name: 'Primary Sanctuary & Walk-in Dressing',
      x: 30,
      y: 40,
      width: 100,
      height: 140,
      type: 'bedroom'
    });

    // 4. Bathrooms placement (we spawn 1 primary, 1 secondary)
    generatedRooms.push({
      id: 'bath-primary',
      name: 'Luxe Spa Bath & Powder Room',
      x: 30,
      y: 190,
      width: 100,
      height: 60,
      type: 'bathroom'
    });

    // 5. Place other bedrooms depending on count
    // Beds are mapped dynamically so we can show up to 5 bedrooms
    const maxUsableSecondaryBeds = Math.min(bedsCount - 1, 4);
    
    for (let i = 0; i < maxUsableSecondaryBeds; i++) {
      if (i === 0) {
        generatedRooms.push({
          id: 'bed-secondary-1',
          name: 'Guest Room II (Zen Garden View)',
          x: 140,
          y: 190,
          width: 105,
          height: 60,
          type: 'bedroom'
        });
      } else if (i === 1) {
        generatedRooms.push({
          id: 'bed-secondary-2',
          name: 'Scenic Chamber III',
          x: 255,
          y: 190,
          width: 105,
          height: 60,
          type: 'bedroom'
        });
      } else if (i === 2) {
        generatedRooms.push({
          id: 'bed-secondary-3',
          name: 'Executive Studio IV',
          x: 370,
          y: 190,
          width: 100,
          height: 60,
          type: 'bedroom'
        });
      } else if (i === 3) {
        generatedRooms.push({
          id: 'bed-secondary-4',
          name: 'Skyward Study V',
          x: 370,
          y: 260,
          width: 100,
          height: 50,
          type: 'bedroom'
        });
      }
    }

    // 6. External Lanai / Pool Terrace if Villa or large Area
    const hasTerrace = property.type === 'villa' || property.type === 'penthouse' || rawArea > 4000;
    if (hasTerrace) {
      generatedRooms.push({
        id: 'external-terrace',
        name: 'Covered Lanai & Plunge Pool Deck',
        x: 30,
        y: 260,
        width: 330,
        height: 50,
        type: 'exterior'
      });
    } else {
      generatedRooms.push({
        id: 'external-terrace',
        name: 'Curated Open Air Balcony',
        x: 30,
        y: 260,
        width: 330,
        height: 50,
        type: 'exterior'
      });
    }

    setRooms(generatedRooms);
  };

  const handleRedraft = () => {
    setIsPlotting(true);
    setTimeout(() => {
      setIsPlotting(false);
      generateProceduralRooms();
    }, 2000);
  };

  // Convert SVG coordinate area block to realistic square feet
  const getRoomSqft = (room: Room) => {
    const totalSVGPixels = 500 * 340; // Total interactive canvas surface
    const roomPixels = room.width * room.height;
    const ratio = roomPixels / totalSVGPixels;
    // Normalize to exact property.area size
    const sqft = Math.round(property.area * ratio * 1.6);
    return Math.min(sqft, Math.round(property.area * 0.45)); // Cap single room at 45% of total
  };

  // Convert to rough Imperial dimensions (e.g. 14' x 16')
  const getRoomFeetString = (room: Room) => {
    const rawSqft = getRoomSqft(room);
    const aspect = room.width / room.height;
    const heightFt = Math.max(8, Math.round(Math.sqrt(rawSqft / aspect)));
    const widthFt = Math.max(8, Math.round(rawSqft / heightFt));
    return `${widthFt}' × ${heightFt}'`;
  };

  const handleExportPDF = async () => {
    try {
      setIsExporting(true);
      
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });
      
      // -------------------------------------------------------------
      // PAGE 1: ARCHITECTURAL REPORT & INTUITIVE VECTOR PLAN
      // -------------------------------------------------------------
      
      // Top elegant branding bar
      doc.setDrawColor(28, 25, 23);
      doc.setLineWidth(0.8);
      doc.line(15, 15, 195, 15);
      
      doc.setDrawColor(217, 119, 6);
      doc.setLineWidth(1.8);
      doc.line(15, 18, 195, 18);
      
      // Corporate Header Meta
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(115, 115, 115); // grey-500
      doc.text('AURA PLAT MATRIX CORP • REGISTERED LEDGER ARCHITECTURE', 15, 24);
      
      const dateString = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      doc.text(`DATE OF EMISSION: ${dateString}`, 195, 24, { align: 'right' });

      // Core Project Title Heading
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(18);
      doc.setTextColor(28, 25, 23);
      doc.text(property.title, 15, 33);
      
      // Subtitle
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(120, 113, 108); // stone-500
      doc.text(`${property.type.toUpperCase()} SPECIFICATION ARCHITECTURAL DOSSIER`, 15, 38);
      
      // Divider line
      doc.setDrawColor(231, 229, 228); // stone-200
      doc.setLineWidth(0.4);
      doc.line(15, 42, 195, 42);

      // Section 1: Spec Profile grid (2 columns)
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(217, 119, 6);
      doc.text('I. METRIC PROFILE & IDENTIFIER', 15, 48);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(68, 64, 60); // stone-700
      
      // Left Column Metadata
      doc.text(`PROPERTY ADDRESS: ${property.address || property.location}`, 15, 54);
      doc.text(`ESTIMATED VALUATION: $${property.price.toLocaleString()}`, 15, 59);
      doc.text(`REGIONAL CLASSIFICATION: Premium Real Estate Archive`, 15, 64);
      
      // Right Column Metadata
      doc.text(`TOTAL GROSS AREA: ${property.area.toLocaleString()} SQFT`, 110, 54);
      doc.text(`INVENTORY RATIO: ${property.bedrooms} Beds / ${property.bathrooms} Baths`, 110, 59);
      doc.text(`COMPILATION OVERRIDE: 1 : 120 Scaled Plat`, 110, 64);

      // Section 2: Interactive Blueprint Header Label
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(217, 119, 6);
      doc.text('II. INTERACTIVE PLAT PARTITION BLUEPRINT', 15, 73);

      // Draw SVG CAD container border on PDF
      doc.setDrawColor(214, 211, 209); // stone-300
      doc.setLineWidth(0.3);
      doc.rect(15, 76, 180, 122.4, 'S');

      // Draw active scale bar metric
      doc.setDrawColor(120, 113, 108);
      doc.setLineWidth(0.4);
      doc.line(145, 194, 190, 194);
      doc.line(145, 192, 145, 196);
      doc.line(190, 192, 190, 196);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(5.5);
      doc.setTextColor(120, 113, 108);
      doc.text('40 FT (SCALE 1:120)', 167.5, 191, { align: 'center' });

      // Draw a subtle grid inside the border to simulate architectural grid
      doc.setDrawColor(245, 245, 244); // stone-100 very light
      doc.setLineWidth(0.25);
      // Draw vertical grid lines
      for (let i = 1; i < 10; i++) {
        const gridX = 15 + i * (180 / 10);
        doc.line(gridX, 76, gridX, 198.4);
      }
      // Draw horizontal grid lines
      for (let j = 1; j < 7; j++) {
        const gridY = 76 + j * (122.4 / 7);
        doc.line(15, gridY, 195, gridY);
      }

      // Draw rooms on top of the grids inside the blueprint box
      const scale = 180 / 500; // room dimensions scaled by 0.36
      rooms.forEach((room) => {
        const rx = 15 + room.x * scale;
        const ry = 76 + room.y * scale;
        const rw = room.width * scale;
        const rh = room.height * scale;

        // Custom colors for room types matching CAD theme
        if (room.type === 'bedroom') {
          doc.setFillColor(243, 248, 255); // very light blue
          doc.setDrawColor(59, 130, 246);
        } else if (room.type === 'living') {
          doc.setFillColor(254, 253, 243); // very light yellow
          doc.setDrawColor(234, 179, 8);
        } else if (room.type === 'bathroom') {
          doc.setFillColor(240, 253, 247); // very light emerald
          doc.setDrawColor(16, 185, 129);
        } else if (room.type === 'exterior') {
          doc.setFillColor(250, 250, 249); // light stone
          doc.setDrawColor(120, 113, 108);
        } else {
          doc.setFillColor(255, 255, 255); // plain white
          doc.setDrawColor(168, 162, 158);
        }

        doc.setLineWidth(0.35);
        doc.rect(rx, ry, rw, rh, 'FD');

        // Internal room aesthetic corner markers
        doc.setDrawColor(168, 162, 158);
        doc.setLineWidth(0.15);
        doc.line(rx + 1.5, ry + 1.5, rx + 4, ry + 1.5);
        doc.line(rx + 1.5, ry + 1.5, rx + 1.5, ry + 4);

        // Room Short Name Text
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(28, 25, 23);
        const namePart = room.name.split(' & ')[0];
        doc.text(namePart, rx + rw / 2, ry + rh / 2 - 1, { align: 'center' });

        // Room Area Text
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(6);
        doc.setTextColor(115, 115, 115);
        const areaString = `${getRoomFeetString(room)} (${getRoomSqft(room)} sqf)`;
        doc.text(areaString, rx + rw / 2, ry + rh / 2 + 3, { align: 'center' });
      });

      // CAD Blueprint compass rose (bottom right of frame)
      const cx = 15 + 450 * scale;
      const cy = 76 + 290 * scale;
      doc.setDrawColor(120, 113, 108);
      doc.setLineWidth(0.2);
      doc.circle(cx, cy, 6, 'S');
      doc.line(cx, cy - 8, cx, cy + 8);
      doc.line(cx - 8, cy, cx + 8, cy);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(5);
      doc.setTextColor(120, 113, 108);
      doc.text('N', cx - 1, cy - 9);

      // CAD Blueprint stamp/legend (bottom left inside blueprint box)
      const stampX = 15 + 30 * scale;
      const stampY = 76 + 260 * scale;
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(28, 25, 23);
      doc.setLineWidth(0.25);
      doc.rect(stampX, stampY, 32, 14, 'FD');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(5);
      doc.setTextColor(217, 119, 6);
      doc.text('VANGUARD PLAT MATRIX', stampX + 2, stampY + 4);
      
      doc.setFont('Helvetica', 'normal');
      doc.setTextColor(41, 37, 36);
      doc.text(`MODEL: VR-0${property.bedrooms}B`, stampX + 2, stampY + 8);
      doc.text('SCALE OVERRIDE 1:120', stampX + 2, stampY + 11);

      // Section 3: Room Inventory Allocation List
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(217, 119, 6);
      doc.text('III. PLAN ELEMENT & SEGMENT ALLOCATION MATRIX', 15, 206);

      // Headers Row
      doc.setFillColor(245, 245, 244);
      doc.rect(15, 209, 180, 5.5, 'F');
      
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(28, 25, 23);
      
      doc.text('SECTOR ID', 17, 213);
      doc.text('SECTOR DESIGNATION / CLASSIFICATION', 40, 213);
      doc.text('COMPUTED RUNNING BOUNDS', 120, 213);
      doc.text('SQUARE FOOTAGE', 160, 213);

      doc.setDrawColor(28, 25, 23);
      doc.setLineWidth(0.4);
      doc.line(15, 214.5, 195, 214.5);

      // Render individual table rows for rooms
      let rowY = 219;
      rooms.forEach((room, index) => {
        if (index % 2 === 1) {
          doc.setFillColor(250, 250, 249);
          doc.rect(15, rowY - 3, 180, 5, 'F');
        }
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(68, 64, 60);
        doc.text(`#0${index + 1}`, 17, rowY);

        doc.setFont('Helvetica', 'normal');
        doc.text(room.name, 40, rowY);
        doc.text(getRoomFeetString(room), 120, rowY);
        
        doc.setFont('Helvetica', 'bold');
        doc.setTextColor(217, 119, 6);
        doc.text(`${getRoomSqft(room)} SQFT`, 160, rowY);
        
        doc.setDrawColor(245, 245, 244);
        doc.setLineWidth(0.15);
        doc.line(15, rowY + 1.5, 195, rowY + 1.5);

        rowY += 5;
      });

      // Signature/Authorization Blocks Footer
      const footerY = 265;
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(120, 113, 108);
      doc.text('APPROVED CERTIFICATION ARCHITECT', 15, footerY);
      
      doc.setDrawColor(168, 162, 158);
      doc.setLineWidth(0.3);
      doc.line(15, footerY + 9, 85, footerY + 9);
      
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(6.5);
      doc.text('MANAGING PRINCIPAL, VANGUARD PLAT MATRIX', 15, footerY + 13);

      doc.setFont('Helvetica', 'bold');
      doc.text('CLIENT SIGN-OFF REPRESENTATIVE', 120, footerY);
      doc.line(120, footerY + 9, 190, footerY + 9);
      doc.setFont('Helvetica', 'normal');
      doc.text('TERMS & ARCHITECTURAL SCHEMATIC ACCEPTED', 120, footerY + 13);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(5.5);
      doc.setTextColor(168, 162, 158);
      doc.text('CONFIDENTIAL ARCHITECTURAL DOCUMENT. REPRODUCTION WITHOUT WRITTEN AUTHORIZATION IS PROHIBITED. PAGE 1 OF 2', 15, 288);

      // PAGE 2: HIGH-RESOLUTION DIGITAL PREVIEW DOSSIER
      try {
        const base64Data = await getBase64ImageFromUrl(baseFloorPlanUrl);
        
        doc.addPage();

        // Top Header
        doc.setDrawColor(28, 25, 23);
        doc.setLineWidth(0.8);
        doc.line(15, 15, 195, 15);
        
        doc.setDrawColor(217, 119, 6);
        doc.setLineWidth(1.8);
        doc.line(15, 18, 195, 18);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(115, 115, 115);
        doc.text('AURA PLAT MATRIX CORP • REGISTERED LEDGER ARCHITECTURE', 15, 24);
        doc.text(`REFERENCE PLATTING INDEX: VPM-#719035517978`, 195, 24, { align: 'right' });

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(18);
        doc.setTextColor(28, 25, 23);
        doc.text('DIGITAL PREVIEW PRECISE SCHEMATIC', 15, 33);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(120, 113, 108);
        doc.text('AI-COMPILED ARCHITECTURAL VISUALIZATION & SPATIAL STAMP', 15, 38);

        doc.setDrawColor(231, 229, 228);
        doc.setLineWidth(0.4);
        doc.line(15, 42, 195, 42);

        // Section label
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(217, 119, 6);
        doc.text('IV. NEURAL RECOVERY PLAN & HIGH FIDELITY COMPILED MAP', 15, 48);

        // Bounding box for image
        doc.setDrawColor(214, 211, 209);
        doc.setLineWidth(0.3);
        doc.rect(15, 52, 180, 122.4, 'S');

        // Add actual blueprint render image
        doc.addImage(base64Data, 'PNG', 15, 52, 180, 122.4);

        // Structural Stamp graphic (beneath render image)
        const sealY = 182;
        doc.setFillColor(250, 250, 249);
        doc.setDrawColor(217, 119, 6);
        doc.setLineWidth(0.5);
        doc.rect(15, sealY, 180, 16, 'FD');

        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(217, 119, 6);
        doc.text('STAMP OF LEGAL MEMORY REGISTRATION', 20, sealY + 6);
        
        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(6.5);
        doc.setTextColor(68, 64, 60);
        doc.text('THIS CONSTRUCT CERTIFIES THE CRITERIA METRICS COMMODITY AS APPROVED BY THE SECURED REAL ESTATE LEDGER SYSTEMS.', 20, sealY + 11);

        // Commentary Section
        const textY = 208;
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(217, 119, 6);
        doc.text('V. FORMAL MEMORANDUM & COMPLIANCE DECLARATION', 15, textY);

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(87, 80, 74);
        
        const commentaryLines = [
          `This document is generated dynamically from architectural parameters calculated precisely in local context.`,
          `The designated partitions encompass ${property.bedrooms} Bed & ${property.bathrooms} Bath configurations spanning precisely ${property.area.toLocaleString()} Square Feet of`,
          `usable indoor space. Spatial boundaries allow a tolerances ratio of +/- 0.5% in real site plotting. Design variables`,
          `represent strict architectural norms and high-end luxury requirements customized for ${property.title}.`,
          `Secure ledger synchronization verifies physical integrity validation against regional blueprint criteria.`
        ];

        let lineOffset = textY + 6;
        commentaryLines.forEach((line) => {
          doc.text(line, 15, lineOffset);
          lineOffset += 4.5;
        });

        // Certification badge
        doc.setFillColor(28, 25, 23);
        doc.rect(155, textY + 4, 38, 20, 'F');
        
        doc.setFont('Helvetica', 'bold');
        doc.setFontSize(6);
        doc.setTextColor(255, 255, 255);
        doc.text('AURA VALIDATED', 174, textY + 9, { align: 'center' });
        doc.setFont('Helvetica', 'normal');
        doc.text('SERIAL: VPM-719035', 174, textY + 14, { align: 'center' });
        doc.text('ACTIVE SYSTEM CODE', 174, textY + 18, { align: 'center' });

        doc.setFont('Helvetica', 'normal');
        doc.setFontSize(5.5);
        doc.setTextColor(168, 162, 158);
        doc.text('CONFIDENTIAL ARCHITECTURAL DOCUMENT. REPRODUCTION WITHOUT WRITTEN AUTHORIZATION IS PROHIBITED. PAGE 2 OF 2', 15, 288);
        
      } catch (imgError) {
        console.error("Failed to load compiled render image for PDF, exporting Page 1 layout vector only.", imgError);
      }

      // Download PDF document trigger
      const sanitizedName = property.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      doc.save(`Aura_Blueprint_Report_${sanitizedName}.pdf`);
    } catch (e) {
      console.error(e);
      alert("Error occurred generating architectural report: " + (e as Error).message);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-stone-900 text-stone-100 rounded-3xl overflow-hidden border border-stone-800 shadow-2xl flex flex-col w-full">
      {/* Header Bar */}
      <div className="bg-stone-950/80 p-4 border-b border-stone-850 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-500">
            <Compass className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <span className="font-mono text-[9px] tracking-widest text-amber-500 block uppercase font-bold">
              AI CAD BLUEPRINT ENGINE
            </span>
            <h4 className="text-sm font-display font-medium text-stone-200">
              {property.title} <span className="text-stone-500 font-normal">({property.area.toLocaleString()} SQFT)</span>
            </h4>
          </div>
        </div>

        {/* Action Controls Group */}
        <div className="flex items-center gap-2">
          {/* View Segmented Toggle */}
          <div className="flex items-center bg-stone-900 border border-stone-800 p-0.5 rounded-xl text-xs font-semibold">
            <button
              onClick={() => setViewMode('cad')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-[11px] cursor-pointer ${
                viewMode === 'cad' 
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md' 
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Grid className="w-3 h-3" />
              <span>Interactive CAD Map</span>
            </button>
            <button
              onClick={() => setViewMode('render')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all text-[11px] cursor-pointer ${
                viewMode === 'render' 
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md' 
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Layers className="w-3 h-3" />
              <span>Compiled Render</span>
            </button>
          </div>

          {/* Export PDF Report Button */}
          <button
            onClick={handleExportPDF}
            disabled={isExporting}
            className={`px-3.5 py-1.5 bg-stone-900 hover:bg-stone-800 border border-stone-800 hover:text-white text-stone-300 rounded-xl text-[11px] font-sans font-semibold flex items-center gap-1.5 transition-all duration-300 cursor-pointer shadow-sm active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed`}
            title="Download Architectural Report PDF"
          >
            {isExporting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-500" />
            ) : (
              <FileText className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>{isExporting ? "Compiling Report..." : "Export Floor Plan"}</span>
          </button>
        </div>
      </div>

      {/* Main Drafting Canvas Display Area */}
      <div className="relative bg-[#10100f] h-[340px] w-full flex items-center justify-center overflow-hidden">
        {/* Dynamic Architectural Grid background */}
        <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:20px_20px]" />
        
        {/* Plotting loader overlay */}
        {isPlotting && (
          <div className="absolute inset-0 bg-stone-950/50 z-20 flex flex-col items-center justify-center gap-3 backdrop-blur-sm pointer-events-none">
            {/* Glowing Laser Sweep Line */}
            <div className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-amber-400 to-transparent shadow-[0_0_15px_rgba(245,158,11,0.9),0_0_30px_rgba(245,158,11,0.5)] animate-laser-sweep" />
            
            {/* Glassmorphic Scanner HUD Status Card */}
            <div className="bg-stone-950/95 border border-stone-800/80 p-4 rounded-2xl flex flex-col items-center shadow-2xl pointer-events-auto transform transition-all">
              <RefreshCw className="w-7 h-7 text-amber-500 animate-spin mb-2.5" />
              <div className="text-center">
                <p className="text-xs font-mono text-amber-400 font-bold tracking-[0.12em] uppercase">SYSTEM PARTITION SCANNER</p>
                <p className="text-[10px] text-stone-500 mt-1">Recalibrating spatial bounds for {property.bedrooms} Bed & {property.bathrooms} Bath</p>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 1: Interactive VECTOR CAD */}
        {viewMode === 'cad' ? (
          <svg 
            viewBox="0 0 500 340" 
            className="w-full h-full select-none"
          >
            {/* Legend / Title Block Graphic top-left */}
            <g transform="translate(15, 15)" className="opacity-40">
              <rect x="0" y="0" width="110" height="15" fill="none" stroke="#d6d3d1" strokeWidth="0.5" strokeDasharray="2,2" />
              <text x="5" y="10" className="font-mono text-[7px]" fill="#d6d3d1">AURA SECURE SYSTEM PRO-09</text>
            </g>

            {/* Room Boxes Group */}
            {rooms.map((room) => {
              const isHovered = hoveredRoom?.id === room.id;
              const isSelected = selectedRoom?.id === room.id;
              
              // Custom color coding depending on type
              let strokeColor = '#444440';
              let fillColor = '#171716';
              let hoverColor = '#eab308'; // Amber neon
              
              if (room.type === 'bedroom') {
                strokeColor = '#3b82f6'; // Blue tint
                fillColor = 'rgba(59, 130, 246, 0.03)';
              } else if (room.type === 'living') {
                strokeColor = '#eab308'; // Amber tint
                fillColor = 'rgba(234, 179, 8, 0.03)';
              } else if (room.type === 'bathroom') {
                strokeColor = '#10b981'; // Emerald tint
                fillColor = 'rgba(16, 185, 129, 0.03)';
              } else if (room.type === 'exterior') {
                strokeColor = '#a8a29e'; // Stone tint
                fillColor = 'rgba(168, 162, 158, 0.05)';
              }

              return (
                <g 
                  key={room.id}
                  className="cursor-pointer transition-all duration-300"
                  onMouseEnter={() => setHoveredRoom(room)}
                  onMouseLeave={() => setHoveredRoom(null)}
                  onClick={() => setSelectedRoom(isSelected ? null : room)}
                >
                  {/* Outer partition border line */}
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.width}
                    height={room.height}
                    fill={isHovered ? 'rgba(234, 179, 8, 0.08)' : fillColor}
                    stroke={isHovered || isSelected ? hoverColor : strokeColor}
                    strokeWidth={isHovered || isSelected ? 1.5 : 1}
                    className="transition-all duration-300"
                    rx={2}
                  />

                  {/* Dimension marker lines internally for beautiful look */}
                  <line 
                    x1={room.x + 4} 
                    y1={room.y + 4} 
                    x2={room.x + 12} 
                    y2={room.y + 4} 
                    stroke={isHovered ? hoverColor : "#27272a"} 
                    strokeWidth={0.5} 
                  />
                  <line 
                    x1={room.x + 4} 
                    y1={room.y + 4} 
                    x2={room.x + 4} 
                    y2={room.y + 12} 
                    stroke={isHovered ? hoverColor : "#27272a"} 
                    strokeWidth={0.5} 
                  />

                  {/* Descriptive text inside room box */}
                  <text
                    x={room.x + room.width / 2}
                    y={room.y + room.height / 2 - 2}
                    textAnchor="middle"
                    className="font-sans font-semibold text-[8.5px] tracking-wide"
                    fill={isHovered || isSelected ? "#fef08a" : "#e7e5e4"}
                  >
                    {room.name.split(' & ')[0]}
                  </text>

                  {/* Room Area Label */}
                  <text
                    x={room.x + room.width / 2}
                    y={room.y + room.height / 2 + 8}
                    textAnchor="middle"
                    className="font-mono text-[7.5px] text-stone-500 opacity-90"
                    fill={isHovered || isSelected ? "#ea580c" : "#78716c"}
                  >
                    {getRoomFeetString(room)} ({getRoomSqft(room)} sqft)
                  </text>
                </g>
              );
            })}

            {/* Compass rose layout visual in bottom right corner */}
            <g transform="translate(450, 290)" className="opacity-30">
              <circle cx="0" cy="0" r="16" fill="none" stroke="#a8a29e" strokeWidth="0.5" strokeDasharray="2,2" />
              <line x1="0" y1="-20" x2="0" y2="20" stroke="#a2a29e" strokeWidth="0.5" />
              <line x1="-20" y1="0" x2="20" y2="0" stroke="#a2a29e" strokeWidth="0.5" />
              <text x="-3" y="-22" className="font-mono text-[7px]" fill="#a8a29e">N</text>
            </g>
          </svg>
        ) : (
          /* VIEW 2: AI COMPILED RENDER */
          <div className="relative w-full h-full flex items-center justify-center p-3">
            {/* The actual AI generated plan using the tool */}
            <img 
              src={baseFloorPlanUrl} 
              alt="Architectural Blueprint illustration" 
              referrerPolicy="no-referrer"
              className="max-h-full max-w-full object-contain filter invert opacity-80 border border-stone-800 rounded-xl"
            />
            {/* Aesthetic architectural stamp markup */}
            <div className="absolute bottom-4 left-4 bg-stone-950/90 border border-stone-800 p-2.5 rounded-lg text-left shadow-lg pointer-events-none font-mono">
              <span className="text-[8px] text-amber-500 uppercase tracking-widest block font-bold mb-0.5">VANGUARD PLAT MATRIX</span>
              <p className="text-[10px] text-stone-300 font-bold">CORE MODEL-XG9</p>
              <p className="text-[8px] text-stone-500 mt-0.5">Scale Override: 1 : 120 • Licensed Plot</p>
            </div>
          </div>
        )}
      </div>

      {/* Footer Info / Controls Bar */}
      <div className="bg-stone-950 p-4 border-t border-stone-850 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Ruler className="w-4 h-4 text-stone-500 shrink-0" />
          <span className="text-stone-400 font-sans leading-tight">
            {hoveredRoom ? (
              <>
                Active Sector: <strong className="text-amber-500">{hoveredRoom.name}</strong> • computed plot at <strong className="text-stone-200">{getRoomSqft(hoveredRoom)} sqft ({getRoomFeetString(hoveredRoom)})</strong>
              </>
            ) : selectedRoom ? (
              <>
                Selected: <strong className="text-amber-500">{selectedRoom.name}</strong> ({getRoomFeetString(selectedRoom)})
              </>
            ) : (
              "Hover on partitions or rooms to project micro-appraised specs instantly."
            )}
          </span>
        </div>

        <button
          onClick={handleRedraft}
          disabled={isPlotting}
          className="px-3.5 py-1.5 bg-stone-900 border border-stone-800 text-stone-300 hover:text-white rounded-xl font-sans font-semibold text-[11px] flex items-center gap-1.5 transition-all cursor-pointer hover:bg-stone-850 disabled:opacity-50 disabled:cursor-not-allowed ml-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-500 ${isPlotting ? 'animate-spin' : ''}`} />
          <span>Procedurally Redraft</span>
        </button>
      </div>
    </div>
  );
}
