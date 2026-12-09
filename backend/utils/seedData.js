const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Service = require('../models/Service');
const Project = require('../models/Project');
const Testimonial = require('../models/Testimonial');
const PromotionalBanner = require('../models/PromotionalBanner');
const CompanySettings = require('../models/CompanySettings');

const CATEGORIES_SEED = [
  {
    name: 'Heavy Duty Industrial Doors',
    slug: 'heavy-duty-industrial-doors',
    shortTag: 'High-Impact & Plant Access',
    description:
      'Reinforced thick-gauge steel doorsets engineered for high-traffic industrial bays, heavy machinery corridors, and demanding plant operations.',
    image: '/images/door-heavy-duty.png',
    iconName: 'Shield',
    displayOrder: 1,
    seoTitle: 'Heavy Duty Industrial Doors | SP INDUSTRIES',
    seoDescription: 'Custom-built heavy duty reinforced steel industrial doors for manufacturing facilities and plants.',
  },
  {
    name: 'Industrial Steel Doors',
    slug: 'industrial-steel-doors',
    shortTag: 'Commercial & Plant Flush Steel',
    description:
      'Precision-formed galvanized and stainless steel doorsets with honeycomb, mineral wool, or polyurethane core options.',
    image: '/images/door-steel-commercial.png',
    iconName: 'Layers',
    displayOrder: 2,
    seoTitle: 'Industrial Steel Doors | SP INDUSTRIES',
    seoDescription: 'Flush industrial galvanized steel doorsets built for durability and daily operational reliability.',
  },
  {
    name: 'Fire-Rated Doors',
    slug: 'fire-rated-doors',
    shortTag: 'Compartmentation & Egress',
    description:
      'Engineered fire-resistant steel doorsets configured with intumescent perimeter seals, vision lites, and panic egress hardware.',
    image: '/images/door-fire-rated.png',
    iconName: 'Flame',
    displayOrder: 3,
    seoTitle: 'Fire-Rated Industrial Doors | SP INDUSTRIES',
    seoDescription: 'Fire-rated metal doorsets built for industrial compartmentation and safe emergency egress.',
  },
  {
    name: 'Cleanroom Doors',
    slug: 'cleanroom-doors',
    shortTag: 'Hygienic & Airtight Modular',
    description:
      'Flush-glazed, contamination-resistant cleanroom doorsets designed for pharmaceutical, biotech, healthcare, and electronics zones.',
    image: '/images/door-cleanroom.png',
    iconName: 'Sparkles',
    displayOrder: 4,
    seoTitle: 'Cleanroom Doors | SP INDUSTRIES',
    seoDescription: 'Flush pharmaceutical and healthcare cleanroom steel doors with airtight perimeter sealing.',
  },
  {
    name: 'Acoustic Doors',
    slug: 'acoustic-doors',
    shortTag: 'High-STC Noise Containment',
    description:
      'Multi-layered sound-attenuating doorsets fitted with dual compression gaskets and drop seals for machinery rooms and test labs.',
    image: '/images/door-acoustic.png',
    iconName: 'VolumeX',
    displayOrder: 5,
    seoTitle: 'Acoustic Industrial Doors | SP INDUSTRIES',
    seoDescription: 'High-attenuation acoustic steel doors engineered for turbine halls, studios, and noisy industrial plants.',
  },
  {
    name: 'Sliding Industrial Doors',
    slug: 'sliding-industrial-doors',
    shortTag: 'Wide-Span Overhead Track',
    description:
      'Heavy-gauge manual and motorized horizontal sliding steel doors built for large warehouse bays and forklift passages.',
    image: '/images/door-sliding-auto.png',
    iconName: 'ArrowLeftRight',
    displayOrder: 6,
    seoTitle: 'Sliding Industrial Doors | SP INDUSTRIES',
    seoDescription: 'Space-saving manual and motorized horizontal sliding steel doors for warehouses and logistics hubs.',
  },
  {
    name: 'Automatic Industrial Doors',
    slug: 'automatic-industrial-doors',
    shortTag: 'Automated Sensor & Interlock',
    description:
      'Motor-driven industrial swing and sliding doors integrated with access control, interlock logic, radar sensors, and safety edges.',
    image: '/images/door-sliding-auto.png',
    iconName: 'Cpu',
    displayOrder: 7,
    seoTitle: 'Automatic Industrial Doors | SP INDUSTRIES',
    seoDescription: 'Automated industrial doors with PLC interlock and sensor integration for high-efficiency facilities.',
  },
  {
    name: 'Customized Heavy Doors',
    slug: 'customized-heavy-doors',
    shortTag: 'Bespoke Oversized Fabrication',
    description:
      'Made-to-order non-standard dimensions, heavy crane-access portals, split dutch leaves, and specialized framing profiles.',
    image: '/images/hero-heavy-doors.png',
    iconName: 'Sliders',
    displayOrder: 8,
    seoTitle: 'Customized Heavy Doors | SP INDUSTRIES',
    seoDescription: 'Custom-engineered oversized and application-specific heavy steel doors fabricated to exact blueprints.',
  },
  {
    name: 'Security Doors',
    slug: 'security-doors',
    shortTag: 'Multi-Point Reinforced Locking',
    description:
      'Heavy plate-reinforced security doors with multi-bolt locking mechanisms, anti-pry astragals, and tamper-resistant hinges.',
    image: '/images/door-security-special.png',
    iconName: 'Lock',
    displayOrder: 9,
    seoTitle: 'Industrial Security Doors | SP INDUSTRIES',
    seoDescription: 'High-security reinforced steel industrial doors for vaults, control centers, and restricted plant areas.',
  },
  {
    name: 'Special-Purpose Industrial Doors',
    slug: 'special-purpose-industrial-doors',
    shortTag: 'Hermetic, Blast & Cold-Zone',
    description:
      'Engineered access barriers for pressure-sealed containment, radiation/X-ray shielding, insulated cold storage, and blast zones.',
    image: '/images/door-security-special.png',
    iconName: 'ShieldAlert',
    displayOrder: 10,
    seoTitle: 'Special-Purpose Industrial Doors | SP INDUSTRIES',
    seoDescription: 'Specialized hermetic, insulated, and pressure-resistant industrial doors for critical engineering spaces.',
  },
];

