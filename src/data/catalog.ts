/**
 * Illustrative catalogue. Names, prices, durations and ratings are sample values
 * written by hand for the prototype. They are not real Urban Company data.
 */
import type { LucideIcon } from 'lucide-react';
import {
  AirVent,
  Droplets,
  PlugZap,
  Sparkles,
  House,
  Bug,
  Refrigerator,
  Scissors,
  PaintRoller,
  Bath,
  Fan,
  WashingMachine,
} from 'lucide-react';
import { checklists, type ChecklistItem } from './checklists';

export type CategoryId =
  | 'ac'
  | 'plumbing'
  | 'electrical'
  | 'deep-cleaning'
  | 'home-cleaning'
  | 'pest-control'
  | 'appliance'
  | 'salon'
  | 'painting'
  | 'bathroom'
  | 'chimney'
  | 'washing-machine';

export interface Category {
  id: CategoryId;
  name: string;
  shortName: string;
  icon: LucideIcon;
  /** soft background + icon colour for the illustration tile */
  tile: { bg: string; fg: string };
}

export interface Service {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  price: number;
  durationMins: number;
  rating: number;
  reviews: string;
}

export const categories: Category[] = [
  { id: 'ac', name: 'AC Service & Repair', shortName: 'AC', icon: AirVent, tile: { bg: '#E6F1FD', fg: '#2563B8' } },
  { id: 'plumbing', name: 'Plumbing', shortName: 'Plumbing', icon: Droplets, tile: { bg: '#E3F4F7', fg: '#0E7490' } },
  { id: 'electrical', name: 'Electrical', shortName: 'Electrical', icon: PlugZap, tile: { bg: '#FEF6DC', fg: '#A16207' } },
  { id: 'deep-cleaning', name: 'Deep Cleaning', shortName: 'Deep clean', icon: Sparkles, tile: { bg: '#EFEAFE', fg: '#6E42E5' } },
  { id: 'home-cleaning', name: 'Home Cleaning', shortName: 'Home cleaning', icon: House, tile: { bg: '#E8F6EC', fg: '#15803D' } },
  { id: 'pest-control', name: 'Pest Control', shortName: 'Pest control', icon: Bug, tile: { bg: '#F3F7E4', fg: '#4D7C0F' } },
  { id: 'appliance', name: 'Appliance Repair', shortName: 'Appliance', icon: Refrigerator, tile: { bg: '#EEF0F3', fg: '#475569' } },
  { id: 'salon', name: 'Salon at Home', shortName: 'Salon', icon: Scissors, tile: { bg: '#FCE9F1', fg: '#BE185D' } },
  { id: 'painting', name: 'Painting', shortName: 'Painting', icon: PaintRoller, tile: { bg: '#FFF0E3', fg: '#C2410C' } },
  { id: 'bathroom', name: 'Bathroom Cleaning', shortName: 'Bathroom', icon: Bath, tile: { bg: '#E5F3FB', fg: '#0369A1' } },
  { id: 'chimney', name: 'Chimney Cleaning', shortName: 'Chimney', icon: Fan, tile: { bg: '#FDECEA', fg: '#B9382C' } },
  { id: 'washing-machine', name: 'Washing Machine Repair', shortName: 'Washing machine', icon: WashingMachine, tile: { bg: '#E9EEFC', fg: '#3B4FC4' } },
];

