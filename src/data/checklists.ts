/**
 * Hand-written checklist content, based on public descriptions of typical
 * home-service packages. Nothing here is scraped or fetched.
 *
 * Every service in a category reuses that category's checklist (see getChecklist).
 * The "What's included" timeline on the service details screen is built from the same list.
 */
import type { CategoryId } from './catalog';

export type ChecklistSection = 'tasks' | 'quality';

export interface ChecklistItem {
  id: string;
  label: string;
  howToCheck: string;
  section: ChecklistSection;
}

export const checklists: Record<CategoryId, ChecklistItem[]> = {
  chimney: [
    { id: 'chim-exterior', label: 'Exterior cleaned (steam)', howToCheck: 'Run a finger over the hood: no sticky film or oil streaks left', section: 'tasks' },
    { id: 'chim-filter', label: 'Filter deep cleaned', howToCheck: 'Look inside the filter mesh: no yellow grease left', section: 'tasks' },
    { id: 'chim-motor', label: 'Motor cleaned (if in package)', howToCheck: 'Ask to see the motor fan: blades free of dust and grease', section: 'tasks' },
    { id: 'chim-oil', label: 'Oil collector emptied', howToCheck: 'Pull out the oil cup or tray: it should be empty and wiped', section: 'tasks' },
    { id: 'chim-suction', label: 'Suction tested on high', howToCheck: 'Hold a tissue under the hood on high: it should pull up firmly', section: 'quality' },
    { id: 'chim-fittings', label: 'No damage to fittings', howToCheck: 'Check screws, panels and lights: all fixed back, nothing loose', section: 'quality' },
    { id: 'chim-area', label: 'Work area cleaned', howToCheck: 'Hob, counter and floor below are free of drips and residue', section: 'quality' },
  ],
  ac: [
    { id: 'ac-filters', label: 'Filters cleaned', howToCheck: 'Open the front panel: filter mesh is see-through, no grey dust', section: 'tasks' },
    { id: 'ac-coil', label: 'Indoor coil and fins cleaned (foam jet)', howToCheck: 'Shine your phone torch on the fins: shiny metal, no black dust', section: 'tasks' },
    { id: 'ac-drain', label: 'Drain pipe flushed', howToCheck: 'Ask them to pour water in the tray: it should drain out quickly', section: 'tasks' },
    { id: 'ac-outdoor', label: 'Outdoor unit checked', howToCheck: 'Ask what they saw outside: fan spins freely, grille not blocked', section: 'tasks' },
    { id: 'ac-gas', label: 'Gas pressure checked (if applicable)', howToCheck: 'Ask for the pressure reading on the gauge and whether it is normal', section: 'tasks' },
    { id: 'ac-cooling', label: 'Cooling tested (cold air in 5 minutes)', howToCheck: 'Set to 18°C: air from the vent feels cold within 5 minutes', section: 'quality' },
    { id: 'ac-drip', label: 'No water dripping indoors', howToCheck: 'Wait a few minutes under the indoor unit: no drops on the wall or floor', section: 'quality' },
    { id: 'ac-area', label: 'Area cleaned', howToCheck: 'Floor, wall and furniture near the AC are dry and clean', section: 'quality' },
  ],
  plumbing: [
    { id: 'plb-inspect', label: 'Issue inspected', howToCheck: 'The pro looked at the actual leak or blockage, not just guessed', section: 'tasks' },
    { id: 'plb-explain', label: 'Leak found and explained', howToCheck: 'They showed you where the problem was and what caused it', section: 'tasks' },
    { id: 'plb-repair', label: 'Repair done', howToCheck: 'The faulty part is replaced or sealed; ask to see the old part', section: 'tasks' },
    { id: 'plb-joints', label: 'Joints checked', howToCheck: 'Wipe the joints with a dry tissue: it should stay dry', section: 'tasks' },
    { id: 'plb-flow', label: 'Water flow tested', howToCheck: 'Open the tap or flush fully: steady flow, drains away quickly', section: 'quality' },
    { id: 'plb-noleak', label: 'No leak after 5 minutes', howToCheck: 'Run water for 5 minutes, then check under the fitting: no drips', section: 'quality' },
    { id: 'plb-area', label: 'Area cleaned', howToCheck: 'No water pooling, debris or old parts left behind', section: 'quality' },
  ],
  electrical: [
    { id: 'ele-inspect', label: 'Issue inspected', howToCheck: 'They tested the faulty point with a tester or meter', section: 'tasks' },
    { id: 'ele-wiring', label: 'Wiring checked', howToCheck: 'Ask if any wire was loose or burnt and what they did about it', section: 'tasks' },
    { id: 'ele-repair', label: 'Repair done', howToCheck: 'The faulty switch, socket or fitting is replaced or fixed', section: 'tasks' },
    { id: 'ele-switches', label: 'Switches and sockets tested', howToCheck: 'Flip each switch and plug in a charger: everything works', section: 'quality' },
    { id: 'ele-safety', label: 'Safety check (no sparks or heat)', howToCheck: 'No sparks, burning smell or warm switch plates after use', section: 'quality' },
    { id: 'ele-power', label: 'Power restored', howToCheck: 'MCB is on and all rooms on that line have power', section: 'quality' },
    { id: 'ele-area', label: 'Area cleaned', howToCheck: 'No wire cut-offs, screws or plaster dust left lying around', section: 'quality' },
  ],
  'deep-cleaning': [
    { id: 'dc-floors', label: 'Floors scrubbed', howToCheck: 'Walk barefoot: no sticky patches; corners and skirting are clean', section: 'tasks' },
    { id: 'dc-kitchen', label: 'Kitchen (slab, tiles, cabinets outside)', howToCheck: 'Wipe the backsplash tiles: no oily film on your finger', section: 'tasks' },
    { id: 'dc-bath', label: 'Bathrooms', howToCheck: 'Taps shine, no hard-water marks, drain is free of hair', section: 'tasks' },
    { id: 'dc-furniture', label: 'Furniture and surfaces', howToCheck: 'Tops of shelves and tables: no dust on a dry tissue', section: 'tasks' },
    { id: 'dc-fans', label: 'Fans and lights', howToCheck: 'Look at the top of the fan blades: no dust layer', section: 'quality' },
    { id: 'dc-corners', label: 'Hard-to-reach corners', howToCheck: 'Check behind doors, under beds and window grills', section: 'quality' },
    { id: 'dc-waste', label: 'Waste removed', howToCheck: 'All garbage bags taken out; no dirty cloths left behind', section: 'quality' },
  ],
  'home-cleaning': [
    { id: 'hc-living', label: 'Living room', howToCheck: 'Floor swept, cushions in place, tables wiped', section: 'tasks' },
    { id: 'hc-bedrooms', label: 'Bedrooms', howToCheck: 'Floor and under the bed edge are clean, surfaces wiped', section: 'tasks' },
    { id: 'hc-kitchen', label: 'Kitchen', howToCheck: 'Counter and sink wiped, stove top clean', section: 'tasks' },
    { id: 'hc-bathroom', label: 'Bathroom', howToCheck: 'Toilet and basin clean, floor not slippery', section: 'tasks' },
    { id: 'hc-dusting', label: 'Dusting', howToCheck: 'Run a finger on shelves and switchboards: no dust', section: 'quality' },
    { id: 'hc-mopping', label: 'Mopping', howToCheck: 'Floor is evenly mopped, no streaks or wet puddles', section: 'quality' },
    { id: 'hc-waste', label: 'Waste out', howToCheck: 'Dustbins emptied and fresh liners in place', section: 'quality' },
  ],
  'pest-control': [
    { id: 'pc-inspect', label: 'Areas inspected', howToCheck: 'They checked kitchen, drains and dark corners before spraying', section: 'tasks' },
    { id: 'pc-treatment', label: 'Treatment applied', howToCheck: 'Gel dots or spray visible in cabinet hinges and corners', section: 'tasks' },
    { id: 'pc-coverage', label: 'All agreed areas covered', howToCheck: 'Walk through each room you booked: all were treated', section: 'tasks' },
    { id: 'pc-safety', label: 'Safety instructions given', howToCheck: 'You know how long to keep kids and pets away', section: 'quality' },
    { id: 'pc-dosdonts', label: "Do's and don'ts explained", howToCheck: 'You know when you can mop and wipe the treated spots', section: 'quality' },
    { id: 'pc-next', label: 'Next treatment date told', howToCheck: 'You have a date or interval for the follow-up treatment', section: 'quality' },
  ],
  appliance: [
    { id: 'app-inspect', label: 'Inspection done', howToCheck: 'They opened or tested the appliance before deciding the fix', section: 'tasks' },
    { id: 'app-explain', label: 'Problem explained', howToCheck: 'You understand what was wrong in simple words', section: 'tasks' },
    { id: 'app-repair', label: 'Repair done', howToCheck: 'Faulty part replaced or fixed; ask to see the old part', section: 'tasks' },
    { id: 'app-parts', label: 'Parts checked', howToCheck: 'Any new part has a brand name and a bill or warranty note', section: 'tasks' },
    { id: 'app-tested', label: 'Tested in front of you', howToCheck: 'Run the appliance yourself once while the pro is still there', section: 'quality' },
    { id: 'app-area', label: 'Area cleaned', howToCheck: 'No screws, packaging or dust left around the appliance', section: 'quality' },
  ],
  salon: [
    { id: 'sal-services', label: 'Services as booked', howToCheck: 'Every service in your booking was done, nothing skipped', section: 'tasks' },
    { id: 'sal-products', label: 'Sealed or branded products used', howToCheck: 'Products were opened in front of you or show a brand label', section: 'tasks' },
    { id: 'sal-hygiene', label: 'Hygiene (gloves, fresh towels)', howToCheck: 'Fresh gloves and a clean or disposable towel were used', section: 'quality' },
    { id: 'sal-tools', label: 'Tools sanitised', howToCheck: 'Tools came out of a sealed pouch or were wiped in front of you', section: 'quality' },
    { id: 'sal-prefs', label: 'Your preferences followed', howToCheck: 'Length, shape or pressure matched what you asked for', section: 'quality' },
    { id: 'sal-area', label: 'Area cleaned', howToCheck: 'No hair, wax strips or used cotton left behind', section: 'quality' },
  ],
  painting: [
    { id: 'pnt-prep', label: 'Surface prepared', howToCheck: 'Cracks filled and sanded: the wall feels smooth before paint', section: 'tasks' },
    { id: 'pnt-primer', label: 'Primer applied (if included)', howToCheck: 'Ask which primer was used and on which walls', section: 'tasks' },
    { id: 'pnt-coats', label: 'Paint coats completed', howToCheck: 'Even colour from an angle in daylight, no patchy areas', section: 'tasks' },
    { id: 'pnt-touchup', label: 'Touch-ups done', howToCheck: 'Edges near ceiling, switches and doors are neat', section: 'quality' },
    { id: 'pnt-cover', label: 'Furniture and floor covered', howToCheck: 'No paint drops on floor, furniture or switchboards', section: 'quality' },
    { id: 'pnt-waste', label: 'Waste removed', howToCheck: 'Empty cans, tape and sheets cleared away', section: 'quality' },
  ],
  bathroom: [
    { id: 'bth-toilet', label: 'Toilet', howToCheck: 'Under the rim and around the base: no stains', section: 'tasks' },
    { id: 'bth-basin', label: 'Washbasin', howToCheck: 'Basin and tap shine, no soap scum around the drain', section: 'tasks' },
    { id: 'bth-shower', label: 'Shower area', howToCheck: 'Shower head, taps and glass: no white hard-water marks', section: 'tasks' },
    { id: 'bth-tiles', label: 'Tiles and grout', howToCheck: 'Grout lines look lighter, no black mould in corners', section: 'quality' },
    { id: 'bth-mirrors', label: 'Mirrors and fittings', howToCheck: 'Mirror is streak-free, towel rods and holders wiped', section: 'quality' },
    { id: 'bth-floor', label: 'Floor sanitised', howToCheck: 'Floor is clean and not slippery; drain smells fresh', section: 'quality' },
  ],
  'washing-machine': [
    { id: 'wm-inspect', label: 'Inspected', howToCheck: 'They ran a test cycle or opened the panel before deciding', section: 'tasks' },
    { id: 'wm-explain', label: 'Issue explained', howToCheck: 'You know what was wrong and what was changed', section: 'tasks' },
    { id: 'wm-repair', label: 'Repair done', howToCheck: 'Faulty part replaced or fixed; ask to see the old part', section: 'tasks' },
    { id: 'wm-inlet', label: 'Inlet and outlet checked', howToCheck: 'Water fills properly and the drain pipe is not kinked', section: 'tasks' },
    { id: 'wm-spin', label: 'Wash and spin tested', howToCheck: 'Run a short spin: no loud banging or shaking', section: 'quality' },
    { id: 'wm-leaks', label: 'No leaks', howToCheck: 'After the test cycle, the floor under the machine is dry', section: 'quality' },
  ],
};

/** Section C: the professional (Yes / Partly / No). */
export const leaveQuestions = [
  { id: 'pro-punctuality', label: 'Punctuality', hint: 'Arrived on time, or called ahead if late?' },
  { id: 'pro-hygiene', label: 'Appearance & hygiene', hint: 'Clean uniform, gloves or mask where needed?' },
  { id: 'pro-communication', label: 'Communication', hint: 'Polite, clear and easy to talk to?' },
  { id: 'pro-respect', label: 'Respect for home', hint: 'Covered surfaces, careful with your things?' },
  { id: 'pro-explained', label: 'Explained the work done', hint: 'Told you what was done and what to watch for?' },
] as const;