function makeProductsSeed(catMap) {
  return [
    {
      name: 'SP-HD900 Heavy-Duty Reinforced Double Industrial Door',
      slug: 'sp-hd900-heavy-duty-reinforced-double-door',
      sku: 'SP-HD900',
      category: catMap['heavy-duty-industrial-doors']._id,
      categorySlug: 'heavy-duty-industrial-doors',
      shortDescription:
        'Flagship twin-leaf reinforced galvanized steel doorset engineered for heavy forklift corridors, main plant entries, and extreme duty cycles.',
      description:
        'The SP-HD900 Heavy-Duty Industrial Double Door is built for high-traffic production bays and structural plant openings that demand continuous mechanical resilience. Constructed from heavy-gauge galvanized steel skins over a reinforced internal Z-channel stiffener lattice and high-density mineral wool core, the assembly resists impact warping, structural sag, and industrial corrosion.',
      images: ['/images/door-heavy-duty.png', '/images/hero-heavy-doors.png'],
      specifications: [
        { label: 'Door Leaf Thickness', value: '55 - 65', unit: 'mm (Illustrative)', isIllustrative: true },
        { label: 'Face Sheet Gauge', value: '1.6 - 2.0 (GI / CRCA)', unit: 'mm (Illustrative)', isIllustrative: true },
        { label: 'Frame Profile Thickness', value: '2.0 - 2.5', unit: 'mm Pressed Steel', isIllustrative: true },
        { label: 'Core Infill Options', value: 'High-Density Mineral Wool / Honeycomb / PUF', unit: '', isIllustrative: true },
        { label: 'Surface Coating', value: 'Epoxy Primer + PU / Polyester Powder Coat (60-80 microns)', unit: '', isIllustrative: true },
        { label: 'Hinge Hardware', value: '4x Heavy-Duty SS304 Ball-Bearing Hinges per Leaf', unit: '', isIllustrative: true },
      ],
      specsDisclaimer:
        'Illustrative engineering specification. Custom leaf thicknesses, blast reinforcements, and hardware packages are engineered per project drawing.',
      availableSizes: ['1800 x 2100 mm', '2000 x 2400 mm', '2400 x 2700 mm', 'Custom Opening up to 3600 x 3500 mm'],
      materials: ['Galvanized Steel (GI)', 'Stainless Steel (SS304 / SS316)', 'Cold Rolled Carbon Steel'],
      finishes: ['RAL 5003 Sapphire Navy Powder Coat', 'Industrial Steel Grey', 'Brushed Stainless Steel'],
      applications: ['Manufacturing Plants', 'Warehousing & Logistics', 'Automotive Assembly Lines', 'Heavy Engineering Bays'],
      keyFeatures: [
        'Internal steel channel reinforcement grid for superior torsional rigidity',
        'Heavy-duty stainless steel kickplates and collision bumper rails available',
        'Compatible with panic exit push bars, heavy door closers, and access control strikes',
        'Factory pre-hung alignment for rapid on-site installation',
      ],
      fireRating: 'Optional 60 / 120 Min Project-Configured',
      acousticRating: 'Up to 38 dB (Illustrative)',
      leadTime: '3 - 5 Weeks (Project-Dependent)',
      isFeatured: true,
      isProductOfMonth: true,
      isNewArrival: false,
      displayOrder: 1,
    },
    {
      name: 'SP-ST450 Flush Commercial & Plant Steel Doorset',
      slug: 'sp-st450-flush-industrial-steel-doorset',
      sku: 'SP-ST450',
      category: catMap['industrial-steel-doors']._id,
      categorySlug: 'industrial-steel-doors',
      shortDescription:
        'Versatile single and double flush steel utility doorset featuring optional ventilation louvers and safety vision panels.',
      description:
        'Designed for plant offices, electrical switchrooms, utility shafts, and commercial service corridors, the SP-ST450 Industrial Steel Doorset delivers clean architectural lines paired with rugged galvanized steel construction.',
      images: ['/images/door-steel-commercial.png', '/images/project-facility-corridor.png'],
      specifications: [
        { label: 'Door Leaf Thickness', value: '46', unit: 'mm (Illustrative)', isIllustrative: true },
        { label: 'Sheet Steel Gauge', value: '1.2 / 1.6', unit: 'mm GI Sheet', isIllustrative: true },
        { label: 'Frame Gauge', value: '1.6', unit: 'mm Double Rebated', isIllustrative: true },
        { label: 'Core Options', value: 'Kraft Honeycomb / Rockwool 96 kg/m3', unit: '', isIllustrative: true },
        { label: 'Optional Louvers', value: 'Inverted V-Blade Ventilation Louver', unit: '', isIllustrative: true },
      ],
      availableSizes: ['900 x 2100 mm', '1000 x 2100 mm', '1200 x 2100 mm', '1800 x 2100 mm'],
      materials: ['Hot-Dip Galvanized Steel', 'SS304 Optional'],
      finishes: ['Textured Steel Grey', 'Navy Blue RAL 5011', 'Custom RAL Shades'],
      applications: ['Electrical & Utility Rooms', 'Plant Corridors', 'Commercial Facilities', 'Maintenance Bays'],
      keyFeatures: [
        'Seamless lock-seam or TIG-welded edge construction',
        'Pre-punched mortise & lever hardware pockets for uniform fitment',
        'Optional acoustic drop-bottom seal and vision window',
      ],
      fireRating: 'Non-Rated Standard (Upgradable)',
      acousticRating: 'Up to 32 dB (Illustrative)',
      isFeatured: true,
      displayOrder: 2,
    },
    {
      name: 'SP-FR120 Fire-Rated Emergency Exit Steel Door',
      slug: 'sp-fr120-fire-rated-emergency-exit-door',
      sku: 'SP-FR120',
      category: catMap['fire-rated-doors']._id,
      categorySlug: 'fire-rated-doors',
      shortDescription:
        'High-integrity fire-barrier steel doorset equipped with intumescent perimeter seals, wired vision glass, and panic egress hardware.',
      description:
        'Engineered to isolate fire hazards and safeguard emergency evacuation routes across industrial plants, pharmaceutical blocks, and commercial buildings. Built with high-density ceramic/mineral wool insulation core and heat-expanding intumescent strips.',
      images: ['/images/door-fire-rated.png', '/images/hero-heavy-doors.png'],
      specifications: [
        { label: 'Illustrative Integrity Class', value: '60 / 120 Min Configurations', unit: 'Project-Specified', isIllustrative: true },
        { label: 'Leaf Thickness', value: '50 - 60', unit: 'mm (Illustrative)', isIllustrative: true },
        { label: 'Core Material', value: 'High-Density Mineral / Ceramic Wool Insulation', unit: '', isIllustrative: true },
        { label: 'Perimeter Sealing', value: 'Intumescent Thermal Strip + Smoke Seal', unit: '', isIllustrative: true },
        { label: 'Egress Hardware', value: 'Touch-Bar Panic Exit Device + Hydraulic Closer', unit: '', isIllustrative: true },
      ],
      specsDisclaimer:
        'Illustrative fire-door configuration. Official test certificates and third-party listings apply strictly to specific project-certified assemblies.',
      availableSizes: ['1000 x 2100 mm', '1200 x 2200 mm', '1800 x 2100 mm', '2000 x 2400 mm'],
      materials: ['Galvanized Steel 1.2–1.6 mm', 'Mineral Wool Thermal Core'],
      finishes: ['Signal Red / Safety Navy Powder Coat', 'Industrial Grey Epoxy Finish'],
      applications: ['Fire Stairwells', 'Boiler & Transformer Rooms', 'Chemical Storage Partitioning', 'Factory Exit Corridors'],
      keyFeatures: [
        'Heat-activated expanding intumescent edge seal restricts smoke and flame spread',
        'Clear fire-rated wired or ceramic vision panel for corridor visibility',
        'Heavy-duty hydraulic door closer ensures positive self-latching',
      ],
      fireRating: 'Illustrative: 60–120 Min Configuration',
      acousticRating: 'Up to 36 dB (Illustrative)',
      isFeatured: true,
      displayOrder: 3,
    },
    {
      name: 'SP-CR300 Modular Flush Cleanroom Steel Door',
      slug: 'sp-cr300-modular-cleanroom-steel-door',
      sku: 'SP-CR300',
      category: catMap['cleanroom-doors']._id,
      categorySlug: 'cleanroom-doors',
      shortDescription:
        'Zero-ledge hygienic flush doorset with double-glazed flush vision glass and airtight silicone perimeter sealing for controlled environments.',
      description:
        'Tailored for modular cleanroom partitions and GMP environments, the SP-CR300 eliminates dust traps with completely flush glazing beads, smooth antibacterial powder coating, and automatic drop-bottom air sealing.',
      images: ['/images/door-cleanroom.png', '/images/hero-cleanroom-doors.png'],
      specifications: [
        { label: 'Leaf Thickness', value: '50', unit: 'mm Flush Panel Integration', isIllustrative: true },
        { label: 'Construction', value: 'GI / SS304 Flush Skin with Silicone Air Seals', unit: '', isIllustrative: true },
        { label: 'Vision Window', value: 'Double-Glazed Flush Toughened Glass w/ Desiccant', unit: '', isIllustrative: true },
        { label: 'Bottom Seal', value: 'Concealed Automatic Mechanical Drop Seal', unit: '', isIllustrative: true },
        { label: 'Interlock Readiness', value: 'Pre-wired Conduit for Mag-Lock & LED Status', unit: '', isIllustrative: true },
      ],
      availableSizes: ['900 x 2100 mm', '1000 x 2100 mm', '1500 x 2100 mm', '1800 x 2200 mm'],
      materials: ['Pre-Coated GI Steel', 'SS304 / SS316 Grade Stainless Steel'],
      finishes: ['Cleanroom Off-White + Navy Trim', 'Antibacterial Powder Coat', 'Satin Brushed SS'],
      applications: ['Pharmaceutical Manufacturing', 'Biotech Laboratories', 'Hospital Operation Zones', 'Food Processing Clean Areas'],
      keyFeatures: [
        'Totally flush frame-to-wall profile prevents particulate accumulation',
        'Supports 2-door and 3-door electromagnetic airlock interlocking systems',
        'Chemical-resistant finish withstands routine sanitization wipe-downs',
      ],
      fireRating: 'Optional 60 Min Core Variant',
      acousticRating: 'Up to 35 dB (Illustrative)',
      isFeatured: true,
      isNewArrival: true,
      displayOrder: 4,
    },
    {
      name: 'SP-AC48 Acoustic Soundproof Industrial Steel Door',
      slug: 'sp-ac48-acoustic-soundproof-steel-door',
      sku: 'SP-AC48',
      category: catMap['acoustic-doors']._id,
      categorySlug: 'acoustic-doors',
      shortDescription:
        'High-mass multi-composite acoustic steel doorset engineered with dual compression seals and cam-lift hinges for extreme noise reduction.',
      description:
        'Built for generator enclosures, engine test cells, compressor halls, and industrial control rooms, the SP-AC48 pairs damped steel mass layers with continuous magnetic/compression perimeter gaskets to dramatically attenuate airborne sound transmission.',
      images: ['/images/door-acoustic.png', '/images/hero-heavy-doors.png'],
      specifications: [
        { label: 'Illustrative Acoustic Target', value: 'STC 42 - 48', unit: 'dB (Configuration Dependent)', isIllustrative: true },
        { label: 'Leaf Thickness', value: '68 - 80', unit: 'mm Multi-Layer Core', isIllustrative: true },
        { label: 'Internal Core', value: 'Dual-Density Rockwool + Viscoelastic Mass Barrier', unit: '', isIllustrative: true },
        { label: 'Gasket System', value: 'Dual Perimeter EPDM Compression Seals', unit: '', isIllustrative: true },
        { label: 'Latch Hardware', value: 'Heavy-Duty Cam-Action Compression Handle', unit: '', isIllustrative: true },
      ],
      availableSizes: ['1000 x 2100 mm', '1200 x 2200 mm', '1800 x 2400 mm', 'Custom Engineered Portals'],
      materials: ['Heavy-Gauge Acoustic Damped Steel', 'Multi-Layer Acoustic Core'],
      finishes: ['Slate Navy Industrial Coat', 'Matte Charcoal Steel'],
      applications: ['Turbine & Generator Rooms', 'Acoustic Testing Labs', 'Automotive Dyno Bays', 'Control Rooms'],
      keyFeatures: [
        'Cam-lift hinges ensure airtight threshold compression upon closing',
        'Optional acoustic laminated double vision glass port',
        'Minimal flanking transmission through grouted heavy steel frame',
      ],
      fireRating: 'Optional Fire + Acoustic Combo',
      acousticRating: 'Illustrative: STC 42–48 dB',
      isFeatured: true,
      isNewArrival: true,
      displayOrder: 5,
    },
    {
      name: 'SP-SL800 Heavy-Duty Horizontal Sliding Industrial Door',
      slug: 'sp-sl800-horizontal-sliding-industrial-door',
      sku: 'SP-SL800',
      category: catMap['sliding-industrial-doors']._id,
      categorySlug: 'sliding-industrial-doors',
      shortDescription:
        'Wide-span manual or motorized sliding steel door on precision overhead galvanized roller tracks for high-bay factories and warehouses.',
      description:
        'Engineered to seal large factory bays without consuming swing floor area. The SP-SL800 features modular vertical ribbed steel panels suspended from heavy-duty sealed bearing trolleys inside a reinforced overhead track beam.',
      images: ['/images/door-sliding-auto.png', '/images/hero-manufacturing-plant.png'],
      specifications: [
        { label: 'Span Capacity', value: 'Up to 6000 x 5000', unit: 'mm (Illustrative)', isIllustrative: true },
        { label: 'Panel Thickness', value: '60 - 80', unit: 'mm Insulated Steel', isIllustrative: true },
        { label: 'Track Hardware', value: 'Heavy-Duty Galvanized Box Track & Dual Bearing Trolleys', unit: '', isIllustrative: true },
        { label: 'Operation Mode', value: 'Manual Push / Chain Hoist / Motorized PLC', unit: '', isIllustrative: true },
      ],
      availableSizes: ['2500 x 3000 mm', '3500 x 4000 mm', '4500 x 4500 mm', 'Custom Mega-Bay Spans'],
      materials: ['Ribbed Galvanized Steel', 'PUF / Rockwool Core'],
      finishes: ['Deep Navy + Safety Yellow Bumper Edge', 'Metallic Silver-Grey'],
      applications: ['Logistics & Warehousing', 'Loading Docks', 'Shipbuilding & Aerospace Hangars', 'Automotive Paint Shops'],
      keyFeatures: [
        'Zero floor-track obstruction option with concealed floor guide rollers',
        'Safety edge bumper stops and emergency manual declutch mechanism',
        'Available in single-slide and bi-parting center-opening configurations',
      ],
      fireRating: 'Optional Fusible-Link Fire Sliding Variant',
      acousticRating: 'Up to 34 dB (Illustrative)',
      isFeatured: true,
      displayOrder: 6,
    },
    {
      name: 'SP-AT600 Automated PLC-Interlocked Industrial Access Door',
      slug: 'sp-at600-automated-industrial-door',
      sku: 'SP-AT600',
      category: catMap['automatic-industrial-doors']._id,
      categorySlug: 'automatic-industrial-doors',
      shortDescription:
        'Brushless DC motorized automatic swing or sliding industrial door with radar motion sensors, safety beams, and RFID/interlock control.',
      description:
        'Combines heavy steel door resilience with hands-free industrial automation. Equipped with high-torque brushless drive units rated for continuous duty, dual photocell safety curtains, and programmable opening speeds for material handling routes.',
      images: ['/images/door-sliding-auto.png', '/images/hero-cleanroom-doors.png'],
      specifications: [
        { label: 'Drive Unit', value: '24V Brushless Heavy-Duty Industrial Operator', unit: '', isIllustrative: true },
        { label: 'Activation Options', value: 'Microwave Radar / RFID / Push-Plate / PLC Signal', unit: '', isIllustrative: true },
        { label: 'Safety Devices', value: 'Dual Infrared Curtain + Auto-Reverse Obstruction Sense', unit: '', isIllustrative: true },
        { label: 'Power Backup', value: 'Optional UPS Battery Failsafe Mode', unit: '', isIllustrative: true },
      ],
      availableSizes: ['1200 x 2200 mm', '1800 x 2400 mm', '2400 x 2800 mm', '3000 x 3200 mm'],
      materials: ['Powder-Coated GI Steel', 'SS304 Cleanroom Grade'],
      finishes: ['Corporate Navy RAL 5003', 'Brushed Stainless Steel'],
      applications: ['Automated AGV Corridors', 'Cleanroom Airlocks', 'Food Processing Lines', 'High-Traffic Warehouses'],
      keyFeatures: [
        'Seamless hands-free traffic flow for forklifts, trolleys, and AGVs',
        'Adjustable hold-open timers and cleanroom interlock integration',
        'Manual break-out or clutch release during power outages',
      ],
      fireRating: 'Fail-Safe Fire Alarm Integration Ready',
      acousticRating: 'Up to 34 dB (Illustrative)',
      isNewArrival: true,
      displayOrder: 7,
    },
    {
      name: 'SP-CS950 Custom Oversized & Split-Portal Heavy Steel Door',
      slug: 'sp-cs950-custom-oversized-heavy-steel-door',
      sku: 'SP-CS950',
      category: catMap['customized-heavy-doors']._id,
      categorySlug: 'customized-heavy-doors',
      shortDescription:
        'Engineered-to-order oversized portals, crane-way doors, transom panels, and asymmetric unequal-leaf doorsets.',
      description:
        'When standard doorway sizes fall short, SP INDUSTRIES fabricates bespoke structural steel doorsets engineered directly from site structural drawings—including removable transoms for machinery rigging and unequal traffic/equipment leaf ratios.',
      images: ['/images/hero-heavy-doors.png', '/images/hero-manufacturing-plant.png'],
      specifications: [
        { label: 'Custom Width / Height', value: 'Fabricated to Exact Site Aperture Drawings', unit: '', isIllustrative: true },
        { label: 'Structural Reinforcement', value: 'Tubular Steel Stiffener Subframe', unit: '', isIllustrative: true },
        { label: 'Configuration Options', value: 'Unequal Leaf / Removable Header / Dutch Split Leaf', unit: '', isIllustrative: true },
        { label: 'Anchoring', value: 'Heavy-Duty Masonry / Structural I-Beam Weld Anchors', unit: '', isIllustrative: true },
      ],
      availableSizes: ['Custom Engineered 900 mm to 6000 mm+'],
      materials: ['2.0–3.0 mm Heavy Plate Steel', 'GI / Corten / Stainless Options'],
      finishes: ['Zinc-Rich Marine Primer + Polyurethane Topcoat', 'Custom RAL'],
      applications: ['Heavy Equipment Rigging Bays', 'Power Substations', 'Process Refineries', 'Custom Construction Retrofits'],
      keyFeatures: [
        'Site measurement & CAD general arrangement (GA) drawing support',
        'Removable bolted top panels for seasonal crane/transformer entry',
        'Engineered weight-balanced pivot or thrust-bearing hinge systems',
      ],
      fireRating: 'Custom Project-Specified',
      acousticRating: 'Custom Project-Specified',
      displayOrder: 8,
    },
    {
      name: 'SP-SC700 High-Security Multi-Bolt Industrial Steel Door',
      slug: 'sp-sc700-high-security-industrial-steel-door',
      sku: 'SP-SC700',
      category: catMap['security-doors']._id,
      categorySlug: 'security-doors',
      shortDescription:
        'Forced-entry resistant heavy plate steel security door featuring 3-way multi-bolt locking and anti-pry hinge dog-bolts.',
      description:
        'Purpose-built for restricted plant control hubs, high-value inventory vaults, data server rooms, and bonded industrial storage. Heavy outer armor skin, anti-drill lock plates, and full-length interlocking astragals deter mechanical attack.',
      images: ['/images/door-security-special.png', '/images/door-heavy-duty.png'],
      specifications: [
        { label: 'Leaf Construction', value: '2.0 - 3.0 mm Steel Armor Skin + Internal Grid', unit: '', isIllustrative: true },
        { label: 'Locking System', value: '3-Way Multi-Point Deadbolt + Anti-Drill Escutcheon', unit: '', isIllustrative: true },
        { label: 'Hinge Protection', value: 'Concealed Pin + Anti-Cut Dog Bolts', unit: '', isIllustrative: true },
        { label: 'Access Control Ready', value: 'Biometric / Electronic Fail-Secure Strike Integration', unit: '', isIllustrative: true },
      ],
      availableSizes: ['1000 x 2100 mm', '1200 x 2200 mm', '1800 x 2400 mm'],
      materials: ['Heavy Structural Carbon Steel', 'Hardened Manganese Lock Guard'],
      finishes: ['Matte Charcoal Navy', 'Armored Graphite Powder Coat'],
      applications: ['High-Value Storage Vaults', 'IT & SCADA Control Rooms', 'Defense & Aerospace Contractors', 'Substation Control Bays'],
      keyFeatures: [
        'Full-height anti-jemmy lip protects latch gap against prying',
        'Compatible with electronic access logs and interlock switches',
        'Heavy concealed frame anchors into RCC concrete walls',
      ],
      fireRating: 'Optional Dual Fire + Security Build',
      acousticRating: 'Up to 40 dB (Illustrative)',
      isFeatured: false,
      displayOrder: 9,
    },
    {
      name: 'SP-SP900 Hermetic Pressure-Sealed & Cold-Zone Door',
      slug: 'sp-sp900-hermetic-special-purpose-door',
      sku: 'SP-SP900',
      category: catMap['special-purpose-industrial-doors']._id,
      categorySlug: 'special-purpose-industrial-doors',
      shortDescription:
        'Specialized pneumatic/cam-compression hermetic doorset and thermal cold-chain door for containment labs and temperature-controlled zones.',
      description:
        'Engineered for mission-critical containment facilities, negative/positive differential cleanrooms, and insulated cold processing chambers requiring near-zero air leakage or thermal bridging.',
      images: ['/images/door-cleanroom.png', '/images/door-security-special.png'],
      specifications: [
        { label: 'Sealing Mechanism', value: '4-Sided Silicone Compression / Inflatable Gasket Option', unit: '', isIllustrative: true },
        { label: 'Thermal Insulation (Cold)', value: 'High-Density PUF Core 80-120 mm (Illustrative)', unit: '', isIllustrative: true },
        { label: 'Pressure Differential', value: 'Designed for High Positive/Negative Delta-P Zones', unit: '', isIllustrative: true },
        { label: 'Surface Material', value: 'SS316 / SS304 / Antimicrobial Coated Steel', unit: '', isIllustrative: true },
      ],
      availableSizes: ['1000 x 2100 mm', '1400 x 2200 mm', '2000 x 2500 mm'],
      materials: ['SS304 / SS316 Stainless Steel', 'High-Density Thermal Core'],
      finishes: ['Hairline Brushed SS304', 'Sterile White / Navy Cleanroom Finish'],
      applications: ['BSL Containment Laboratories', 'Food Cold Storage & Blast Chillers', 'Radiology / Shielded Rooms', 'Precision Metrology Labs'],
      keyFeatures: [
        'Thermal break frame option prevents condensation in cold-chain facilities',
        'Airtight compression cam handles preserve room pressure gradients',
        'Optional lead-lined core configuration for imaging/X-ray protection',
      ],
      fireRating: 'Project-Specified Variant',
      acousticRating: 'Up to 40 dB (Illustrative)',
      displayOrder: 10,
    },
  ];
}