export const services: Service[] = [
  // AC
  { id: 'ac-general', categoryId: 'ac', name: 'AC General Service', description: 'Filter, coil and drain cleaning for better cooling', price: 549, durationMins: 60, rating: 4.8, reviews: '1.2M' },
  { id: 'ac-foam', categoryId: 'ac', name: 'AC Deep Clean (Foam Jet)', description: 'Foam-jet clean of indoor coil and fins', price: 649, durationMins: 75, rating: 4.8, reviews: '980K' },
  { id: 'ac-repair', categoryId: 'ac', name: 'AC Repair', description: 'Diagnosis and fix for cooling, noise or leak issues', price: 299, durationMins: 60, rating: 4.7, reviews: '410K' },
  { id: 'ac-install', categoryId: 'ac', name: 'AC Installation', description: 'Split AC installation with pressure check', price: 1499, durationMins: 120, rating: 4.7, reviews: '220K' },
  // Plumbing
  { id: 'plb-tap', categoryId: 'plumbing', name: 'Tap & Mixer Repair', description: 'Fix dripping or loose taps and mixers', price: 149, durationMins: 30, rating: 4.8, reviews: '300K' },
  { id: 'plb-leak', categoryId: 'plumbing', name: 'Leakage Repair', description: 'Find and fix pipe or joint leaks', price: 249, durationMins: 45, rating: 4.7, reviews: '180K' },
  { id: 'plb-block', categoryId: 'plumbing', name: 'Drain Blockage Removal', description: 'Clear blocked sinks, basins and floor drains', price: 199, durationMins: 45, rating: 4.7, reviews: '150K' },
  // Electrical
  { id: 'ele-switch', categoryId: 'electrical', name: 'Switch & Socket Repair', description: 'Replace or repair faulty switches and sockets', price: 99, durationMins: 30, rating: 4.8, reviews: '420K' },
  { id: 'ele-fan', categoryId: 'electrical', name: 'Fan Repair', description: 'Fix noise, speed or regulator issues', price: 149, durationMins: 45, rating: 4.7, reviews: '260K' },
  { id: 'ele-wiring', categoryId: 'electrical', name: 'Wiring Check-up', description: 'Inspect and fix wiring faults in one room', price: 299, durationMins: 60, rating: 4.7, reviews: '90K' },
  // Deep cleaning
  { id: 'dc-full', categoryId: 'deep-cleaning', name: 'Full Home Deep Clean', description: 'Floors, kitchen, bathrooms and hard-to-reach corners', price: 3999, durationMins: 360, rating: 4.8, reviews: '540K' },
  { id: 'dc-kitchen', categoryId: 'deep-cleaning', name: 'Kitchen Deep Clean', description: 'Degrease slab, tiles and cabinet exteriors', price: 1499, durationMins: 180, rating: 4.7, reviews: '310K' },
  { id: 'dc-sofa', categoryId: 'deep-cleaning', name: 'Sofa & Carpet Clean', description: 'Shampoo and vacuum upholstery', price: 799, durationMins: 90, rating: 4.7, reviews: '200K' },
  // Home cleaning
  { id: 'hc-regular', categoryId: 'home-cleaning', name: 'Regular Home Cleaning', description: 'Dusting, mopping and tidy-up for every room', price: 599, durationMins: 120, rating: 4.7, reviews: '120K' },
  { id: 'hc-movein', categoryId: 'home-cleaning', name: 'Move-in Cleaning', description: 'Ready an empty home before you move in', price: 1999, durationMins: 240, rating: 4.7, reviews: '45K' },
  // Pest control
  { id: 'pc-cockroach', categoryId: 'pest-control', name: 'Cockroach Control', description: 'Gel treatment for kitchen and bathrooms', price: 999, durationMins: 60, rating: 4.8, reviews: '650K' },
  { id: 'pc-termite', categoryId: 'pest-control', name: 'Termite Control', description: 'Drill-and-inject treatment for wood and walls', price: 1999, durationMins: 180, rating: 4.7, reviews: '120K' },
  { id: 'pc-general', categoryId: 'pest-control', name: 'General Pest Control', description: 'Ants, spiders and silverfish treatment', price: 899, durationMins: 60, rating: 4.7, reviews: '210K' },
  // Appliance
  { id: 'app-fridge', categoryId: 'appliance', name: 'Refrigerator Repair', description: 'Cooling, noise or leakage problems', price: 249, durationMins: 60, rating: 4.7, reviews: '330K' },
  { id: 'app-micro', categoryId: 'appliance', name: 'Microwave Repair', description: 'Heating, door or panel issues', price: 199, durationMins: 45, rating: 4.7, reviews: '110K' },
  { id: 'app-purifier', categoryId: 'appliance', name: 'Water Purifier Service', description: 'Filter check and service for RO purifiers', price: 349, durationMins: 45, rating: 4.7, reviews: '240K' },
  // Salon
  { id: 'sal-wax', categoryId: 'salon', name: 'Waxing Package', description: 'Full arms, legs and underarms', price: 799, durationMins: 60, rating: 4.8, reviews: '2.1M' },
  { id: 'sal-facial', categoryId: 'salon', name: 'Facial & Cleanup', description: 'Cleanup with a branded facial kit', price: 1199, durationMins: 75, rating: 4.8, reviews: '1.4M' },
  { id: 'sal-haircut', categoryId: 'salon', name: 'Haircut at Home', description: 'Haircut and styling by a trained stylist', price: 349, durationMins: 45, rating: 4.7, reviews: '600K' },
  // Painting
  { id: 'pnt-room', categoryId: 'painting', name: 'Single Room Painting', description: 'Two coats on walls of one room', price: 4999, durationMins: 480, rating: 4.7, reviews: '40K' },
  { id: 'pnt-touchup', categoryId: 'painting', name: 'Wall Touch-up', description: 'Patch and repaint damaged spots', price: 1499, durationMins: 180, rating: 4.6, reviews: '18K' },
  // Bathroom
  { id: 'bth-classic', categoryId: 'bathroom', name: 'Classic Bathroom Cleaning', description: 'Toilet, basin, tiles and floor', price: 449, durationMins: 60, rating: 4.8, reviews: '900K' },
  { id: 'bth-intense', categoryId: 'bathroom', name: 'Intense Bathroom Cleaning', description: 'Hard-water stain and grout cleaning', price: 649, durationMins: 90, rating: 4.8, reviews: '700K' },
  // Chimney
  { id: 'chim-service', categoryId: 'chimney', name: 'Chimney Servicing', description: 'Steam clean of hood and filters', price: 599, durationMins: 60, rating: 4.8, reviews: '260K' },
  { id: 'chim-deep', categoryId: 'chimney', name: 'Chimney Deep Clean (with motor)', description: 'Filters, motor and oil collector deep clean', price: 999, durationMins: 90, rating: 4.8, reviews: '140K' },
  // Washing machine
  { id: 'wm-repair', categoryId: 'washing-machine', name: 'Washing Machine Repair', description: 'Fix draining, spinning or noise problems', price: 249, durationMins: 60, rating: 4.7, reviews: '380K' },
  { id: 'wm-clean', categoryId: 'washing-machine', name: 'Washing Machine Intense Cleaning', description: 'Tub and accessories cleaned with jet pump', price: 1099, durationMins: 90, rating: 4.8, reviews: '95K' },
  { id: 'wm-install', categoryId: 'washing-machine', name: 'Washing Machine Installation', description: 'Install and test a new machine', price: 399, durationMins: 45, rating: 4.7, reviews: '70K' },
];

