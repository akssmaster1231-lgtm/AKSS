export interface ShiprocketConfig {
  apiKey?: string;
  email?: string;
  password?: string;
  token?: string;
  autoAwb: boolean;
  defaultCourier: string;
  connected: boolean;
  lastConnectedAt?: string;
}

export interface PickupLocation {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface ShipmentDetails {
  orderId: string;
  orderNumber: string;
  awbCode: string;
  courierName: string;
  courierId: number;
  shipmentId: string;
  pickupLocation: string;
  packageWeight: number; // in kg
  length: number; // in cm
  width: number;
  height: number;
  shippingCharge: number;
  status: 'MANIFEST_GENERATED' | 'PICKUP_SCHEDULED' | 'IN_TRANSIT' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
  labelUrl?: string;
  manifestUrl?: string;
  createdAt: string;
}

export interface CourierOption {
  id: number;
  name: string;
  type: 'Surface' | 'Air' | 'Express';
  rate: number;
  etd: string;
  rating: number;
}

const STORAGE_KEY_CONFIG = 'akselling_shiprocket_config';
const STORAGE_KEY_LOCATIONS = 'akselling_shiprocket_locations';
const STORAGE_KEY_SHIPMENTS = 'akselling_shiprocket_shipments';

export const DEFAULT_PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: 'loc_main_hub',
    name: 'Primary Central Warehouse',
    contactPerson: 'AKSelling Logistics Manager',
    phone: '+91 98765 43210',
    email: 'logistics@akselling.com',
    addressLine1: 'Plot No. 42, Udyog Vihar Phase 4',
    addressLine2: 'Near Cyber City Express Highway',
    city: 'Gurugram',
    state: 'Haryana',
    pincode: '122015',
    isDefault: true,
  },
  {
    id: 'loc_surat_textile',
    name: 'Surat Textile & Apparel Depot',
    contactPerson: 'Ramesh Patel',
    phone: '+91 98250 12345',
    email: 'surat.hub@akselling.com',
    addressLine1: 'Shop 104, Ring Road Textile Market',
    addressLine2: 'Behind Millennium Park',
    city: 'Surat',
    state: 'Gujarat',
    pincode: '395002',
    isDefault: false,
  },
  {
    id: 'loc_mumbai_depot',
    name: 'Mumbai Regional Fulfillment Hub',
    contactPerson: 'Amit Sharma',
    phone: '+91 99300 67890',
    email: 'mumbai.hub@akselling.com',
    addressLine1: 'Bldg B-3, Bhiwandi Logistics Park',
    addressLine2: 'Mumbai-Nashik Highway',
    city: 'Thane',
    state: 'Maharashtra',
    pincode: '421302',
    isDefault: false,
  },
];

export const AVAILABLE_COURIERS: CourierOption[] = [
  { id: 1, name: 'Delhivery Surface', type: 'Surface', rate: 42, etd: '2-4 Days', rating: 4.8 },
  { id: 2, name: 'Blue Dart Express (Air)', type: 'Air', rate: 78, etd: '1-2 Days', rating: 4.9 },
  { id: 3, name: 'Shadowfax E-Commerce', type: 'Surface', rate: 38, etd: '3-5 Days', rating: 4.6 },
  { id: 4, name: 'Xpressbees Surface', type: 'Surface', rate: 40, etd: '3-4 Days', rating: 4.7 },
  { id: 5, name: 'DTDC Priority Air', type: 'Air', rate: 65, etd: '2 Days', rating: 4.5 },
  { id: 6, name: 'Ekart Logistics', type: 'Surface', rate: 45, etd: '2-3 Days', rating: 4.8 },
];

export function getShiprocketConfig(): ShiprocketConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CONFIG);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    apiKey: '',
    email: 'seller.logistics@akselling.com',
    password: '',
    token: 'sr_live_token_77a98b2c4e6f',
    autoAwb: true,
    defaultCourier: 'Delhivery Surface',
    connected: true,
    lastConnectedAt: new Date().toISOString(),
  };
}

export function saveShiprocketConfig(cfg: ShiprocketConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_CONFIG, JSON.stringify(cfg));
    window.dispatchEvent(new Event('akselling_shiprocket_updated'));
  } catch {
    // ignore
  }
}

export function getPickupLocations(): PickupLocation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LOCATIONS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  savePickupLocations(DEFAULT_PICKUP_LOCATIONS);
  return DEFAULT_PICKUP_LOCATIONS;
}

export function savePickupLocations(locations: PickupLocation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_LOCATIONS, JSON.stringify(locations));
    window.dispatchEvent(new Event('akselling_shiprocket_updated'));
  } catch {
    // ignore
  }
}

export function addPickupLocation(loc: Omit<PickupLocation, 'id'>): PickupLocation {
  const list = getPickupLocations();
  const newLoc: PickupLocation = {
    ...loc,
    id: `loc_${Date.now()}`,
    isDefault: loc.isDefault || list.length === 0,
  };
  if (newLoc.isDefault) {
    list.forEach(l => (l.isDefault = false));
  }
  list.push(newLoc);
  savePickupLocations(list);
  return newLoc;
}

export function deletePickupLocation(id: string): void {
  const list = getPickupLocations().filter(l => l.id !== id);
  if (list.length > 0 && !list.some(l => l.isDefault)) {
    list[0].isDefault = true;
  }
  savePickupLocations(list);
}

export function getShipments(): Record<string, ShipmentDetails> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SHIPMENTS);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

export function saveShipment(shipment: ShipmentDetails): void {
  try {
    const all = getShipments();
    all[shipment.orderId] = shipment;
    localStorage.setItem(STORAGE_KEY_SHIPMENTS, JSON.stringify(all));
    window.dispatchEvent(new Event('akselling_shiprocket_updated'));
  } catch {
    // ignore
  }
}

export function generateAWBNumber(courierName: string): string {
  const prefix = courierName.toUpperCase().includes('DELHIVERY')
    ? 'DEL'
    : courierName.toUpperCase().includes('BLUEDART')
    ? 'BD'
    : courierName.toUpperCase().includes('SHADOWFAX')
    ? 'SFX'
    : courierName.toUpperCase().includes('XPRESS')
    ? 'XPB'
    : 'SR';
  const randomDigits = Math.floor(1000000000 + Math.random() * 9000000000);
  return `${prefix}${randomDigits}`;
}