const SERVICES_SEED = [
  {
    title: 'Custom Door Manufacturing',
    slug: 'custom-door-manufacturing',
    shortDescription:
      'Precision CNC sheet-metal fabrication, internal structural reinforcement, welding, and industrial powder-coating tailored to exact project specifications.',
    description:
      'Our manufacturing workflow combines CNC laser cutting, multi-axis press-brake forming, precision TIG/MIG welding, and multi-stage powder coating to produce doorsets engineered for decades of industrial operation.',
    iconName: 'Factory',
    image: '/images/hero-manufacturing-plant.png',
    deliverables: [
      'Project-specific General Arrangement (GA) CAD drawings',
      'Custom door frame profiles for RCC, brick, or modular wall panels',
      'Factory-fitted hardware cutouts and reinforcement plates',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Specification & Drawing Sign-Off', description: 'Verify wall openings, swing direction, and operational duty class.' },
      { stepNumber: 2, title: 'CNC Fabrication & Assembly', description: 'Laser cutting, bending, infill bonding, and robotic/manual precision welding.' },
      { stepNumber: 3, title: 'Surface Treatment & QC', description: 'Multi-stage pre-treatment, powder coating, and hardware fitment inspection.' },
    ],
    industries: ['Manufacturing', 'Pharmaceutical', 'Warehousing', 'Automotive'],
    displayOrder: 1,
  },
  {
    title: 'Industrial Door Installation',
    slug: 'industrial-door-installation',
    shortDescription:
      'On-site anchor grouting, laser plumb alignment, hardware calibration, and operational handover by trained industrial installation crews.',
    description:
      'Proper alignment determines the longevity of heavy-duty doors. Our site teams handle structural frame anchoring, concrete/mortar grouting, acoustic/cleanroom seal calibration, and automated operator commissioning.',
    iconName: 'HardHat',
    image: '/images/project-facility-corridor.png',
    deliverables: [
      'Laser-leveled frame erection and chemical/expansion anchor fixing',
      'Drop-seal, closer tension, and panic hardware calibration',
      'Site handover checklist and operational demonstration',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Site Aperture Survey', description: 'Confirm lintel levels, floor finish datum, and electrical conduits.' },
      { stepNumber: 2, title: 'Frame Installation & Grouting', description: 'Secure frame plumb and square before leaf hanging.' },
      { stepNumber: 3, title: 'Commissioning & Sign-off', description: 'Test latching, interlock logic, and clearance gaps.' },
    ],
    industries: ['Construction', 'Engineering', 'Healthcare', 'Commercial Facilities'],
    displayOrder: 2,
  },
  {
    title: 'Door Maintenance',
    slug: 'door-maintenance',
    shortDescription:
      'Scheduled preventive maintenance programs covering hinge lubrication, seal integrity, closer adjustment, and motor diagnostics.',
    description:
      'High-cycle industrial doors require periodic preventive checks to avoid unplanned plant downtime or compliance lapses. We offer annual maintenance contracts (AMC) and scheduled inspection visits.',
    iconName: 'ClipboardCheck',
    image: '/images/door-heavy-duty.png',
    deliverables: [
      'Hinge, pivot, and overhead track bearing inspection',
      'Perimeter gasket and intumescent/acoustic seal replacement',
      'Door closer, panic bar, and automation safety beam calibration',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Multi-Point Audit', description: 'Inspect structural frame welds, leaf alignment, and wear items.' },
      { stepNumber: 2, title: 'Calibration & Lubrication', description: 'Re-tension closers, torque hinges, and clean tracks.' },
      { stepNumber: 3, title: 'Service Report', description: 'Document condition status and spare recommendations.' },
    ],
    industries: ['Food Processing', 'Pharmaceutical', 'Warehousing', 'Manufacturing'],
    displayOrder: 3,
  },
  {
    title: 'Repair & Replacement',
    slug: 'repair-and-replacement',
    shortDescription:
      'Rapid structural repair, forklift-impact leaf replacement, hardware retrofitting, and upgrade of aging facility doorsets.',
    description:
      'Minimize plant disruption when warehouse or factory doors sustain impact damage or hardware wear. We supply replacement door leaves matched to existing frames, upgrade manual doors to automated operators, and restore seal performance.',
    iconName: 'Wrench',
    image: '/images/door-sliding-auto.png',
    deliverables: [
      'Damaged leaf, glass lite, and perimeter seal replacement',
      'Panic hardware and heavy-duty closer retrofits',
      'Motorized drive & safety sensor upgrades',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Damage Assessment', description: 'Measure existing frame condition and salvageable hardware.' },
      { stepNumber: 2, title: 'Fast-Track Fabrication', description: 'Build exact-match replacement leaves or spare assemblies.' },
      { stepNumber: 3, title: 'Quick Turnaround Swap', description: 'Install during scheduled plant shutdown windows.' },
    ],
    industries: ['Warehousing', 'Automotive', 'Manufacturing'],
    displayOrder: 4,
  },
  {
    title: 'Technical Consultation',
    slug: 'technical-consultation',
    shortDescription:
      'Engineering guidance on door schedules, acoustic attenuation targets, cleanroom airlock layouts, and hardware ironmongery selection.',
    description:
      'Work directly with our technical engineers during architectural design or plant expansion phases to optimize opening sizes, traffic ergonomics, fire-zone partitioning, and lifecycle cost.',
    iconName: 'Compass',
    image: '/images/hero-cleanroom-doors.png',
    deliverables: [
      'Complete building door schedule review and optimization',
      'Ironmongery & access-control compatibility matrices',
      'Wall-interface section details for cleanrooms and masonry bays',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Blueprint Review', description: 'Analyze architectural plans and workflow traffic.' },
      { stepNumber: 2, title: 'Spec Engineering', description: 'Recommend door series, gauges, and seal configurations.' },
      { stepNumber: 3, title: 'BOQ Preparation', description: 'Deliver itemized technical bill of quantities.' },
    ],
    industries: ['Engineering', 'Construction', 'Pharmaceutical', 'Healthcare'],
    displayOrder: 5,
  },
  {
    title: 'Customized Engineering Solutions',
    slug: 'customized-engineering-solutions',
    shortDescription:
      'Special non-standard geometries, blast/pressure reinforcement, radiation shielding prep, and interlocking cleanroom airlock packages.',
    description:
      'For openings that defy off-the-shelf catalogues, SP INDUSTRIES develops tailored mechanical doorsets—including split Dutch doors, overhead crane-clearance headers, and PLC-integrated multi-door interlock systems.',
    iconName: 'Cpu',
    image: '/images/door-security-special.png',
    deliverables: [
      'Bespoke structural frame and reinforcement engineering',
      'Custom stainless steel and chemical-resistant coatings',
      'PLC interlock wiring and indicator assemblies',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Challenge Brief', description: 'Capture pressure, thermal, acoustic, or spatial constraints.' },
      { stepNumber: 2, title: '3D / CAD Prototyping', description: 'Design custom hinge loads and framing anchorages.' },
      { stepNumber: 3, title: 'Fabrication & Testing', description: 'Validate fit and operation prior to dispatch.' },
    ],
    industries: ['Engineering', 'Pharmaceutical', 'Automotive', 'Manufacturing'],
    displayOrder: 6,
  },
  {
    title: 'After-Sales Support',
    slug: 'after-sales-support',
    shortDescription:
      'Dedicated spare-parts availability, technical helpline, hardware warranty coordination, and responsive field service support.',
    description:
      'Our commitment continues long after installation handover. SP INDUSTRIES stocks critical replacement gaskets, cam handles, closers, panic bars, and sliding rollers to keep your industrial operations moving safely.',
    iconName: 'Headphones',
    image: '/images/door-acoustic.png',
    deliverables: [
      'Genuine OEM spare hardware and perimeter seals inventory',
      'Remote troubleshooting and field technician dispatch',
      'Lifecycle upgrade pathways as facility requirements evolve',
    ],
    processSteps: [
      { stepNumber: 1, title: 'Ticket & SKU Lookup', description: 'Identify exact door build via project reference.' },
      { stepNumber: 2, title: 'Spare Dispatch / Visit', description: 'Ship verified hardware or schedule site engineer.' },
      { stepNumber: 3, title: 'Follow-Up Verification', description: 'Confirm full operational restoration.' },
    ],
    industries: ['All Industrial & Commercial Sectors'],
    displayOrder: 7,
  },
];

