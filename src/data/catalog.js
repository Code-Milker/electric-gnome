import dollyCartImg from '../assets/images/dolly-cart-fractal.jpg';
import evCanopyImg from '../assets/images/ev-solar-canopy.jpg';
import heroGnomesImg from '../assets/images/hero-electric-gnomes.jpg';
import fractalWoodlandImg from '../assets/images/fractal-gnome-woodland.jpg';

/**
 * Electric Gnome — Modular Solar Catalog & SE Wisconsin Economic Constants
 * Edit pricing, capacities, and utility constants here to update the entire site.
 */

export const SE_WI_CONSTANTS = {
  // We Energies residential flat rate (Rg-1) as of 2026 ($0.19342/kWh)
  weEnergiesRate2026: 0.1934,
  // Approved 2027 rate ($0.205/kWh) and historical escalation (~5.5%/yr)
  weEnergiesRate2027: 0.205,
  weEnergiesPeakTOU: 0.3008,
  annualRateEscalation: 0.055,
  // Southeast Wisconsin solar yield (Milwaukee/Waukesha avg ~1,220 kWh per kW DC/yr)
  wiSolarYieldPerKw: 1220,
  // Focus on Energy 2026 residential rebate: $600/kW up to $2,400 max (requires grid-tied qualified install)
  focusOnEnergyPerKw: 600,
  focusOnEnergyCap: 2400,
  // Wisconsin 100% sales tax exemption on qualifying solar equipment (saves ~5.5% in SE WI)
  wiSalesTaxRate: 0.055,
  // EV vs. gas assumptions for SE Wisconsin drivers
  gasPricePerGallon: 3.25,
  avgGasMpg: 27,
  evMilesPerKwh: 3.4,
};