/** Smart default reminder interval per category, with the reason shown to the customer. */
export const reminderDefaults: Record<CategoryId, { months: number; reason: string; noun: string }> = {
  ac: { months: 3, reason: 'Get it serviced before summer, when AC filters clog fastest', noun: 'AC service' },
  'pest-control': { months: 3, reason: 'Most pest treatments protect for about 3 months', noun: 'pest control' },
  chimney: { months: 6, reason: 'Grease builds back up in the filter in about 6 months', noun: 'chimney cleaning' },
  'deep-cleaning': { months: 6, reason: 'A deep clean twice a year keeps grime from setting in', noun: 'deep clean' },
  salon: { months: 1, reason: 'Most salon services are repeated every month', noun: 'salon appointment' },
  plumbing: { months: 12, reason: 'A yearly check-up catches small leaks early', noun: 'plumbing check-up' },
  electrical: { months: 12, reason: 'A yearly safety check-up of switches and wiring', noun: 'electrical check-up' },
  'home-cleaning': { months: 1, reason: 'Regular cleaning works best on a monthly rhythm', noun: 'home cleaning' },
  appliance: { months: 12, reason: 'A yearly check-up keeps appliances running longer', noun: 'appliance check-up' },
  painting: { months: 12, reason: 'A yearly look for damp patches and touch-ups', noun: 'paint touch-up check' },
  bathroom: { months: 1, reason: 'Hard-water stains come back within a few weeks', noun: 'bathroom cleaning' },
  'washing-machine': { months: 6, reason: 'Clean the drum and filter every 6 months to avoid odour', noun: 'washing machine service' },
};

export const WARRANTY_DAYS = 30;

export const getCategory = (id: string) => categories.find((c) => c.id === id);
export const getService = (id: string) => services.find((s) => s.id === id);
export const servicesFor = (categoryId: string) => services.filter((s) => s.categoryId === categoryId);

/** Checklist for a service: every service reuses its category's checklist. */
export function getChecklist(serviceId: string): ChecklistItem[] {
  const service = getService(serviceId);
  return service ? checklists[service.categoryId] : [];
}

export const samplePros = [
  { id: 'best', name: 'Best available professional', short: 'Best available' },
  { id: 'ravi', name: 'Ravi K.', short: 'Ravi K.' },
] as const;