const PROJECTS_SEED = [
  {
    title: 'Demonstration Showcase: Multi-Bay Heavy Manufacturing Access Corridor',
    slug: 'demo-multi-bay-heavy-manufacturing-corridor',
    sector: 'Manufacturing',
    location: 'Demonstration Layout — Industrial Plant Model',
    completionYear: 'Demonstration Showcase',
    doorTypesUsed: ['SP-HD900 Heavy-Duty Double Doors', 'SP-SL800 Horizontal Sliding Door'],
    scopeSummary:
      'Illustrative facility layout demonstrating integrated heavy-duty personnel doorsets and wide-span forklift sliding portals along an industrial production bay.',
    description:
      'This demonstration showcase illustrates how SP INDUSTRIES coordinates heavy-duty double leaf personnel exits alongside motorized overhead-track warehouse sliding bays to separate pedestrian traffic from material handling routes.',
    images: ['/images/project-facility-corridor.png', '/images/hero-heavy-doors.png'],
    clientLabel: 'Demonstration Capability Showcase (Non-Client Placeholder)',
    isDemonstration: true,
    isFeatured: true,
    displayOrder: 1,
  },
  {
    title: 'Demonstration Showcase: Pharmaceutical Cleanroom Airlock Suite',
    slug: 'demo-pharmaceutical-cleanroom-airlock-suite',
    sector: 'Pharmaceutical',
    location: 'Demonstration Layout — Cleanroom Zone Model',
    completionYear: 'Demonstration Showcase',
    doorTypesUsed: ['SP-CR300 Flush Cleanroom Doors', 'SP-AT600 Interlocked Access Doors'],
    scopeSummary:
      'Illustrative cleanroom corridor presentation featuring flush double-glazed doorsets integrated with modular cleanroom wall panels and dual-door interlock indicators.',
    description:
      'Demonstrates flush hygienic doorway integration, cleanroom vision glazing, concealed drop-bottom seals, and electromagnetic airlock interlock logic designed for controlled pharmaceutical and healthcare zones.',
    images: ['/images/hero-cleanroom-doors.png', '/images/door-cleanroom.png'],
    clientLabel: 'Demonstration Capability Showcase (Non-Client Placeholder)',
    isDemonstration: true,
    isFeatured: true,
    displayOrder: 2,
  },
  {
    title: 'Demonstration Showcase: Acoustic & Fire-Compartment Utility Plant',
    slug: 'demo-acoustic-fire-utility-plant',
    sector: 'Engineering',
    location: 'Demonstration Layout — Utility & Generator Block',
    completionYear: 'Demonstration Showcase',
    doorTypesUsed: ['SP-AC48 Acoustic Doors', 'SP-FR120 Fire-Rated Exit Doors'],
    scopeSummary:
      'Representative engineering installation demonstrating sound-attenuating doorsets for mechanical rooms paired with panic-bar egress doors.',
    description:
      'Illustrates acoustic compression sealing around high-noise machinery zones alongside clearly marked emergency fire egress corridors.',
    images: ['/images/door-acoustic.png', '/images/door-fire-rated.png'],
    clientLabel: 'Demonstration Capability Showcase (Non-Client Placeholder)',
    isDemonstration: true,
    isFeatured: true,
    displayOrder: 3,
  },
  {
    title: 'Demonstration Showcase: CNC Door Fabrication & Quality Assembly Line',
    slug: 'demo-cnc-fabrication-quality-assembly',
    sector: 'Manufacturing',
    location: 'SP INDUSTRIES Production Floor Capability',
    completionYear: 'Capabilities Showcase',
    doorTypesUsed: ['SP-ST450 Steel Doors', 'SP-CS950 Custom Oversized Doors'],
    scopeSummary:
      'Overview of sheet-metal forming, internal channel reinforcement, surface finishing, and hardware pre-fit inspection workflows.',
    description:
      'Showcases the fabrication precision behind SP INDUSTRIES heavy doorsets—from heavy-gauge steel forming and internal stiffener bonding to final dimensional verification prior to dispatch.',
    images: ['/images/hero-manufacturing-plant.png', '/images/door-steel-commercial.png'],
    clientLabel: 'Capability Demonstration Gallery',
    isDemonstration: true,
    isFeatured: false,
    displayOrder: 4,
  },
];