export const TIERS = [
  {
    id: 'dolly',
    code: 'Tier 01',
    name: 'The Spark Cart',
    shortName: 'Dolly Cart Generator',
    tagline: 'Portable rolling modular solar power station built on a heavy-duty steel hand truck.',
    image: dollyCartImg,
    imageAlt: 'Electric Gnome rolling steel dolly cart solar battery generator in a Wisconsin forest',
    solarKw: 1.2,
    batteryKwh: 5.12,
    inverterKw: 3.0,
    priceOffgrid: 3250,
    priceCertified: 3950,
    installNote: 'Hand-built in SE WI · Ready to roll out of your garage on Day 1',
    gridRebateEligible: false,
    summary:
      'Ditch loud, smelly gas generators forever. The Spark Cart bolts a full-sized 48V 5.12 kWh LiFePO4 server-rack battery and 3 kW pure-sine hybrid inverter onto a pneumatic-tire steel dolly, paired with portable or ground-stand solar panels. Roll it to your workshop, keep your sump pump and fridge humming during winter ice storms, or trickle-charge an EV.',
    included: [
      '1× 5.12 kWh 48V LiFePO4 rack battery module',
      '3 kW / 120V pure-sine solar hybrid inverter + MPPT',
      '1.2 kW bifacial solar starter kit (folding or yard rack)',
      'Heavy-duty welded steel dolly w/ pneumatic all-terrain wheels',
      'Copper busbar distribution, breaker protection & 120V/30A RV outlets',
    ],
    bestFor: [
      'Silent storm backup (sump pump, fridge, furnace blower, Wi-Fi)',
      'Jobsite, detached shed, barn, or off-grid cabin power',
      'Renters or homeowners testing solar before a roof/carport install',
      'Emergency EV top-off without burning a drop of gasoline',
    ],
    carryForward:
      '100% Carry-Forward: When you step up to an EV Solar Setup or Whole-Home wall rack, we unbolt your exact 5.12 kWh 48V battery and solar panels straight off the dolly and slide them into your permanent stack. Zero stranded hardware.',
    nextTierName: 'The Woodland Charger (Off-Grid EV Solar)',
  },
  {
    id: 'ev-solar',
    code: 'Tier 02',
    name: 'The Woodland Charger',
    shortName: 'Off-Grid EV Solar Setup',
    tagline: 'Dedicated off-grid solar + battery bank wired directly into your Level 2 EV charger.',
    image: evCanopyImg,
    imageAlt: 'Timber and steel off-grid EV solar carport in Southeast Wisconsin charging an electric vehicle',
    solarKw: 4.4,
    batteryKwh: 15.36,
    inverterKw: 6.5,
    priceOffgrid: 9400,
    priceCertified: 11200,
    installNote: 'Zero utility interconnection red tape · Drives 14,000+ solar miles/year',
    gridRebateEligible: false,
    summary:
      'Turn sunshine directly into miles without waiting on utility paperwork or paying 19–30¢/kWh. A 4.4 kW solar array (garage roof, ground mount, or timber carport) charges 15.36 kWh of modular 48V storage all day, then dumps fast 240V Level 2 power into your EV when you pull in at night—plus an auxiliary outlet for workshop tools or outage backup.',
    included: [
      '4.4 kW bifacial solar array (garage roof, ground mount, or carport-ready)',
      '15.36 kWh modular 48V LiFePO4 battery bank (3× 5.12 kWh stack)',
      '6.5 kW split-phase 240V hybrid inverter (expandable in parallel)',
      'Dedicated 240V Level 2 EVSE circuit (up to 32A solar charging)',
      'Auxiliary 120V/240V backup sub-outlet for outages & garage loads',
    ],
    bestFor: [
      'EV drivers wiping out $1,800–$2,800/yr in gasoline or utility charging',
      'Homeowners wanting fast install with zero We Energies permission delays',
      'Two-stage planners: start off-grid today, tie into home loads tomorrow',
      'Cutting household petroleum dependence immediately',
    ],
    carryForward:
      '100% Carry-Forward: Choose UL 9540 certified batteries now if you plan to tie into your main house panel and We Energies later—or choose high-value non-certified batteries if you plan to expand purely off-grid. Every panel, cable, and battery stays in service.',
    nextTierName: 'The Homestead Core (Critical Loads & Off-Grid)',
  },
  {
    id: 'homestead',
    code: 'Tier 03',
    name: 'The Homestead Core',
    shortName: 'Critical Loads & Off-Grid',
    tagline: 'Power your EV plus your home’s critical circuits—furnace, well, fridges, and office.',
    image: heroGnomesImg,
    imageAlt: 'Electric Gnomes wiring a multi-module solar battery and hybrid inverter system in the forest',
    solarKw: 7.6,
    batteryKwh: 25.6,
    inverterKw: 12.0,
    priceOffgrid: 16800,
    priceCertified: 19600,
    installNote: 'Automatic <10ms switchover · Eligible for Focus on Energy if grid-tied',
    gridRebateEligible: true,
    summary:
      'Expand your existing array and stack up to 25.6 kWh of 48V batteries paired with a 12 kW split-phase hybrid inverter and critical-loads subpanel. Run your home’s essentials on sunshine day and night, shave We Energies 30¢/kWh peak rates, keep your EV fueled, and sail through multi-day Wisconsin blizzards without blinking.',
    included: [
      '7.6 kW high-efficiency bifacial solar array (cold-weather rated)',
      '25.6 kWh stackable 48V LiFePO4 battery cabinet (5× modules)',
      '12 kW split-phase 120/240V hybrid inverter w/ 200A pass-through',
      'Dedicated critical-loads transfer panel (furnace, well, fridge, EV, office)',
      'Smart load-shedding + We Energies Time-of-Use peak-shaving programming',
    ],
    bestFor: [
      'Cutting We Energies electric bills by 65–85% while keeping storm backup',
      'Homes transitioning from gas/oil to heat pumps, induction, and EVs',
      'Rural SE Wisconsin properties with well pumps & septic systems',
      'Ratepayers protecting themselves from AI data center rate hikes',
    ],
    carryForward:
      '100% Carry-Forward: Already own The Spark Cart or Woodland Charger? We credit 100% of your working panels and batteries right into The Homestead Core—you only pay for the new modules, inverter upgrade, and panel tie-in.',
    nextTierName: 'The Sovereign Grid (Whole-Home Hybrid / Full Off-Grid)',
  },
  {
    id: 'sovereign',
    code: 'Tier 04',
    name: 'The Sovereign Grid',
    shortName: 'Whole-Home Independence',
    tagline: 'Full-property solar + deep battery reserve—grid-tied with rebates or 100% off-grid.',
    image: fractalWoodlandImg,
    imageAlt: 'Electric Gnome calibrating a toroidal copper hybrid inverter surrounded by golden fractal energy',
    solarKw: 12.4,
    batteryKwh: 45.0,
    inverterKw: 18.0,
    priceOffgrid: 25900,
    priceCertified: 29800,
    installNote: 'Full We Energies interconnect & Focus on Energy rebate paperwork handled',
    gridRebateEligible: true,
    summary:
      'Complete energy autonomy for Southeast Wisconsin homes, hobby farms, and workshops. Run central A/C, cold-climate heat pumps, dual EV chargers, and every breaker in your 200A main panel. Interconnect on the UL-certified track to capture Focus on Energy cash rebates and net metering—or cut the utility cord altogether on the high-capacity off-grid track.',
    included: [
      '12.4 kW bifacial solar array (snow-shedding tilt & winter albedo boost)',
      '45 kWh heated 48V LiFePO4 battery bank (expandable to 90+ kWh)',
      '18 kW continuous split-phase hybrid inverter (dual-inverter capable)',
      'Full 200A whole-home backup + generator auto-start port',
      'Complete Wisconsin permitting, Focus on Energy reservation & We Energies interconnect (Certified track)',
    ],
    bestFor: [
      'Eliminating electricity, gasoline, and propane/oil bills almost completely',
      'All-electric homes with cold-climate heat pumps & two EVs',
      'Locking in energy costs for 20+ years against utility rate volatility',
      'Zero compromises: whole-home power whether the grid is up or down',
    ],
    carryForward:
      'Built to Outlast Lock-In: Because every battery uses open 48V architecture and standard MC4 solar strings, adding a sixth battery in 2030 or replacing a single component in 2038 takes hours—not a $30,000 proprietary rip-and-replace.',
    nextTierName: 'Infinite Modular Expansion (Add 5 kWh / 2 kW Blocks Anytime)',
  },
];