const TESTIMONIALS_SEED = [
  {
    authorName: 'Plant Engineering Lead (Editable Sample Slot)',
    role: 'Maintenance & Facilities Head — Sample Placeholder',
    companyLabel: 'Industrial Manufacturing Facility [Editable in Admin]',
    sector: 'Manufacturing',
    rating: 5,
    quote:
      'Illustrative testimonial placeholder: Administrators can replace this sample slot with verified client feedback after project handover and client authorization.',
    isVerified: false,
    isSampleTemplate: true,
    isFeatured: true,
    isActive: true,
    displayOrder: 1,
  },
  {
    authorName: 'Project Consultant (Editable Sample Slot)',
    role: 'Cleanroom MEP Coordinator — Sample Placeholder',
    companyLabel: 'Pharmaceutical Facility Project [Editable in Admin]',
    sector: 'Pharmaceutical',
    rating: 5,
    quote:
      'Illustrative testimonial placeholder: Use the Admin Content Manager to publish genuine client reviews and mark them as Verified Client Feedback.',
    isVerified: false,
    isSampleTemplate: true,
    isFeatured: true,
    isActive: true,
    displayOrder: 2,
  },
];

function makePromotionsSeed(prodMap) {
  const hdDoor = prodMap['sp-hd900-heavy-duty-reinforced-double-door'];
  const crDoor = prodMap['sp-cr300-modular-cleanroom-steel-door'];
  const acDoor = prodMap['sp-ac48-acoustic-soundproof-steel-door'];

  return [
    {
      title: 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
      subtitle:
        'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
      badgeText: 'HEAVY-DUTY STEEL DOORSETS',
      description:
        'Precision-engineered heavy steel, fire-rated, cleanroom, acoustic, and motorized sliding doors manufactured to match demanding industrial environments.',
      ctaText: 'Explore Our Products',
      ctaLink: '/products',
      bannerImage: '/images/hero-heavy-doors.png',
      placement: 'hero_slide',
      linkedProduct: hdDoor?._id || null,
      accentTheme: 'navy',
      priority: 10,
      isActive: true,
    },
    {
      title: 'CLEANROOM & PHARMA AIRTIGHT ACCESS SYSTEMS',
      subtitle:
        'Flush double-glazed hygienic doorsets engineered for modular cleanrooms, laboratories, and healthcare corridors.',
      badgeText: 'CLEANROOM SOLUTIONS',
      description:
        'Zero-ledge flush vision glazing, drop-bottom air seals, and PLC interlock compatibility for contamination-controlled zones.',
      ctaText: 'View Cleanroom Doors',
      ctaLink: '/products?category=cleanroom-doors',
      bannerImage: '/images/hero-cleanroom-doors.png',
      placement: 'hero_slide',
      linkedProduct: crDoor?._id || null,
      accentTheme: 'steel',
      priority: 9,
      isActive: true,
    },
    {
      title: 'CUSTOM CNC FABRICATION & TURNKEY DOOR INSTALLATION',
      subtitle:
        'From site opening surveys and GA drawings to precision powder-coated steel assembly and scheduled maintenance.',
      badgeText: 'MANUFACTURING EXCELLENCE',
      description:
        'Built-to-order heavy doorsets supported by engineering consultation, site anchoring, and responsive after-sales service.',
      ctaText: 'Request a Free Quote',
      ctaLink: '/contact?tab=quote',
      bannerImage: '/images/hero-manufacturing-plant.png',
      placement: 'hero_slide',
      priority: 8,
      isActive: true,
    },
    {
      title: 'Bulk Plant & Project Procurement Campaign — Priority Production Slots Available',
      subtitle: 'Download our Engineering Product Catalogue PDF or request a custom BOQ quotation.',
      badgeText: 'CAMPAIGN',
      offerCode: 'SP-PLANT-BOQ',
      ctaText: 'Request Project Quote',
      ctaLink: '/contact?tab=quote',
      bannerImage: '/images/hero-manufacturing-plant.png',
      placement: 'top_strip',
      accentTheme: 'amber',
      priority: 10,
      isActive: true,
    },
    {
      title: 'PRODUCT OF THE MONTH: SP-HD900 Heavy-Duty Reinforced Double Door',
      subtitle:
        'Engineered for heavy forklift traffic, extreme daily cycles, and robust plant security.',
      badgeText: 'PRODUCT OF THE MONTH',
      description:
        'Featuring 55–65 mm heavy-gauge galvanized steel leaf construction, internal Z-channel stiffeners, stainless ball-bearing hinges, and panic egress compatibility.',
      offerCode: 'HD900-FEATURED',
      ctaText: 'Inspect Full Specifications',
      ctaLink: `/products/${hdDoor?.slug || 'sp-hd900-heavy-duty-reinforced-double-door'}`,
      bannerImage: '/images/door-heavy-duty.png',
      placement: 'product_spotlight',
      linkedProduct: hdDoor?._id || null,
      accentTheme: 'navy',
      priority: 10,
      isActive: true,
    },
    {
      title: 'NEW SERIES ANNOUNCEMENT: SP-AC48 Acoustic & SP-CR300 Cleanroom Doors',
      subtitle:
        'Expanded manufacturing capacity for high-STC acoustic barriers and flush cleanroom airlock packages.',
      badgeText: 'NEW PRODUCT RELEASE',
      description:
        'Custom-engineered acoustic compression gaskets and modular cleanroom flush frames ready for rapid BOQ estimation and site dispatch.',
      offerCode: 'NEW-2026-SERIES',
      ctaText: 'Explore New Releases',
      ctaLink: `/products/${acDoor?.slug || 'sp-ac48-acoustic-soundproof-steel-door'}`,
      bannerImage: '/images/door-acoustic.png',
      placement: 'new_arrival',
      linkedProduct: acDoor?._id || null,
      accentTheme: 'steel',
      priority: 9,
      isActive: true,
    },
    {
      title: 'Turnkey Factory Retrofit & Multi-Door Package Promotion',
      subtitle:
        'Upgrading 5+ facility openings? Schedule a complimentary technical site door audit and consolidated quotation.',
      badgeText: 'SPECIAL OFFER BANNER',
      description:
        'Consolidated fabrication scheduling for plant expansions, warehouse retrofits, and fire-compartment upgrades with optional AMC coverage.',
      offerCode: 'RETROFIT-AUDIT',
      ctaText: 'Book Technical Consultation',
      ctaLink: '/contact?tab=quote',
      bannerImage: '/images/project-facility-corridor.png',
      placement: 'promo_section',
      accentTheme: 'amber',
      priority: 9,
      isActive: true,
    },
  ];
}