export const BATTERY_TRACKS = {
  certified: {
    id: 'certified',
    tag: 'Track A · On-Grid Upgrade Path',
    title: 'UL-Certified Grid-Ready Batteries',
    subtitle: 'UL 9540 / UL 9540A / UL 1973 Listed',
    costPerKwh: '~$360–$410 / kWh',
    bestPath: 'Future We Energies Interconnect & Rebates',
    description:
      'Start off-grid today with an EV Solar Setup or Spark Cart, knowing your battery bank already meets Wisconsin residential fire code (IRC/NFPA 855) and We Energies interconnection standards when you tie into the grid later.',
    points: [
      'Passes municipal electrical inspection & utility interconnect smoothly',
      'Qualifies your upgraded grid-tied system for Focus on Energy cash rebates (up to $2,400)',
      'Closed-loop BMS communication with UL 1741 SA / IEEE 1547 hybrid inverters',
      '10-year manufacturer warranty + homeowner insurance peace of mind',
    ],
  },
  offgrid: {
    id: 'offgrid',
    tag: 'Track B · Pure Off-Grid Value Path',
    title: 'Non-Certified Off-Grid Batteries',
    subtitle: 'Grade-A Prismatic LiFePO4 · Heavy-Duty BMS',
    costPerKwh: '~$230–$275 / kWh',
    bestPath: 'Dedicated Off-Grid EV, Shop, Dolly & Homesteads',
    description:
      'Staying completely off the utility meter? Skip the expensive utility-interconnect certification markup and put that budget straight into 30–40% more kilowatt-hours of safe, long-life LiFePO4 storage.',
    points: [
      '30–40% more battery capacity per dollar using the same safe LiFePO4 chemistry',
      'Ideal for rolling dolly carts, dedicated EV chargers, barns, sheds & full off-grid builds',
      'Self-heating winter options built for sub-zero Wisconsin garages and outbuildings',
      'Still 100% modular—stack additional 5.12 kWh / 15 kWh packs anytime as off-grid needs grow',
    ],
  },
};

export const SE_WI_COUNTIES = [
  'Milwaukee County',
  'Waukesha County',
  'Racine County',
  'Kenosha County',
  'Ozaukee County',
  'Washington County',
  'Walworth County',
];