const SETTINGS_SEED = {
  singletonKey: 'primary',
  companyName: 'SP INDUSTRIES',
  tagline: 'Heavy Doors Manufacturing & Industrial Solutions',
  heroHeadline: 'ENGINEERING STRONGER SPACES WITH SP INDUSTRIES',
  heroSubheadline:
    'Premium Heavy-Duty Doors. Reliable Industrial Solutions. Built for Strength, Safety and Performance.',
  aboutSummary:
    'SP INDUSTRIES is a specialized industrial manufacturer focused on heavy-duty steel doors, fire-rated doorsets, cleanroom access portals, acoustic barriers, and custom-engineered industrial door systems. Every doorset is fabricated for structural reliability, clean integration, and long-term operational safety.',
  mission:
    'To engineer and deliver durable, high-precision heavy industrial door systems that safeguard people, processes, and critical industrial assets across every facility we serve.',
  vision:
    'To stand as a trusted engineering partner for industrial architects, plant builders, and facility operators seeking dependable, made-to-spec door solutions.',
  historySummary:
    'Founded around precision sheet-metal engineering and heavy structural fabrication, SP INDUSTRIES combines disciplined shop-floor manufacturing with site-ready installation and lifecycle maintenance support. (Company milestones & founding details are editable via Admin Settings.)',
  qualityCommitment:
    'Every doorset passes raw material gauge inspection, weld integrity checks, dimensional squareness verification, coating thickness measurement, and hardware actuation testing prior to dispatch.',
  safetyCommitment:
    'From pinch-safe vision panels and panic egress mechanisms to safety-edge automated drives, we engineer industrial access solutions that prioritize operator safety and plant compliance.',
  address: 'Plot No. [Editable Placeholder], Industrial Estate Phase II',
  city: 'Industrial Hub (Editable)',
  state: 'Maharashtra (Editable)',
  country: 'India',
  postalCode: '400000',
  phone: '+91-000-000-0000 (Placeholder)',
  secondaryPhone: '+91-000-000-0001 (Placeholder)',
  whatsappNumber: process.env.DEFAULT_WHATSAPP_NUMBER || '910000000000',
  email: 'info@spindustries-example.com',
  salesEmail: 'sales@spindustries-example.com',
  businessHours: 'Monday – Saturday: 09:00 AM – 06:30 PM (Editable)',
  mapEmbedUrl:
    'https://www.openstreetmap.org/export/embed.html?bbox=72.80%2C19.05%2C72.95%2C19.15&layer=mapnik',
  googleMapsLink: 'https://maps.google.com/?q=Industrial+Estate',
  socialLinks: {
    linkedin: 'https://www.linkedin.com',
    facebook: 'https://www.facebook.com',
    instagram: 'https://www.instagram.com',
    youtube: 'https://www.youtube.com',
    twitter: '',
  },
  analytics: {
    googleAnalyticsId: process.env.VITE_GA_MEASUREMENT_ID || '',
    googleSearchConsoleMeta: process.env.VITE_GSC_VERIFICATION || '',
    metaPixelId: process.env.VITE_META_PIXEL_ID || '',
  },
  generalBrochureUrl: '/api/products/catalogue.pdf',
  // Strictly empty until administrator adds genuine verified records & uploaded documents
  certifications: [],
  awards: [],
  clientLogos: [],
  teamMembers: [
    {
      name: 'Engineering Director [Editable]',
      role: 'Head of Design & Door Engineering',
      department: 'Engineering & CAD',
      bio: 'Leads structural door engineering, custom aperture framing, and hardware compliance architecture. Edit via Admin Settings.',
      isPlaceholder: true,
    },
    {
      name: 'Manufacturing Head [Editable]',
      role: 'Plant Operations & Fabrication Manager',
      department: 'Production & Quality',
      bio: 'Oversees CNC sheet-metal processing, precision welding lines, powder-coating quality, and dispatch schedules. Edit via Admin Settings.',
      isPlaceholder: true,
    },
    {
      name: 'Projects & Service Lead [Editable]',
      role: 'Site Installation & After-Sales Manager',
      department: 'Field Services',
      bio: 'Coordinates on-site erection crews, cleanroom interlock commissioning, and preventive maintenance contracts. Edit via Admin Settings.',
      isPlaceholder: true,
    },
  ],
  manufacturingCapabilities: [
    {
      title: 'CNC Laser Cutting & Press-Brake Forming',
      description: 'High-accuracy sheet metal processing for crisp rebates, lock pockets, and structural frame profiles.',
      specHighlight: 'Tight Dimensional Tolerance',
    },
    {
      title: 'Reinforced Core Bonding & TIG Welding',
      description: 'Internal Z-channel stiffening, mineral wool / PUF / honeycomb infusion, and smooth continuous seam welds.',
      specHighlight: 'Heavy-Duty Structural Rigidity',
    },
    {
      title: 'Multi-Stage Surface Pre-Treatment & Powder Coating',
      description: 'Degreasing, phosphating, epoxy primer, and architectural RAL powder coat curing for corrosion resilience.',
      specHighlight: 'Industrial Corrosion Protection',
    },
    {
      title: 'Pre-Dispatch Hardware Fitment & Inspection',
      description: 'Shop-floor dry hanging, hinge torque checks, closer calibration, and automated drive functional validation.',
      specHighlight: 'Site-Ready Handover',
    },
  ],
  whyChooseUs: [
    {
      title: 'Heavy-Duty Engineering First',
      description: 'Reinforced thick-gauge steel builds engineered for continuous industrial duty cycles rather than light residential frames.',
      badge: 'Structural Strength',
    },
    {
      title: 'Custom Dimensions & Rapid Engineering',
      description: 'Tailored aperture sizing, wall-frame interfaces, vision lites, and hardware configurations built to your blueprints.',
      badge: 'Made-to-Order',
    },
    {
      title: 'End-to-End Turnkey Execution',
      description: 'Single-source accountability from CAD GA drawing sign-off and fabrication to on-site installation and AMC maintenance.',
      badge: 'Full Lifecycle',
    },
    {
      title: 'Transparent Technical Documentation',
      description: 'Clear differentiation between standard illustrative specs and project-verified test certifications & GA approvals.',
      badge: 'Engineering Integrity',
    },
  ],
};

async function seedDatabaseIfEmpty() {
  const adminEmail = (process.env.ADMIN_SEED_EMAIL || 'admin@spindustries.com').toLowerCase();
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'ChangeMe@SP2026!';
  const adminName = process.env.ADMIN_SEED_NAME || 'SP Industries Admin';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const admin = new Admin({
      name: adminName,
      email: adminEmail,
      role: 'superadmin',
      isActive: true,
    });
    await admin.setPassword(adminPassword);
    await admin.save();
    console.log(`[SEED] Created initial Admin user: ${adminEmail}`);
  }

  const settingsCount = await CompanySettings.countDocuments();
  if (settingsCount === 0) {
    await CompanySettings.create(SETTINGS_SEED);
    console.log('[SEED] Initialized CompanySettings');
  }

  let catMap = {};
  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0) {
    const createdCats = await Category.insertMany(CATEGORIES_SEED);
    createdCats.forEach((c) => {
      catMap[c.slug] = c;
    });
    console.log(`[SEED] Seeded ${createdCats.length} product categories`);
  } else {
    const existingCats = await Category.find().lean();
    existingCats.forEach((c) => {
      catMap[c.slug] = c;
    });
  }

  let prodMap = {};
  const productCount = await Product.countDocuments();
  if (productCount === 0 && Object.keys(catMap).length > 0) {
    const productsPayload = makeProductsSeed(catMap);
    const createdProds = await Product.insertMany(productsPayload);
    createdProds.forEach((p) => {
      prodMap[p.slug] = p;
    });
    console.log(`[SEED] Seeded ${createdProds.length} industrial door products`);
  } else {
    const existingProds = await Product.find().lean();
    existingProds.forEach((p) => {
      prodMap[p.slug] = p;
    });
  }

  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany(SERVICES_SEED);
    console.log(`[SEED] Seeded ${SERVICES_SEED.length} industrial services`);
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(PROJECTS_SEED);
    console.log(`[SEED] Seeded ${PROJECTS_SEED.length} demonstration showcase projects`);
  }

  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.insertMany(TESTIMONIALS_SEED);
    console.log('[SEED] Seeded editable testimonial placeholders');
  }

  if ((await PromotionalBanner.countDocuments()) === 0) {
    const promos = makePromotionsSeed(prodMap);
    await PromotionalBanner.insertMany(promos);
    console.log(`[SEED] Seeded ${promos.length} promotional campaigns & hero banners`);
  }
}

module.exports = {
  seedDatabaseIfEmpty,
  CATEGORIES_SEED,
  makeProductsSeed,
  SERVICES_SEED,
  PROJECTS_SEED,
  TESTIMONIALS_SEED,
  makePromotionsSeed,
  SETTINGS_SEED,
};
