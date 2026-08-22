import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronLeft,
  Package,
  Boxes,
  Tag,
  BarChart3,
  Plus,
  Trash2,
  Building2,
  CreditCard,
  RotateCcw,
  Video,
  Loader2,
  TrendingUp,
  X,
  Edit3,
  Search,
  CheckCircle2,
  AlertTriangle,
  Truck,
  ShoppingBag,
  Sparkles,
  Upload,
  Image as ImageIcon,
  Shirt,
  Ruler,
  Palette,
  Layers,
  Star,
  Check,
  Crown,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  MapPin,
  Printer,
  ShieldCheck,
  Key,
  Copy,
} from 'lucide-react';
import { supabase } from '@/supabase-client';
import { formatPrice, categories } from '@/data';
import {
  fetchAllMasterBanners,
  addMasterBanner,
  updateMasterBanner,
  deleteMasterBanner,
  saveLocalMasterBanners,
  type MasterBanner,
} from '@/banner-api';
import {
  getShiprocketConfig,
  saveShiprocketConfig,
  getPickupLocations,
  addPickupLocation,
  deletePickupLocation,
  getShipments,
  saveShipment,
  testShiprocketAuth,
  getAvailableCouriers,
  type ShiprocketConfig,
  type PickupLocation,
  type ShiprocketShipment,
  type CourierPartner,
} from '@/shiprocket-api';

interface SellerDashboardProps {
  onBack: () => void;
}

type SellerTab = 'overview' | 'products' | 'orders' | 'shiprocket' | 'banners' | 'returns' | 'payouts' | 'videos';

export interface SellerProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  mrp: number;
  discount: number;
  category: string;
  images: string[];
  stock: number;
  brand: string;
  status: 'live' | 'draft' | 'out_of_stock';
  salesCount?: number;
  views?: number;
  rating?: number;
  sizes?: string[];
  colors?: string[];
  neckType?: string;
  sleeveType?: string;
  fitType?: string;
  fabric?: string;
  pickupLocation?: string;
  weight?: number;
  length?: number;
  width?: number;
  height?: number;
}

export interface SellerOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerCity: string;
  customerAddress?: string;
  customerPincode?: string;
  customerPhone?: string;
  pickupLocation?: string;
  courierName?: string;
  awbCode?: string;
  items: {
    title: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  totalAmount: number;
  paymentMethod: string;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  orderDate: string;
  trackingId?: string;
}

export interface ReturnRow {
  id: string;
  order_id: string;
  product_id: string;
  product_title: string;
  product_image: string;
  customer_name: string;
  reason: string;
  status: 'requested' | 'approved' | 'rejected' | 'refunded';
  created_at: string;
  amount: number;
}

export interface BankAccount {
  id: string;
  account_holder: string;
  account_number: string;
  ifsc_code: string;
  bank_name: string;
  upi_id?: string;
  is_primary?: boolean;
}

// Initial dummy data for instant working preview even without supabase rows
const INITIAL_PRODUCTS: SellerProduct[] = [
  {
    id: 'sp_1',
    title: 'Boult Audio AirBass Z40 Wireless Earbuds (60H Playtime)',
    description: 'Ultra-low latency gaming mode, 60 hours playback, ENC quad mic, IPX5 water resistant.',
    price: 1299,
    mrp: 3999,
    discount: 68,
    category: 'electronics',
    images: [
      'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      'https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 45,
    brand: 'Boult',
    status: 'live',
    salesCount: 128,
    views: 1450,
    rating: 4.4,
  },
  {
    id: 'sp_2',
    title: 'Fastrack Reflex Beat+ 1.69" UltraVU Display Smartwatch',
    description: 'Heart rate tracker, 60+ sports modes, 100+ cloud watch faces, 5ATM water resistance.',
    price: 1799,
    mrp: 4995,
    discount: 64,
    category: 'watches',
    images: [
      'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 18,
    brand: 'Fastrack',
    status: 'live',
    salesCount: 84,
    views: 980,
    rating: 4.2,
  },
  {
    id: 'sp_3',
    title: 'Dennis Lingo Men Slim Fit Casual Cotton Shirt - Olive Green',
    description: '100% premium breathable cotton, full sleeve, button down collar, regular machine wash.',
    price: 649,
    mrp: 1849,
    discount: 65,
    category: 'fashion',
    images: [
      'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 25,
    brand: 'Dennis Lingo',
    status: 'live',
    salesCount: 210,
    views: 2300,
    rating: 4.5,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Olive Green', 'Black', 'White', 'Navy Blue'],
    neckType: 'Spread / Classic Shirt Collar',
    sleeveType: 'Full Sleeve',
    fitType: 'Slim Fit',
    fabric: '100% Pure Cotton',
  },
  {
    id: 'sp_4',
    title: 'Puma Men Running & Walking Lightweight Shoes',
    description: 'SoftFoam+ sockliner for superior cushioning and optimal comfort for everyday running.',
    price: 2199,
    mrp: 4999,
    discount: 56,
    category: 'footwear',
    images: [
      'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 14,
    brand: 'Puma',
    status: 'live',
    salesCount: 62,
    views: 890,
    rating: 4.3,
    sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10'],
    colors: ['Black', 'White', 'Navy Blue'],
  },
  {
    id: 'sp_5',
    title: 'Roadster Pure Cotton Solid Round Neck Regular T-Shirt',
    description: 'High-density 180 GSM combed cotton fabric, bio-washed for ultra-soft handfeel.',
    price: 399,
    mrp: 999,
    discount: 60,
    category: 'fashion',
    images: [
      'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      'https://images.pexels.com/photos/428338/pexels-photo-428338.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 50,
    brand: 'Roadster',
    status: 'live',
    salesCount: 412,
    views: 3100,
    rating: 4.6,
    sizes: ['S', 'M', 'L', 'XL', 'XXL', '3XL'],
    colors: ['Black', 'White', 'Maroon', 'Navy Blue', 'Olive Green'],
    neckType: 'Round Neck (गोल गला / Crew Neck)',
    sleeveType: 'Half Sleeve',
    fitType: 'Regular Fit',
    fabric: '100% Pure Cotton',
  },
  {
    id: 'sp_6',
    title: 'U.S. Polo Assn. Men Solid Pure Cotton Polo Collar T-Shirt',
    description: 'Signature ribbed collar, 2-button placket, breathable piqué honeycomb cotton knit.',
    price: 899,
    mrp: 1999,
    discount: 55,
    category: 'fashion',
    images: [
      'https://images.pexels.com/photos/1232459/pexels-photo-1232459.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    ],
    stock: 30,
    brand: 'U.S. Polo Assn.',
    status: 'live',
    salesCount: 156,
    views: 1800,
    rating: 4.4,
    sizes: ['M', 'L', 'XL', 'XXL'],
    colors: ['Navy Blue', 'Royal Blue', 'Red', 'White', 'Black'],
    neckType: 'Polo Neck / Collar (पोलो कॉलर)',
    sleeveType: 'Half Sleeve',
    fitType: 'Regular Fit',
    fabric: 'Cotton Blend (Pique)',
  },
];

const INITIAL_ORDERS: SellerOrder[] = [
  {
    id: 'ord_101',
    orderNumber: 'OD3948572910',
    customerName: 'Rahul Sharma',
    customerCity: 'New Delhi, DL',
    customerAddress: 'Flat 402, Royal Palms, Sector 62, Noida Road',
    customerPincode: '201301',
    customerPhone: '+91 98112 34567',
    pickupLocation: 'Primary Central Warehouse',
    items: [
      {
        title: 'Boult Audio AirBass Z40 Wireless Earbuds',
        quantity: 1,
        price: 1299,
        image: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      },
    ],
    totalAmount: 1299,
    paymentMethod: 'Prepaid (UPI)',
    status: 'pending',
    orderDate: 'Today, 02:40 PM',
  },
  {
    id: 'ord_102',
    orderNumber: 'OD3948572908',
    customerName: 'Priya Verma',
    customerCity: 'Bengaluru, KA',
    customerAddress: '3rd Cross, Indiranagar 100ft Road, Near Metro',
    customerPincode: '560038',
    customerPhone: '+91 98450 12389',
    pickupLocation: 'Primary Central Warehouse',
    items: [
      {
        title: 'Fastrack Reflex Beat+ Smartwatch',
        quantity: 1,
        price: 1799,
        image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      },
    ],
    totalAmount: 1799,
    paymentMethod: 'Cash on Delivery',
    status: 'processing',
    orderDate: 'Today, 11:15 AM',
    trackingId: 'EKART-9482910',
  },
  {
    id: 'ord_103',
    orderNumber: 'OD3948572890',
    customerName: 'Amit Patel',
    customerCity: 'Ahmedabad, GJ',
    customerAddress: '12, Shanti Nagar Society, SG Highway',
    customerPincode: '380054',
    customerPhone: '+91 99240 55432',
    pickupLocation: 'Surat Textile & Apparel Depot',
    courierName: 'Delhivery Surface',
    awbCode: 'DEL8938291048',
    items: [
      {
        title: 'Dennis Lingo Men Slim Fit Casual Cotton Shirt',
        quantity: 2,
        price: 649,
        image: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      },
    ],
    totalAmount: 1298,
    paymentMethod: 'Prepaid (Card)',
    status: 'shipped',
    orderDate: 'Yesterday, 04:30 PM',
    trackingId: 'DEL8938291048',
  },
];

const INITIAL_RETURNS: ReturnRow[] = [
  {
    id: 'ret_1',
    order_id: 'OD382910482',
    product_id: 'sp_3',
    product_title: 'Dennis Lingo Men Slim Fit Casual Cotton Shirt',
    product_image: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    customer_name: 'Vikas Gupta',
    reason: 'Size is too small, need replacement or refund',
    status: 'requested',
    created_at: 'Yesterday',
    amount: 649,
  },
  {
    id: 'ret_2',
    order_id: 'OD381029381',
    product_id: 'sp_2',
    product_title: 'Fastrack Reflex Beat+ Smartwatch',
    product_image: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    customer_name: 'Sunil Kumar',
    reason: 'Color mismatch from product image',
    status: 'approved',
    created_at: '3 days ago',
    amount: 1799,
  },
];

const INITIAL_BANKS: BankAccount[] = [
  {
    id: 'bank_1',
    account_holder: 'Anoj Kumar Yadav (AK Enterprises)',
    account_number: '•••• 8921',
    ifsc_code: 'HDFC0001234',
    bank_name: 'HDFC Bank Ltd',
    upi_id: 'anoj.enterprise@hdfcbank',
    is_primary: true,
  },
];

export default function SellerDashboard({ onBack }: SellerDashboardProps) {
  const [tab, setTab] = useState<SellerTab>('overview');
  const [products, setProducts] = useState<SellerProduct[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<SellerOrder[]>(INITIAL_ORDERS);
  const [returns, setReturns] = useState<ReturnRow[]>(INITIAL_RETURNS);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>(INITIAL_BANKS);
  const [sellerProfile] = useState<{
    business_name?: string;
    gst_number?: string;
    pan_number?: string;
    registration_type?: string;
  }>(() => {
    try {
      const raw = localStorage.getItem('akselling_active_seller');
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return {
      business_name: 'Anoj Enterprises',
      gst_number: '07AAAAA0000A1Z5',
      registration_type: 'gst',
    };
  });
  const [videos, setVideos] = useState<Record<string, unknown>[]>([
    {
      id: 'vid_1',
      title: 'Boult AirBass Unboxing & Bass Test',
      thumbnail: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      views: 1820,
      likes: 340,
      status: 'Live',
    },
  ]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit product modal state
  const [editingProduct, setEditingProduct] = useState<SellerProduct | null>(null);
  const [showAddProduct, setShowAddProduct] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    (async () => {
      try {
        const prodRes = await supabase.from('seller_products').select('*').order('created_at', { ascending: false });
        if (prodRes.data && prodRes.data.length > 0) {
          setProducts(prodRes.data as unknown as SellerProduct[]);
        }
      } catch {
        // use initial
      }

      try {
        const retRes = await supabase.from('returns').select('*').order('created_at', { ascending: false });
        if (retRes.data && retRes.data.length > 0) {
          setReturns(retRes.data as unknown as ReturnRow[]);
        }
      } catch {
        // use initial
      }

      try {
        const bankRes = await supabase.from('seller_bank_accounts').select('*');
        if (bankRes.data && bankRes.data.length > 0) {
          setBankAccounts(bankRes.data as unknown as BankAccount[]);
        }
      } catch {
        // use initial
      }

      try {
        const vidRes = await supabase.from('seller_videos').select('*').order('created_at', { ascending: false });
        if (vidRes.data && vidRes.data.length > 0) {
          setVideos(vidRes.data);
        }
      } catch {
        // use initial
      }
    })();
  }, []);

  // Summary Metrics
  const totalRevenue = products.reduce((acc, p) => acc + (p.salesCount || 0) * p.price, 0) + 48950;
  const totalStockCount = products.reduce((acc, p) => acc + p.stock, 0);
  const liveCount = products.filter(p => p.status === 'live').length;
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock <= 10).length;

  return (
    <div className="fixed inset-0 z-[70] bg-gray-100 overflow-y-auto flex flex-col">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg z-[90] flex items-center gap-2 animate-fade-in border border-gray-700">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Flipkart Seller Hub Style */}
      <div className="sticky top-0 bg-flipkart-600 text-white px-3.5 py-3 flex items-center justify-between z-20 shadow-md">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1 hover:bg-white/20 rounded-full transition-colors text-white"
          >
            <ChevronLeft size={24} />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold leading-tight">AKSelling Seller Hub</h1>
              <span className="bg-amber-400 text-flipkart-900 text-[10px] font-extrabold px-1.5 py-0.2 rounded">
                PLUS SELLER
              </span>
            </div>
            <p className="text-[11px] text-white/80">
              {sellerProfile.business_name || 'Anoj Enterprises'} • {sellerProfile.gst_number ? `GST: ${sellerProfile.gst_number}` : sellerProfile.pan_number ? `PAN: ${sellerProfile.pan_number}` : 'Verified Merchant'}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setShowAddProduct(true);
            setTab('products');
          }}
          className="bg-amber-400 hover:bg-amber-500 text-gray-900 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm transition-all"
        >
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Horizontal Tabs Bar */}
      <div className="bg-white border-b border-gray-200 sticky top-[53px] z-10 shadow-xs">
        <div className="flex gap-1 px-2 overflow-x-auto no-scrollbar py-1">
          {[
            { id: 'overview' as SellerTab, label: 'Overview', icon: <BarChart3 size={15} /> },
            {
              id: 'products' as SellerTab,
              label: `Products (${products.length})`,
              icon: <Package size={15} />,
            },
            {
              id: 'orders' as SellerTab,
              label: `Orders (${orders.filter(o => o.status === 'pending' || o.status === 'processing').length} New)`,
              icon: <ShoppingBag size={15} />,
            },
            {
              id: 'shiprocket' as SellerTab,
              label: 'Shiprocket Logistics',
              icon: <Truck size={15} className="text-emerald-600" />,
            },
            {
              id: 'banners' as SellerTab,
              label: 'Master Banners',
              icon: <Crown size={15} className="text-amber-500" />,
            },
            {
              id: 'returns' as SellerTab,
              label: `Returns (${returns.filter(r => r.status === 'requested').length})`,
              icon: <RotateCcw size={15} />,
            },
            { id: 'payouts' as SellerTab, label: 'Payouts & Bank', icon: <CreditCard size={15} /> },
            { id: 'videos' as SellerTab, label: 'Live & Reels', icon: <Video size={15} /> },
          ].map(tabItem => (
            <button
              key={tabItem.id}
              onClick={() => setTab(tabItem.id)}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                tab === tabItem.id
                  ? 'bg-flipkart-50 text-flipkart-600 border border-flipkart-200 shadow-2xs font-bold'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tabItem.icon}
              {tabItem.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content Container */}
      <div className="p-3.5 pb-20 flex-1 max-w-4xl mx-auto w-full space-y-4">
        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-4">
            {/* Quick Summary Banner */}
            <div className="bg-gradient-to-r from-blue-700 via-flipkart-600 to-indigo-700 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between">
              <div>
                <p className="text-xs text-white/80 font-medium">Total Gross Revenue (This Month)</p>
                <h2 className="text-2xl font-extrabold mt-0.5">₹{totalRevenue.toLocaleString('en-IN')}</h2>
                <div className="flex items-center gap-2 mt-1.5 text-xs">
                  <span className="bg-emerald-500/30 text-emerald-200 px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                    <TrendingUp size={12} /> +18.4%
                  </span>
                  <span className="text-white/80">vs previous 30 days</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-white/70 block">Seller Tier</span>
                <span className="text-amber-300 font-bold text-sm flex items-center gap-1 justify-end">
                  <Sparkles size={14} /> Platinum Tier
                </span>
                <p className="text-[11px] text-white/60 mt-1">Rating: 4.8 ★ / 5</p>
              </div>
            </div>

            {/* Core Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <MetricBox
                label="Active Listings"
                value={`${liveCount} / ${products.length}`}
                sub="Live in store"
                color="text-blue-600 bg-blue-50 border-blue-100"
                icon={<Tag size={18} />}
                onClick={() => setTab('products')}
              />
              <MetricBox
                label="Total Stock"
                value={`${totalStockCount} units`}
                sub={lowStockCount > 0 ? `${lowStockCount} Low stock!` : 'Healthy stock'}
                color="text-amber-600 bg-amber-50 border-amber-100"
                icon={<Boxes size={18} />}
                onClick={() => setTab('products')}
              />
              <MetricBox
                label="Orders Pending"
                value={`${orders.filter(o => o.status === 'pending').length} orders`}
                sub="Requires dispatch"
                color="text-emerald-600 bg-emerald-50 border-emerald-100"
                icon={<Truck size={18} />}
                onClick={() => setTab('orders')}
              />
              <MetricBox
                label="Open Returns"
                value={`${returns.filter(r => r.status === 'requested').length} items`}
                sub="Pending review"
                color="text-rose-600 bg-rose-50 border-rose-100"
                icon={<RotateCcw size={18} />}
                onClick={() => setTab('returns')}
              />
            </div>

            {/* Sales & Traffic Graph */}
            <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-flipkart-50 text-flipkart-600 rounded-lg">
                    <TrendingUp size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-gray-800">Weekly Performance</h3>
                    <p className="text-xs text-gray-500">Sales revenue & product visits</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                  Last 7 Days
                </span>
              </div>

              {/* Bar Chart Representation */}
              <div className="pt-2">
                <div className="flex items-end justify-between gap-2.5 h-36 border-b border-gray-100 pb-2">
                  {[
                    { day: 'Mon', sales: 4800, height: '40%' },
                    { day: 'Tue', sales: 6200, height: '55%' },
                    { day: 'Wed', sales: 5100, height: '45%' },
                    { day: 'Thu', sales: 8900, height: '78%' },
                    { day: 'Fri', sales: 11400, height: '95%' },
                    { day: 'Sat', sales: 9800, height: '85%' },
                    { day: 'Sun', sales: 7400, height: '65%' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group">
                      <span className="text-[10px] font-bold text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity">
                        ₹{(item.sales / 1000).toFixed(1)}k
                      </span>
                      <div className="w-full max-w-[28px] bg-flipkart-100 rounded-t-md relative flex items-end h-full">
                        <div
                          className="w-full bg-gradient-to-t from-flipkart-600 to-flipkart-400 rounded-t-md transition-all duration-300 hover:brightness-110"
                          style={{ height: item.height }}
                        />
                      </div>
                      <span className="text-[11px] font-semibold text-gray-500">{item.day}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Actions Shortcuts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5">
                  Business Health & Actions
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-xs">
                    <span className="text-gray-700 font-medium">Order Fulfillment SLA</span>
                    <span className="font-bold text-emerald-600">99.2% on-time</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-xs">
                    <span className="text-gray-700 font-medium">Return Rate</span>
                    <span className="font-bold text-blue-600">1.8% (Very Low)</span>
                  </div>
                  <div className="flex items-center justify-between p-2.5 bg-gray-50 rounded-xl text-xs">
                    <span className="text-gray-700 font-medium">Listing Quality Score</span>
                    <span className="font-bold text-amber-600">9.4 / 10 Excellent</span>
                  </div>
                </div>
              </div>

              {/* Next Payout Card */}
              <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Next Settlement</span>
                    <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                      Processing
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">₹14,850.00</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Scheduled for release on Tuesday</p>
                </div>
                <button
                  onClick={() => setTab('payouts')}
                  className="mt-4 w-full bg-flipkart-50 text-flipkart-600 hover:bg-flipkart-100 text-xs font-bold py-2 rounded-xl border border-flipkart-200 transition-colors"
                >
                  View Payouts & Statements
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS MANAGEMENT TAB (Flipkart Style Listings) */}
        {tab === 'products' && (
          <ProductsManagement
            products={products}
            setProducts={setProducts}
            showAdd={showAddProduct}
            setShowAdd={setShowAddProduct}
            editingProduct={editingProduct}
            setEditingProduct={setEditingProduct}
            showToast={showToast}
          />
        )}

        {/* ORDERS MANAGEMENT TAB */}
        {tab === 'orders' && (
          <OrdersManagement
            orders={orders}
            setOrders={setOrders}
            showToast={showToast}
          />
        )}

        {/* RETURNS TAB */}
        {tab === 'returns' && (
          <ReturnsManagement
            returns={returns}
            setReturns={setReturns}
            showToast={showToast}
          />
        )}

        {/* PAYOUTS & BANK TAB */}
        {tab === 'payouts' && (
          <PayoutsManagement
            accounts={bankAccounts}
            setAccounts={setBankAccounts}
            showToast={showToast}
            totalRevenue={totalRevenue}
          />
        )}

        {/* VIDEOS & LIVE COMMERCE TAB */}
        {tab === 'videos' && (
          <VideosManagement
            videos={videos}
            setVideos={setVideos}
            showToast={showToast}
          />
        )}

        {/* MASTER BANNER CONTROL TAB (ADMIN/OWNER EXCLUSIVE) */}
        {tab === 'banners' && (
          <MasterBannerManagement
            showToast={showToast}
          />
        )}

        {/* SHIPROCKET LOGISTICS & PICKUP ADDRESSES TAB (साफ़-सुथरा हब) */}
        {tab === 'shiprocket' && (
          <ShiprocketLogisticsManager
            orders={orders}
            setOrders={setOrders}
            showToast={showToast}
          />
        )}
      </div>

      {/* Edit/Update Product Modal (Flipkart-Style) */}
      {editingProduct && (
        <ProductEditModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={updated => {
            setProducts(prev => prev.map(p => (p.id === updated.id ? updated : p)));
            setEditingProduct(null);
            showToast('Product updated successfully!');
          }}
        />
      )}
    </div>
  );
}

// ----------------------------------------------------
// SUB-COMPONENTS & MANAGERS
// ----------------------------------------------------

function MetricBox({
  label,
  value,
  sub,
  color,
  icon,
  onClick,
}: {
  label: string;
  value: string;
  sub: string;
  color: string;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.02] shadow-2xs ${color}`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="p-1.5 bg-white/80 rounded-lg shadow-2xs">{icon}</span>
      </div>
      <p className="text-base font-extrabold text-gray-900 leading-tight">{value}</p>
      <p className="text-[11px] font-semibold text-gray-600 mt-0.5">{label}</p>
      <p className="text-[10px] text-gray-500 mt-1">{sub}</p>
    </button>
  );
}

// Presets & Constants for Fashion & Product Attributes
const FASHION_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', 'Free Size'];
const FOOTWEAR_SIZES = ['UK 5', 'UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'];
const JEANS_SIZES = ['28', '30', '32', '34', '36', '38', '40', '42'];
const TECH_SIZES = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB'];

const POPULAR_COLORS = [
  { name: 'Black', hex: '#111827' },
  { name: 'White', hex: '#ffffff', border: true },
  { name: 'Navy Blue', hex: '#1e3a8a' },
  { name: 'Royal Blue', hex: '#2563eb' },
  { name: 'Sky Blue', hex: '#38bdf8' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Maroon', hex: '#881337' },
  { name: 'Olive Green', hex: '#4d7c0f' },
  { name: 'Dark Green', hex: '#15803d' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Grey', hex: '#6b7280' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Beige', hex: '#d4b996' },
  { name: 'Brown', hex: '#78350f' },
  { name: 'Purple', hex: '#7e22ce' },
  { name: 'Multicolor', hex: 'linear-gradient(135deg, #ef4444, #eab308, #22c55e, #3b82f6)' },
];

const NECK_TYPES = [
  'Round Neck (गोल गला / Crew Neck)',
  'Polo Neck / Collar (पोलो कॉलर)',
  'V-Neck (वी-नेक)',
  'Mandarin / Chinese Collar (खड़ा कॉलर)',
  'Hooded Neck (हुडी)',
  'Henley Neck (बटनदार गोल गला)',
  'Spread / Classic Shirt Collar (शर्ट कॉलर)',
  'High Neck / Turtle Neck (टर्टल नेक)',
  'Boat Neck (बोट नेक)',
  'Square Neck (चौकोर गला)',
  'Scoop Neck',
  'Not Applicable / Other',
];

const SLEEVE_TYPES = [
  'Half Sleeve (हाफ आस्तीन)',
  'Full Sleeve (फुल आस्तीन)',
  'Sleeveless (बिना आस्तीन)',
  '3/4th Sleeve',
  'Roll-up Sleeve',
  'Not Applicable',
];

const FIT_TYPES = [
  'Regular Fit (नॉर्मल फिटिंग)',
  'Slim Fit (स्लिम फिट)',
  'Oversized / Baggy (बैगी / ढीला)',
  'Loose Fit',
  'Boxy Fit',
  'Tailored Fit',
];

const FABRICS = [
  '100% Pure Cotton (प्योर कॉटन)',
  'Cotton Blend (कॉटन ब्लेंड)',
  'Poly Cotton',
  'Lycra / Spandex (स्ट्रेचेबल)',
  'Polyester',
  'Denim (डेनिम)',
  'Linen (लिनन)',
  'Rayon (रेयॉन)',
  'Fleece (गर्म फ्लीस)',
  'Silk (रेशम)',
  'Other / Synthetic',
];

const SAMPLE_IMAGES = [
  { label: 'Black Round Neck T-Shirt', url: 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'White Graphic T-Shirt', url: 'https://images.pexels.com/photos/428338/pexels-photo-428338.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Navy Polo Collar T-Shirt', url: 'https://images.pexels.com/photos/1232459/pexels-photo-1232459.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Olive Cotton Shirt', url: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Running Sports Shoes', url: 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Wireless Earbuds', url: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
];

// Reusable Sub-Form for Attribute Selection (Size, Color, Neck, Sleeve, Fit, Fabric, Shiprocket Pickup & 5-Slot Image Upload)
function ProductAttributesEditor({
  values,
  onChange,
}: {
  values: {
    images: string[];
    sizes: string[];
    colors: string[];
    neckType: string;
    sleeveType: string;
    fitType: string;
    fabric: string;
    category: string;
    pickupLocation?: string;
    weight?: number;
    length?: number;
    width?: number;
    height?: number;
  };
  onChange: (updated: Partial<typeof values>) => void;
}) {
  const bulkFileInputRef = useRef<HTMLInputElement>(null);
  const slotFileInputRef = useRef<HTMLInputElement>(null);
  const [activeSlotIndex, setActiveSlotIndex] = useState<number | null>(null);

  const [customSizeInput, setCustomSizeInput] = useState('');
  const [customColorInput, setCustomColorInput] = useState('');
  const [customColorHex, setCustomColorHex] = useState('#2563eb');
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Shiprocket pickup warehouses list
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [showAddPickupModal, setShowAddPickupModal] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocContact, setNewLocContact] = useState('');
  const [newLocPhone, setNewLocPhone] = useState('');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocCity, setNewLocCity] = useState('');
  const [newLocState, setNewLocState] = useState('');
  const [newLocPin, setNewLocPin] = useState('');

  useEffect(() => {
    const locs = getPickupLocations();
    setPickupLocations(locs);
    if (!values.pickupLocation && locs.length > 0) {
      const defaultLoc = locs.find(l => l.is_default) || locs[0];
      onChange({ pickupLocation: defaultLoc.name });
    }
  }, []);

  const handleCreateQuickPickup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName || !newLocPin || !newLocAddress) return;
    const newLocation: PickupLocation = {
      id: 'loc_' + Date.now(),
      name: newLocName,
      contact_person: newLocContact || 'Warehouse Incharge',
      phone: newLocPhone || '+91 98765 43210',
      address_line1: newLocAddress,
      city: newLocCity || 'City',
      state: newLocState || 'State',
      pincode: newLocPin,
      is_default: false,
    };
    const updated = addPickupLocation(newLocation);
    setPickupLocations(updated);
    onChange({ pickupLocation: newLocation.name });
    setShowAddPickupModal(false);
    setNewLocName('');
    setNewLocAddress('');
    setNewLocPin('');
  };

  const SLOT_CONFIGS = [
    { slot: 0, name: '1. मुख्य फ़ोटो (Main Cover)', hint: 'Front Angle / मुख्य दृश्य (अनिवार्य)', required: true },
    { slot: 1, name: '2. बैक व्यू (Back View)', hint: 'पीछे का हिस्सा (वैकल्पिक)', required: false },
    { slot: 2, name: '3. साइड / मॉडल एंगल (Model Angle)', hint: 'पहना हुआ लुक / साइड दृश्य (वैकल्पिक)', required: false },
    { slot: 3, name: '4. कॉलर व फैब्रिक (Collar / Fabric)', hint: 'कपड़ा व कॉलर क्लोज़अप (वैकल्पिक)', required: false },
    { slot: 4, name: '5. साइज़ व ब्रांड टैग (Size Tag / Box)', hint: 'लेबल, टैग या पैकिंग (वैकल्पिक)', required: false },
  ];

  // Handle bulk file upload
  const handleBulkFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newImages: string[] = [...values.images];
    let loadedCount = 0;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = event => {
        const result = event.target?.result as string;
        if (result) {
          newImages.push(result);
        }
        loadedCount++;
        if (loadedCount === files.length) {
          onChange({ images: newImages });
        }
      };
      reader.readAsDataURL(file);
    });

    if (bulkFileInputRef.current) bulkFileInputRef.current.value = '';
  };

  // Handle individual slot file upload
  const handleSlotFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || activeSlotIndex === null) return;

    const reader = new FileReader();
    reader.onload = event => {
      const result = event.target?.result as string;
      if (result) {
        const updated = [...values.images];
        if (activeSlotIndex < updated.length) {
          updated[activeSlotIndex] = result;
        } else {
          updated.push(result);
        }
        onChange({ images: updated });
      }
    };
    reader.readAsDataURL(file);

    if (slotFileInputRef.current) slotFileInputRef.current.value = '';
    setActiveSlotIndex(null);
  };

  const triggerSlotUpload = (slotIdx: number) => {
    setActiveSlotIndex(slotIdx);
    slotFileInputRef.current?.click();
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    onChange({ images: [...values.images, imageUrlInput.trim()] });
    setImageUrlInput('');
  };

  const handleRemoveImage = (index: number) => {
    onChange({ images: values.images.filter((_, i) => i !== index) });
  };

  const handleSetPrimaryImage = (index: number) => {
    if (index === 0) return;
    const copy = [...values.images];
    const [selected] = copy.splice(index, 1);
    copy.unshift(selected);
    onChange({ images: copy });
  };

  // Toggle Size
  const toggleSize = (size: string) => {
    const exists = values.sizes.includes(size);
    if (exists) {
      onChange({ sizes: values.sizes.filter(s => s !== size) });
    } else {
      onChange({ sizes: [...values.sizes, size] });
    }
  };

  const handleAddCustomSize = () => {
    if (!customSizeInput.trim()) return;
    if (!values.sizes.includes(customSizeInput.trim())) {
      onChange({ sizes: [...values.sizes, customSizeInput.trim()] });
    }
    setCustomSizeInput('');
  };

  // Toggle Color
  const toggleColor = (colorName: string) => {
    const exists = values.colors.includes(colorName);
    if (exists) {
      onChange({ colors: values.colors.filter(c => c !== colorName) });
    } else {
      onChange({ colors: [...values.colors, colorName] });
    }
  };

  const handleAddCustomColor = () => {
    if (!customColorInput.trim()) return;
    if (!values.colors.includes(customColorInput.trim())) {
      onChange({ colors: [...values.colors, customColorInput.trim()] });
    }
    setCustomColorInput('');
  };

  const isFashionCategory = values.category === 'fashion' || values.category === 'all' || !values.category;
  const isFootwear = values.category === 'footwear';

  return (
    <div className="space-y-4 pt-2 border-t border-gray-100">
      {/* Hidden slot file input */}
      <input
        ref={slotFileInputRef}
        type="file"
        accept="image/*"
        onChange={handleSlotFileUpload}
        className="hidden"
      />
      <input
        ref={bulkFileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleBulkFileUpload}
        className="hidden"
      />

      {/* 1. 5-SLOT PRODUCT IMAGE UPLOAD & STUDIO SECTION */}
      <div className="space-y-3 bg-gradient-to-br from-blue-50/50 via-indigo-50/30 to-gray-50 p-3.5 rounded-2xl border border-blue-100/80 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div>
            <label className="text-xs font-extrabold text-gray-900 flex items-center gap-1.5">
              <ImageIcon size={16} className="text-flipkart-600" />
              Product Photo Upload Slots (कम से कम 5 इमेज अपलोड करने का विकल्प)
            </label>
            <p className="text-[11px] text-gray-500 mt-0.5">
              आप 4 फ़ोटो या 5 फ़ोटो (या उससे भी ज्यादा) अपलोड कर सकते हैं।
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
              values.images.length >= 4 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              {values.images.length} / 5 Photos Ready
            </span>
          </div>
        </div>

        {/* 1-Click Bulk Upload from Gallery Button */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => bulkFileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 bg-flipkart-600 hover:bg-flipkart-700 text-white py-2.5 px-4 rounded-xl text-xs font-bold transition-all shadow-xs group"
          >
            <Upload size={16} className="group-hover:-translate-y-0.5 transition-transform" />
            <span>📁 Upload 4-5 Photos in 1-Click (गैलरी से चुनें)</span>
          </button>

          {/* Paste URL Input */}
          <div className="flex gap-1.5">
            <input
              type="text"
              value={imageUrlInput}
              onChange={e => setImageUrlInput(e.target.value)}
              placeholder="Or Paste Image URL..."
              className="flex-1 bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
            >
              + Add URL
            </button>
          </div>
        </div>

        {/* 5 Distinct Visual Image Slots */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1">
          {SLOT_CONFIGS.map(cfg => {
            const currentImg = values.images[cfg.slot];
            const hasImage = Boolean(currentImg);

            return (
              <div
                key={cfg.slot}
                className={`relative rounded-xl overflow-hidden border-2 flex flex-col justify-between transition-all bg-white ${
                  hasImage ? 'border-flipkart-500 shadow-xs' : 'border-dashed border-gray-300 hover:border-flipkart-400'
                }`}
              >
                {/* Slot Header Label */}
                <div className={`px-2 py-1 text-[10px] font-bold truncate flex items-center justify-between ${
                  cfg.slot === 0 ? 'bg-flipkart-600 text-white' : 'bg-gray-100 text-gray-700'
                }`}>
                  <span className="truncate">{cfg.name}</span>
                  {cfg.slot === 0 && <Star size={10} className="fill-white shrink-0 ml-1" />}
                </div>

                {/* Slot Body */}
                <div className="relative aspect-square bg-gray-50 flex flex-col items-center justify-center p-1">
                  {hasImage ? (
                    <>
                      <img src={currentImg} alt="" className="w-full h-full object-cover rounded-md" />
                      {/* Action overlays */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex flex-col justify-between p-1.5 rounded-md">
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(cfg.slot)}
                            className="bg-rose-600 text-white p-1 rounded-md shadow-xs hover:bg-rose-700"
                            title="Delete this photo"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <div className="flex flex-col gap-1">
                          <button
                            type="button"
                            onClick={() => triggerSlotUpload(cfg.slot)}
                            className="bg-white/90 hover:bg-white text-gray-900 text-[9px] font-bold py-1 rounded shadow-xs"
                          >
                            Change Photo
                          </button>
                          {cfg.slot !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetPrimaryImage(cfg.slot)}
                              className="bg-flipkart-600 hover:bg-flipkart-700 text-white text-[9px] font-bold py-1 rounded shadow-xs"
                            >
                              Set as Cover
                            </button>
                          )}
                        </div>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => triggerSlotUpload(cfg.slot)}
                      className="w-full h-full flex flex-col items-center justify-center text-center p-2 group"
                    >
                      <div className="w-8 h-8 rounded-full bg-flipkart-50 group-hover:bg-flipkart-100 text-flipkart-600 flex items-center justify-center mb-1 transition-colors">
                        <Plus size={16} />
                      </div>
                      <span className="text-[10px] font-bold text-gray-700 group-hover:text-flipkart-600">
                        {cfg.slot < 4 ? 'Upload Photo' : 'Upload 5th Photo'}
                      </span>
                      <span className="text-[9px] text-gray-400 mt-0.5 leading-tight">{cfg.hint}</span>
                    </button>
                  )}
                </div>

                {/* Slot Status Footer */}
                <div className="px-1.5 py-1 text-[9px] text-center font-medium bg-gray-50 border-t border-gray-100 text-gray-500">
                  {hasImage ? '✓ Loaded' : cfg.slot === 4 ? 'Optional (वैकल्पिक)' : 'Slot ' + (cfg.slot + 1)}
                </div>
              </div>
            );
          })}
        </div>

        {/* Extra Images (6th and beyond) if user has uploaded more than 5 */}
        {values.images.length > 5 && (
          <div className="pt-2 border-t border-gray-200">
            <p className="text-[11px] font-bold text-gray-700 mb-1.5">Additional Photos (6+):</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {values.images.slice(5).map((img, i) => (
                <div key={i + 5} className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden border border-gray-200 group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(i + 5)}
                    className="absolute top-0.5 right-0.5 bg-rose-600 text-white p-0.5 rounded shadow-xs"
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Preset Sample Photos Quick Picker */}
        <div className="bg-white/80 p-2 rounded-xl border border-gray-200/70">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1 flex items-center gap-1">
            <Sparkles size={12} className="text-amber-500" /> Quick Clothing Samples (Click to Add):
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_IMAGES.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChange({ images: [...values.images, sample.url] })}
                className="text-[10px] font-semibold bg-gray-50 hover:bg-flipkart-50 text-gray-700 hover:text-flipkart-700 border border-gray-200 hover:border-flipkart-300 px-2 py-0.5 rounded-lg transition-colors flex items-center gap-1 shadow-2xs"
              >
                <Plus size={10} /> {sample.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 2. SIZES SELECTION */}
      <div className="space-y-2 bg-gray-50/70 p-3 rounded-2xl border border-gray-200/80">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            <Ruler size={15} className="text-flipkart-600" />
            Select Available Sizes (साइज चुनें)
          </label>
          <span className="text-[10px] text-gray-500">{values.sizes.length} selected</span>
        </div>

        {/* Preset Size Chips */}
        <div className="flex flex-wrap gap-1.5">
          {(isFootwear ? FOOTWEAR_SIZES : isFashionCategory ? FASHION_SIZES : [...FASHION_SIZES, ...TECH_SIZES]).map(size => {
            const isSelected = values.sizes.includes(size);
            return (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? 'bg-flipkart-600 text-white border-flipkart-600 shadow-2xs scale-105'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {size}
              </button>
            );
          })}
        </div>

        {/* Waist Sizes Preset if Fashion */}
        {isFashionCategory && (
          <div className="pt-1.5 border-t border-gray-200">
            <span className="text-[10px] text-gray-500 font-semibold uppercase block mb-1">Jeans / Waist Sizes:</span>
            <div className="flex flex-wrap gap-1.5">
              {JEANS_SIZES.map(sz => {
                const isSelected = values.sizes.includes(sz);
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleSize(sz)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                      isSelected
                        ? 'bg-flipkart-600 text-white border-flipkart-600'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Custom Size Adder */}
        <div className="flex gap-2 pt-1.5">
          <input
            type="text"
            value={customSizeInput}
            onChange={e => setCustomSizeInput(e.target.value)}
            placeholder="Add custom size (e.g. 5XL, 36, 42, 100cm)..."
            className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:border-flipkart-500"
          />
          <button
            type="button"
            onClick={handleAddCustomSize}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
          >
            + Add
          </button>
        </div>
      </div>

      {/* 3. COLOR SELECTION */}
      <div className="space-y-2 bg-gray-50/70 p-3 rounded-2xl border border-gray-200/80">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
            <Palette size={15} className="text-flipkart-600" />
            Select Colors (कलर / रंग चुनें)
          </label>
          <span className="text-[10px] text-gray-500">{values.colors.length} selected</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_COLORS.map(c => {
            const isSelected = values.colors.includes(c.name);
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => toggleColor(c.name)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isSelected
                    ? 'bg-flipkart-50 border-flipkart-600 text-flipkart-700 shadow-2xs ring-1 ring-flipkart-500'
                    : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span
                  className="w-3.5 h-3.5 rounded-full shrink-0 shadow-2xs"
                  style={{
                    background: c.hex,
                    border: c.border ? '1px solid #d1d5db' : 'none',
                  }}
                />
                <span>{c.name}</span>
                {isSelected && <Check size={12} className="text-flipkart-600 ml-0.5" />}
              </button>
            );
          })}
        </div>

        {/* Custom Color Adder */}
        <div className="flex items-center gap-2 pt-1.5 border-t border-gray-200">
          <input
            type="color"
            value={customColorHex}
            onChange={e => setCustomColorHex(e.target.value)}
            className="w-8 h-8 rounded-lg cursor-pointer border border-gray-300 p-0.5 bg-white shrink-0"
            title="Choose custom shade"
          />
          <input
            type="text"
            value={customColorInput}
            onChange={e => setCustomColorInput(e.target.value)}
            placeholder="Custom color name (e.g. Lavender, Teal, Rust)..."
            className="flex-1 border border-gray-200 rounded-xl px-3 py-1.5 text-xs bg-white outline-none focus:border-flipkart-500"
          />
          <button
            type="button"
            onClick={handleAddCustomColor}
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-xs font-bold px-3 py-1.5 rounded-xl transition-colors"
          >
            + Add
          </button>
        </div>
      </div>

      {/* 4. FASHION SPECIFIC ATTRIBUTES: Neck Type, Sleeve, Fit & Fabric */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-blue-50/40 p-3.5 rounded-2xl border border-blue-100">
        {/* Neck / Collar Type */}
        <div>
          <label className="text-xs font-bold text-gray-800 mb-1 flex items-center gap-1">
            <Shirt size={14} className="text-flipkart-600" /> Neck / Collar Style (गला / कॉलर)
          </label>
          <select
            value={values.neckType || ''}
            onChange={e => onChange({ neckType: e.target.value })}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-800"
          >
            <option value="">Select Neck / Collar Type</option>
            {NECK_TYPES.map(n => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>

        {/* Sleeve Type */}
        <div>
          <label className="text-xs font-bold text-gray-800 mb-1 flex items-center gap-1">
            <Layers size={14} className="text-flipkart-600" /> Sleeve Type (आस्तीन)
          </label>
          <select
            value={values.sleeveType || ''}
            onChange={e => onChange({ sleeveType: e.target.value })}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-800"
          >
            <option value="">Select Sleeve Type</option>
            {SLEEVE_TYPES.map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Fit Type */}
        <div>
          <label className="text-xs font-bold text-gray-800 mb-1 block">Fit Type (फिटिंग स्टाइल)</label>
          <select
            value={values.fitType || ''}
            onChange={e => onChange({ fitType: e.target.value })}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-800"
          >
            <option value="">Select Fit Type</option>
            {FIT_TYPES.map(f => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        {/* Fabric / Material */}
        <div>
          <label className="text-xs font-bold text-gray-800 mb-1 block">Fabric / Material (कपड़ा / फैब्रिक)</label>
          <select
            value={values.fabric || ''}
            onChange={e => onChange({ fabric: e.target.value })}
            className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-800"
          >
            <option value="">Select Fabric Type</option>
            {FABRICS.map(fb => (
              <option key={fb} value={fb}>
                {fb}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 5. SHIPROCKET PICKUP LOCATION & PARCEL SPECIFICATIONS */}
      <div className="space-y-3 bg-gradient-to-br from-emerald-50/60 via-teal-50/40 to-cyan-50/30 p-3.5 rounded-2xl border border-emerald-200/80 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Truck size={14} />
            </div>
            <div>
              <span className="text-xs font-bold text-gray-900 block leading-tight">
                Shiprocket Pickup Address & Weight (शिपिंग व पिकअप एड्रेस)
              </span>
              <span className="text-[10px] text-gray-500">Auto courier rates & instant AWB generation</span>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
            <ShieldCheck size={11} /> Shiprocket Ready
          </span>
        </div>

        {/* Pickup Warehouse Dropdown & Add Button */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-gray-800 flex items-center gap-1">
              <MapPin size={13} className="text-emerald-600" />
              Warehouse Pickup Location * (पिकअप वेयरहाउस)
            </label>
            <button
              type="button"
              onClick={() => setShowAddPickupModal(true)}
              className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold hover:underline flex items-center gap-0.5"
            >
              <Plus size={12} /> Add New Warehouse
            </button>
          </div>
          <select
            value={values.pickupLocation || ''}
            onChange={e => onChange({ pickupLocation: e.target.value })}
            className="w-full border border-emerald-300 bg-white rounded-xl px-3 py-2 text-xs outline-none focus:border-emerald-500 font-semibold text-gray-900 shadow-2xs"
          >
            {pickupLocations.map(loc => (
              <option key={loc.id} value={loc.name}>
                📍 {loc.name} — {loc.city}, {loc.state} (PIN: {loc.pincode}) {loc.is_default ? '★ Primary' : ''}
              </option>
            ))}
          </select>
          {values.pickupLocation && (
            <p className="text-[10px] text-emerald-800/80 mt-1 flex items-center gap-1">
              ✓ Selected Hub: <b>{values.pickupLocation}</b>. Courier will pick order from this warehouse.
            </p>
          )}
        </div>

        {/* Dead Weight & Dimensions Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          {/* Dead Weight in KG */}
          <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
            <label className="text-xs font-bold text-gray-800 mb-1 block">
              Package Weight (वजन इन KG)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                step="0.05"
                min="0.05"
                value={values.weight ?? 0.35}
                onChange={e => onChange({ weight: parseFloat(e.target.value) || 0.35 })}
                className="w-24 border border-gray-200 bg-white rounded-lg px-2.5 py-1.5 text-xs outline-none focus:border-emerald-500 font-bold text-gray-900"
              />
              <span className="text-xs font-semibold text-gray-500">kg ({((values.weight ?? 0.35) * 1000).toFixed(0)} grams)</span>
            </div>
            {/* Quick Weight Chips */}
            <div className="flex flex-wrap gap-1 mt-2">
              {[
                { label: '0.25 kg (T-Shirt)', val: 0.25 },
                { label: '0.50 kg (Shirt/Jeans)', val: 0.5 },
                { label: '1.0 kg (Shoes/Jacket)', val: 1.0 },
                { label: '2.0 kg (Box)', val: 2.0 },
              ].map(chip => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => onChange({ weight: chip.val })}
                  className={`text-[10px] px-2 py-0.5 rounded-md border font-medium transition-all ${
                    values.weight === chip.val
                      ? 'bg-emerald-600 text-white border-emerald-600 font-bold'
                      : 'bg-white text-gray-700 border-gray-200 hover:bg-emerald-50'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Package Dimensions (L x W x H in cm) */}
          <div className="bg-white/80 p-2.5 rounded-xl border border-emerald-100">
            <label className="text-xs font-bold text-gray-800 mb-1 block">
              Parcel Dimensions (L × W × H in CM)
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <div>
                <span className="text-[10px] text-gray-500 block">Length (cm)</span>
                <input
                  type="number"
                  value={values.length ?? 25}
                  onChange={e => onChange({ length: Number(e.target.value) || 25 })}
                  placeholder="25"
                  className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-emerald-500 font-semibold"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">Width (cm)</span>
                <input
                  type="number"
                  value={values.width ?? 18}
                  onChange={e => onChange({ width: Number(e.target.value) || 18 })}
                  placeholder="18"
                  className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-emerald-500 font-semibold"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">Height (cm)</span>
                <input
                  type="number"
                  value={values.height ?? 4}
                  onChange={e => onChange({ height: Number(e.target.value) || 4 })}
                  placeholder="4"
                  className="w-full border border-gray-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-emerald-500 font-semibold"
                />
              </div>
            </div>
            <p className="text-[10px] text-gray-500 mt-2">
              Volumetric: {(((values.length ?? 25) * (values.width ?? 18) * (values.height ?? 4)) / 5000).toFixed(2)} kg
            </p>
          </div>
        </div>
      </div>

      {/* QUICK ADD PICKUP ADDRESS MODAL */}
      {showAddPickupModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[999]">
          <div className="bg-white rounded-2xl max-w-md w-full p-4 shadow-2xl space-y-3.5 animate-scale-up border border-emerald-100">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700">
                  <MapPin size={16} />
                </div>
                <h4 className="text-sm font-bold text-gray-900">Add New Pickup Warehouse</h4>
              </div>
              <button
                type="button"
                onClick={() => setShowAddPickupModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateQuickPickup} className="space-y-2.5">
              <div>
                <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">Warehouse / Location Name *</label>
                <input
                  value={newLocName}
                  onChange={e => setNewLocName(e.target.value)}
                  placeholder="e.g. Surat Textile Hub, Mumbai Depot"
                  required
                  className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">Contact Person</label>
                  <input
                    value={newLocContact}
                    onChange={e => setNewLocContact(e.target.value)}
                    placeholder="Warehouse Manager"
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">Phone Number</label>
                  <input
                    value={newLocPhone}
                    onChange={e => setNewLocPhone(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">Address Line *</label>
                <input
                  value={newLocAddress}
                  onChange={e => setNewLocAddress(e.target.value)}
                  placeholder="Plot 45, GIDC Industrial Estate"
                  required
                  className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">City</label>
                  <input
                    value={newLocCity}
                    onChange={e => setNewLocCity(e.target.value)}
                    placeholder="Surat"
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">State</label>
                  <input
                    value={newLocState}
                    onChange={e => setNewLocState(e.target.value)}
                    placeholder="Gujarat"
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-gray-700 block mb-0.5">Pincode *</label>
                  <input
                    value={newLocPin}
                    onChange={e => setNewLocPin(e.target.value)}
                    placeholder="395002"
                    required
                    className="w-full border border-gray-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-emerald-500 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition-colors"
                >
                  Save Warehouse Address
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddPickupModal(false)}
                  className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// 1. PRODUCTS MANAGEMENT COMPONENT
// ----------------------------------------------------
function ProductsManagement({
  products,
  setProducts,
  showAdd,
  setShowAdd,
  setEditingProduct,
  showToast,
}: {
  products: SellerProduct[];
  setProducts: React.Dispatch<React.SetStateAction<SellerProduct[]>>;
  showAdd: boolean;
  setShowAdd: (v: boolean) => void;
  editingProduct: SellerProduct | null;
  setEditingProduct: (p: SellerProduct | null) => void;
  showToast: (m: string) => void;
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'draft' | 'out_of_stock'>('all');

  // Form for new product with all fashion, image & Shiprocket pickup attributes
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: 499,
    mrp: 1299,
    category: 'fashion',
    stock: 50,
    brand: '',
    images: [] as string[],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'] as string[],
    colors: ['Black', 'Navy Blue', 'White'] as string[],
    neckType: 'Round Neck (गोल गला / Crew Neck)',
    sleeveType: 'Half Sleeve (हाफ आस्तीन)',
    fitType: 'Regular Fit (नॉर्मल फिटिंग)',
    fabric: '100% Pure Cotton (प्योर कॉटन)',
    pickupLocation: 'Primary Central Warehouse',
    weight: 0.35,
    length: 25,
    width: 18,
    height: 4,
  });
  const [saving, setSaving] = useState(false);

  const handleAddProduct = async () => {
    if (!form.title.trim() || form.price <= 0) {
      alert('Please provide a valid product title and price.');
      return;
    }
    setSaving(true);
    const discount = form.mrp > form.price ? Math.round(((form.mrp - form.price) / form.mrp) * 100) : 0;
    const validImages = form.images.filter(i => i.trim().length > 0);
    if (validImages.length === 0) {
      validImages.push('https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');
    }

    const newProd: SellerProduct = {
      id: 'sp_' + Date.now(),
      title: form.title,
      description: form.description || `${form.brand || 'AKSelling'} premium product with superior quality finish.`,
      price: Number(form.price),
      mrp: Number(form.mrp) || Number(form.price),
      discount,
      category: form.category,
      images: validImages,
      stock: Number(form.stock) || 0,
      brand: form.brand || 'AKSelling',
      status: Number(form.stock) > 0 ? 'live' : 'out_of_stock',
      salesCount: 0,
      views: 12,
      rating: 4.5,
      sizes: form.sizes,
      colors: form.colors,
      neckType: form.neckType,
      sleeveType: form.sleeveType,
      fitType: form.fitType,
      fabric: form.fabric,
      pickupLocation: form.pickupLocation || 'Primary Central Warehouse',
      weight: form.weight || 0.35,
      length: form.length || 25,
      width: form.width || 18,
      height: form.height || 4,
    };

    try {
      await supabase.from('seller_products').insert(newProd);
    } catch {
      // ignore
    }

    setProducts(prev => {
      const updated = [newProd, ...prev];
      try {
        localStorage.setItem('akselling_seller_products', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });

    setSaving(false);
    setShowAdd(false);
    showToast('New product listed successfully with Shiprocket pickup location & attributes!');
    setForm({
      title: '',
      description: '',
      price: 499,
      mrp: 1299,
      category: 'fashion',
      stock: 50,
      brand: '',
      images: [],
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      colors: ['Black', 'Navy Blue', 'White'],
      neckType: 'Round Neck (गोल गला / Crew Neck)',
      sleeveType: 'Half Sleeve (हाफ आस्तीन)',
      fitType: 'Regular Fit (नॉर्मल फिटिंग)',
      fabric: '100% Pure Cotton (प्योर कॉटन)',
      pickupLocation: 'Primary Central Warehouse',
      weight: 0.35,
      length: 25,
      width: 18,
      height: 4,
    });
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this listing?')) return;
    try {
      await supabase.from('seller_products').delete().eq('id', id);
    } catch {
      // ignore
    }
    setProducts(prev => {
      const updated = prev.filter(p => p.id !== id);
      try {
        localStorage.setItem('akselling_seller_products', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast('Product listing removed.');
  };

  const handleStockUpdate = (id: string, delta: number) => {
    setProducts(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          const newStock = Math.max(0, p.stock + delta);
          return {
            ...p,
            stock: newStock,
            status: newStock === 0 ? 'out_of_stock' : p.status === 'out_of_stock' ? 'live' : p.status,
          };
        }
        return p;
      });
      try {
        localStorage.setItem('akselling_seller_products', JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    showToast('Stock inventory updated.');
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-4">
      {/* Search & Add Bar */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="flex-1 relative">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="Search by product name, brand or SKU..."
            className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-xs outline-none focus:border-flipkart-500 focus:ring-1 focus:ring-flipkart-500"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-3 py-2.5 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-700"
          >
            <option value="all">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="bg-flipkart-600 hover:bg-flipkart-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
          >
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-gray-500 font-semibold text-[11px]">Filter:</span>
        {(['all', 'live', 'out_of_stock', 'draft'] as const).map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1 rounded-full font-semibold capitalize border transition-all ${
              statusFilter === st
                ? 'bg-flipkart-50 border-flipkart-500 text-flipkart-600'
                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {st === 'all' ? 'All Listings' : st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* ADD PRODUCT ACCORDION/FORM */}
      {showAdd && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-flipkart-400 shadow-xl space-y-4 animate-fade-in">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-flipkart-50 text-flipkart-600 rounded-lg">
                  <Shirt size={18} />
                </span>
                <h3 className="text-sm font-extrabold text-gray-900">List New Product on AKSelling</h3>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Upload photos, select sizes, colors, Round Neck / Polo styles & pricing
              </p>
            </div>
            <button
              onClick={() => setShowAdd(false)}
              className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Product Title *</label>
              <input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Roadster Men Pure Cotton Solid Round Neck T-Shirt"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500 focus:ring-1 focus:ring-flipkart-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Brand Name *</label>
              <input
                value={form.brand}
                onChange={e => setForm({ ...form, brand: e.target.value })}
                placeholder="e.g. Roadster / U.S. Polo / AKSelling"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500 font-medium text-gray-800"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Selling Price (₹) *</label>
              <input
                type="number"
                value={form.price || ''}
                onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                placeholder="399"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">MRP (₹) *</label>
              <input
                type="number"
                value={form.mrp || ''}
                onChange={e => setForm({ ...form, mrp: Number(e.target.value) })}
                placeholder="999"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Inventory Stock Units</label>
              <input
                type="number"
                value={form.stock || ''}
                onChange={e => setForm({ ...form, stock: Number(e.target.value) })}
                placeholder="50"
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Product Highlights / Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={2}
                placeholder="100% bio-washed cotton, breathable fabric, comfortable daily wear..."
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500 resize-none"
              />
            </div>
          </div>

          {/* ADVANCED ATTRIBUTES EDITOR: Photo Upload, Sizes, Colors, Neck, Sleeve, Fabric, Shiprocket Pickup */}
          <ProductAttributesEditor
            values={{
              images: form.images,
              sizes: form.sizes,
              colors: form.colors,
              neckType: form.neckType,
              sleeveType: form.sleeveType,
              fitType: form.fitType,
              fabric: form.fabric,
              category: form.category,
              pickupLocation: form.pickupLocation,
              weight: form.weight,
              length: form.length,
              width: form.width,
              height: form.height,
            }}
            onChange={updated => setForm({ ...form, ...updated })}
          />

          <div className="flex gap-2.5 pt-3 border-t border-gray-100">
            <button
              onClick={handleAddProduct}
              disabled={saving}
              className="flex-1 bg-flipkart-600 hover:bg-flipkart-700 text-white text-xs font-bold py-3 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
              Publish to AKSelling Marketplace
            </button>
            <button
              onClick={() => setShowAdd(false)}
              className="px-5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* PRODUCTS LIST */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-200">
          <Package size={40} className="text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-700">No matching products found</p>
          <p className="text-xs text-gray-500 mt-1">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredProducts.map(product => (
            <div
              key={product.id}
              className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs hover:shadow-xs transition-shadow"
            >
              <div className="flex gap-3.5">
                {/* Product Thumbnail */}
                <div className="relative shrink-0 w-20 h-20 rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                  <img
                    src={product.images[0] || 'https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'}
                    alt={product.title}
                    className="w-full h-full object-cover"
                  />
                  {product.discount > 0 && (
                    <span className="absolute top-1 left-1 bg-emerald-600 text-white text-[9px] font-bold px-1 rounded">
                      {product.discount}% OFF
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold text-flipkart-600 uppercase tracking-wide">
                        {product.brand} • {product.category}
                      </span>
                      <h4 className="text-xs font-bold text-gray-900 line-clamp-1 mt-0.5">{product.title}</h4>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        product.status === 'live'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : product.status === 'out_of_stock'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {product.status === 'live'
                        ? 'Active / Live'
                        : product.status === 'out_of_stock'
                        ? 'Out of Stock'
                        : 'Draft'}
                    </span>
                  </div>

                  {/* Attributes Badges Preview */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                    {product.neckType && (
                      <span className="bg-blue-50 text-blue-800 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-blue-200">
                        {product.neckType.split('(')[0]}
                      </span>
                    )}
                    {product.sizes && product.sizes.length > 0 && (
                      <span className="bg-gray-100 text-gray-700 text-[10px] font-medium px-1.5 py-0.5 rounded border border-gray-200">
                        Sizes: {product.sizes.slice(0, 4).join(', ')}{product.sizes.length > 4 ? '...' : ''}
                      </span>
                    )}
                    {product.colors && product.colors.length > 0 && (
                      <span className="bg-purple-50 text-purple-700 text-[10px] font-medium px-1.5 py-0.5 rounded border border-purple-200">
                        {product.colors.length} Colors
                      </span>
                    )}
                  </div>

                  {/* Pricing & Stock Bar */}
                  <div className="flex flex-wrap items-center gap-3 mt-2 text-xs">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-extrabold text-gray-900 text-sm">{formatPrice(product.price)}</span>
                      <span className="text-gray-400 line-through text-[11px]">{formatPrice(product.mrp)}</span>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-2 py-1 rounded-lg">
                      <span className="text-[11px] text-gray-600 font-medium">
                        Stock: <b className={product.stock <= 5 ? 'text-rose-600' : 'text-gray-900'}>{product.stock}</b>
                      </span>
                      <button
                        onClick={() => handleStockUpdate(product.id, -1)}
                        title="Reduce stock"
                        className="w-5 h-5 bg-white rounded flex items-center justify-center font-bold text-gray-700 border border-gray-200 hover:bg-gray-100"
                      >
                        -
                      </button>
                      <button
                        onClick={() => handleStockUpdate(product.id, 5)}
                        title="Add +5 stock"
                        className="w-5 h-5 bg-white rounded flex items-center justify-center font-bold text-gray-700 border border-gray-200 hover:bg-gray-100"
                      >
                        +
                      </button>
                    </div>

                    <span className="text-[11px] text-gray-500">
                      {product.salesCount || 0} sold • {product.views || 45} views
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                <button
                  onClick={() => setEditingProduct(product)}
                  className="px-3 py-1.5 bg-flipkart-50 hover:bg-flipkart-100 text-flipkart-600 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors border border-flipkart-200"
                >
                  <Edit3 size={13} /> Edit Listing & Attributes
                </button>
                <button
                  onClick={() => handleDelete(product.id)}
                  title="Delete Product"
                  className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// 2. PRODUCT EDIT MODAL (Flipkart Style with Attributes)
// ----------------------------------------------------
function ProductEditModal({
  product,
  onClose,
  onSave,
}: {
  product: SellerProduct;
  onClose: () => void;
  onSave: (updated: SellerProduct) => void;
}) {
  const [form, setForm] = useState({
    ...product,
    sizes: product.sizes || ['S', 'M', 'L', 'XL'],
    colors: product.colors || ['Black', 'White'],
    neckType: product.neckType || 'Round Neck (गोल गला / Crew Neck)',
    sleeveType: product.sleeveType || 'Half Sleeve (हाफ आस्तीन)',
    fitType: product.fitType || 'Regular Fit (नॉर्मल फिटिंग)',
    fabric: product.fabric || '100% Pure Cotton (प्योर कॉटन)',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const discount = form.mrp > form.price ? Math.round(((form.mrp - form.price) / form.mrp) * 100) : 0;
    const validImages = form.images.filter(i => i && i.trim().length > 0);
    if (validImages.length === 0) {
      validImages.push('https://images.pexels.com/photos/8532616/pexels-photo-8532616.jpeg?auto=compress&cs=tinysrgb&h=650&w=940');
    }

    onSave({
      ...form,
      images: validImages,
      discount,
      status: Number(form.stock) > 0 ? form.status : 'out_of_stock',
    });
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-fade-in border border-gray-100">
        <div className="sticky top-0 bg-white px-5 py-4 border-b border-gray-100 flex items-center justify-between z-10">
          <div>
            <h3 className="text-sm font-bold text-gray-900">Update Product & Fashion Attributes</h3>
            <p className="text-xs text-gray-500">Edit price, stock, sizes, colors, neck styles & images</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Title</label>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Brand</label>
              <input
                value={form.brand}
                onChange={e => setForm({ ...form, brand: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Category</label>
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Selling Price (₹)</label>
              <input
                type="number"
                value={form.price}
                onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">MRP (₹)</label>
              <input
                type="number"
                value={form.mrp}
                onChange={e => setForm({ ...form, mrp: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Inventory Stock</label>
              <input
                type="number"
                value={form.stock}
                onChange={e => setForm({ ...form, stock: Number(e.target.value) })}
                className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 mb-1 block">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value as SellerProduct['status'] })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
              >
                <option value="live">Live (Active)</option>
                <option value="draft">Draft (Hidden)</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 mb-1 block">Description</label>
            <textarea
              value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={2}
              className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500 resize-none"
            />
          </div>

          {/* Attributes editor inside modal */}
          <ProductAttributesEditor
            values={{
              images: form.images,
              sizes: form.sizes,
              colors: form.colors,
              neckType: form.neckType,
              sleeveType: form.sleeveType,
              fitType: form.fitType,
              fabric: form.fabric,
              category: form.category,
              pickupLocation: form.pickupLocation,
              weight: form.weight,
              length: form.length,
              width: form.width,
              height: form.height,
            }}
            onChange={updated => setForm({ ...form, ...updated })}
          />

          <div className="flex gap-2.5 pt-3 border-t border-gray-100">
            <button
              type="submit"
              className="flex-1 bg-flipkart-600 hover:bg-flipkart-700 text-white text-xs font-bold py-3 rounded-xl transition-colors shadow-md"
            >
              Save & Update Listing
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ====================================================
// SHIPROCKET MODALS & ORDERS MANAGEMENT
// ====================================================

// 1. SHIP WITH SHIPROCKET DISPATCH MODAL
function ShipWithShiprocketModal({
  order,
  onClose,
  onShipped,
  showToast,
}: {
  order: SellerOrder;
  onClose: () => void;
  onShipped: (updatedOrder: SellerOrder) => void;
  showToast: (m: string) => void;
}) {
  const [pickupLocations, setPickupLocations] = useState<PickupLocation[]>([]);
  const [selectedPickup, setSelectedPickup] = useState<string>('');
  const [courierList, setCourierList] = useState<CourierPartner[]>([]);
  const [selectedCourierId, setSelectedCourierId] = useState<number>(1);
  const [loadingCouriers, setLoadingCouriers] = useState(false);
  const [dispatching, setDispatching] = useState(false);

  // Editable Weight & Dimensions
  const [weightKg, setWeightKg] = useState<number>(0.4);
  const [lengthCm, setLengthCm] = useState<number>(25);
  const [widthCm, setWidthCm] = useState<number>(18);
  const [heightCm, setHeightCm] = useState<number>(4);

  // Editable Buyer Delivery Address
  const [deliveryName, setDeliveryName] = useState(order.customerName || 'Customer');
  const [deliveryPhone, setDeliveryPhone] = useState(order.customerPhone || '+91 9876543210');
  const [deliveryAddress, setDeliveryAddress] = useState(order.customerAddress || 'Flat 402, Sunshine Heights, Outer Ring Rd');
  const [deliveryCity, setDeliveryCity] = useState(order.customerCity || 'Bengaluru');
  const [deliveryState, setDeliveryState] = useState('Karnataka');
  const [deliveryPin, setDeliveryPin] = useState('560103');

  useEffect(() => {
    const locs = getPickupLocations();
    setPickupLocations(locs);
    if (locs.length > 0) {
      const def = locs.find(l => l.is_default) || locs[0];
      setSelectedPickup(def.name);
      fetchRates(def.pincode, deliveryPin, weightKg);
    }
  }, []);

  const fetchRates = async (pickupPin: string, destPin: string, wt: number) => {
    setLoadingCouriers(true);
    try {
      const couriers = await getAvailableCouriers(pickupPin, destPin, wt);
      setCourierList(couriers);
      if (couriers.length > 0) {
        setSelectedCourierId(couriers[0].id);
      }
    } finally {
      setLoadingCouriers(false);
    }
  };

  const handlePickupChange = (locName: string) => {
    setSelectedPickup(locName);
    const loc = pickupLocations.find(l => l.name === locName);
    if (loc) {
      fetchRates(loc.pincode, deliveryPin, weightKg);
    }
  };

  const handleDispatch = async () => {
    setDispatching(true);
    const selectedCourier = courierList.find(c => c.id === selectedCourierId) || courierList[0];
    const awb = generateAWBCode(selectedCourier?.name || 'Delhivery');

    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));

    const updatedOrder: SellerOrder = {
      ...order,
      status: 'shipped',
      trackingId: awb,
      awbCode: awb,
      courierName: selectedCourier?.name || 'Delhivery Surface',
      pickupLocation: selectedPickup || 'Primary Central Warehouse',
      customerName: deliveryName,
      customerPhone: deliveryPhone,
      customerAddress: deliveryAddress,
      customerCity: deliveryCity,
    };

    // Save shipment record in Shiprocket persistent database
    saveShipment({
      orderId: order.id,
      orderNumber: order.orderNumber,
      awbCode: awb,
      courierName: selectedCourier?.name || 'Delhivery Surface',
      pickupLocation: selectedPickup || 'Primary Central Warehouse',
      destinationCity: deliveryCity,
      customerName: deliveryName,
      status: 'manifest_generated',
      createdAt: new Date().toISOString(),
      expectedDelivery: selectedCourier?.estimated_delivery_days
        ? `${selectedCourier.estimated_delivery_days} days`
        : '2-3 days',
      rate: selectedCourier?.rate || 42,
    });

    setDispatching(false);
    showToast(`🚀 Dispatched with Shiprocket! AWB: ${awb}`);
    onShipped(updatedOrder);
  };

  const selectedCourier = courierList.find(c => c.id === selectedCourierId);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl animate-scale-up border border-emerald-100 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
              <Truck size={20} className="text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold tracking-tight">Ship Order via Shiprocket API</h3>
                <span className="text-[10px] bg-emerald-400/20 text-emerald-200 border border-emerald-400/30 px-2 py-0.5 rounded-full font-mono">
                  Live Dispatch
                </span>
              </div>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Order: <span className="font-mono font-bold text-white">{order.orderNumber}</span> • Total: {formatPrice(order.totalAmount)}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-4 text-xs flex-1">
          {/* Order Summary Item */}
          <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-100">
            <img src={order.items[0]?.image} alt="" className="w-12 h-12 rounded-xl object-cover border border-gray-200" />
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 line-clamp-1">{order.items[0]?.title}</p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Qty: {order.items[0]?.quantity} • Payment: <b className="text-emerald-700">{order.paymentMethod}</b>
              </p>
            </div>
          </div>

          {/* 1. Pickup Warehouse Selection */}
          <div className="space-y-1.5 bg-emerald-50/50 p-3.5 rounded-2xl border border-emerald-200/80">
            <label className="font-bold text-gray-900 flex items-center gap-1.5">
              <MapPin size={14} className="text-emerald-700" />
              1. Select Pickup Warehouse / Hub (पिकअप वेयरहाउस) *
            </label>
            <select
              value={selectedPickup}
              onChange={e => handlePickupChange(e.target.value)}
              className="w-full bg-white border border-emerald-300 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 outline-none focus:border-emerald-600 shadow-2xs"
            >
              {pickupLocations.map(loc => (
                <option key={loc.id} value={loc.name}>
                  📍 {loc.name} — {loc.address_line1}, {loc.city}, {loc.state} (PIN: {loc.pincode}) {loc.is_default ? '★ Primary' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* 2. Customer Delivery Destination */}
          <div className="space-y-2 bg-blue-50/40 p-3.5 rounded-2xl border border-blue-100">
            <label className="font-bold text-gray-900 flex items-center gap-1.5">
              <Navigation size={14} className="text-blue-600" />
              2. Buyer Delivery Address (ग्राहक का पता)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <span className="text-[10px] text-gray-500 block mb-0.5">Recipient Name</span>
                <input
                  value={deliveryName}
                  onChange={e => setDeliveryName(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block mb-0.5">Phone Number</span>
                <input
                  value={deliveryPhone}
                  onChange={e => setDeliveryPhone(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                />
              </div>
              <div className="sm:col-span-2">
                <span className="text-[10px] text-gray-500 block mb-0.5">Street Address</span>
                <input
                  value={deliveryAddress}
                  onChange={e => setDeliveryAddress(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-gray-500 block mb-0.5">City</span>
                  <input
                    value={deliveryCity}
                    onChange={e => setDeliveryCity(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block mb-0.5">State</span>
                  <input
                    value={deliveryState}
                    onChange={e => setDeliveryState(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block mb-0.5">Delivery Pincode</span>
                <input
                  value={deliveryPin}
                  onChange={e => {
                    setDeliveryPin(e.target.value);
                    const loc = pickupLocations.find(l => l.name === selectedPickup) || pickupLocations[0];
                    if (loc && e.target.value.length === 6) {
                      fetchRates(loc.pincode, e.target.value, weightKg);
                    }
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* 3. Parcel Weight & Dimensions */}
          <div className="space-y-2 bg-gray-50 p-3.5 rounded-2xl border border-gray-200">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-900 flex items-center gap-1.5">
                <Box size={14} className="text-gray-700" />
                3. Parcel Weight & Package Dimensions
              </label>
              <span className="text-[10px] text-gray-500">
                Volumetric: {((lengthCm * widthCm * heightCm) / 5000).toFixed(2)} kg
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              <div>
                <span className="text-[10px] text-gray-500 block">Weight (kg)</span>
                <input
                  type="number"
                  step="0.05"
                  value={weightKg}
                  onChange={e => {
                    const val = parseFloat(e.target.value) || 0.4;
                    setWeightKg(val);
                    const loc = pickupLocations.find(l => l.name === selectedPickup) || pickupLocations[0];
                    if (loc) fetchRates(loc.pincode, deliveryPin, val);
                  }}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-bold"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">L (cm)</span>
                <input
                  type="number"
                  value={lengthCm}
                  onChange={e => setLengthCm(Number(e.target.value) || 25)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">W (cm)</span>
                <input
                  type="number"
                  value={widthCm}
                  onChange={e => setWidthCm(Number(e.target.value) || 18)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold"
                />
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block">H (cm)</span>
                <input
                  type="number"
                  value={heightCm}
                  onChange={e => setHeightCm(Number(e.target.value) || 4)}
                  className="w-full bg-white border border-gray-200 rounded-lg px-2 py-1.5 text-xs font-semibold"
                />
              </div>
            </div>
          </div>

          {/* 4. Select Courier Partner */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-gray-900 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                4. Select Shiprocket Courier Partner (कूरियर पार्टनर चुनें)
              </label>
              {loadingCouriers && <span className="text-[10px] text-emerald-600 animate-pulse font-semibold">Calculating best rates...</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {courierList.map(c => {
                const isSelected = selectedCourierId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCourierId(c.id)}
                    className={`text-left p-3 rounded-2xl border-2 transition-all relative ${
                      isSelected
                        ? 'border-emerald-600 bg-emerald-50/70 shadow-xs ring-2 ring-emerald-500/20'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center font-bold text-xs text-gray-700 border border-gray-200">
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-xs leading-tight">{c.name}</p>
                          <p className="text-[10px] text-gray-500">Est. {c.estimated_delivery_days} days</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-emerald-700 text-sm">₹{c.rate}</span>
                        <span className="text-[10px] text-gray-400 block">excl. GST</span>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-gray-100 flex items-center justify-between text-[10px]">
                      <span className="text-gray-500 flex items-center gap-1">
                        ⭐ {c.rating} • {c.mode}
                      </span>
                      {c.is_recommended && (
                        <span className="bg-emerald-600 text-white font-bold px-1.5 py-0.5 rounded text-[9px]">
                          ⚡ Best Value
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-gray-50 p-4 border-t border-gray-100 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] text-gray-500 block">Total Shipping Rate:</span>
            <span className="text-base font-extrabold text-emerald-700">₹{selectedCourier?.rate || 42}</span>
            <span className="text-[10px] text-gray-400 ml-1.5">via {selectedCourier?.name || 'Shiprocket'}</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2.5 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold rounded-xl text-xs"
            >
              Cancel
            </button>
            <button
              onClick={handleDispatch}
              disabled={dispatching}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition-all flex items-center gap-2"
            >
              {dispatching ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Generating AWB & Booking Pickup...
                </>
              ) : (
                <>
                  <Printer size={15} />
                  Generate Shiprocket AWB & Dispatch
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    
  );
}

// 2. SHIPPING LABEL & BARCODE MODAL (Print Ready)
function ShippingLabelModal({
  order,
  onClose,
}: {
  order: SellerOrder;
  onClose: () => void;
}) {
  const awb = order.awbCode || order.trackingId || 'DEL8492019482';
  const courier = order.courierName || 'Delhivery Surface Express';
  const pickup = order.pickupLocation || 'Primary Central Warehouse';

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl animate-scale-up border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gray-900 text-white px-5 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Printer size={18} className="text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider">Shiprocket Standard Shipping Label</h3>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full text-white/70 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Printable Label Container */}
        <div className="p-5">
          <div className="border-2 border-dashed border-gray-400 p-4 rounded-xl bg-white space-y-3 font-sans text-gray-900">
            {/* Top Bar with Logistics Logo and Routing */}
            <div className="flex items-center justify-between border-b-2 border-gray-900 pb-2">
              <div>
                <span className="text-base font-black tracking-tight text-gray-900 uppercase">AKSelling Logistics</span>
                <p className="text-[9px] text-gray-600 font-mono">POWERED BY SHIPROCKET</p>
              </div>
              <div className="text-right">
                <span className="bg-gray-900 text-white font-mono font-bold text-xs px-2 py-0.5 rounded">
                  {courier.split(' ')[0].toUpperCase()} - AIR
                </span>
                <p className="text-[9px] font-mono mt-0.5 text-gray-600">ROUTING: HUB-BLR-04</p>
              </div>
            </div>

            {/* Barcode Visual */}
            <div className="text-center py-2 bg-gray-50 rounded-lg border border-gray-200 space-y-1">
              <div className="inline-flex items-center justify-center gap-0.5 h-12 px-2">
                {[4, 2, 6, 1, 3, 5, 2, 7, 2, 4, 1, 6, 3, 2, 5, 4, 2, 6, 1, 3, 5, 2, 7, 2, 4, 1, 6, 3, 2, 5].map((w, i) => (
                  <div
                    key={i}
                    style={{ width: `${(w % 3) + 1.5}px` }}
                    className="h-10 bg-black inline-block mx-[1px]"
                  />
                ))}
              </div>
              <p className="font-mono text-xs font-extrabold tracking-widest text-gray-900">AWB: {awb}</p>
            </div>

            {/* Consignee (Deliver To) Box */}
            <div className="border-2 border-gray-900 p-2.5 rounded-lg space-y-0.5">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">Deliver To (ग्राहक):</span>
              <p className="font-extrabold text-xs text-gray-900">{order.customerName}</p>
              <p className="text-[11px] text-gray-700">{order.customerAddress || 'Flat 402, Sunshine Heights, Outer Ring Rd'}</p>
              <p className="text-[11px] font-bold text-gray-900">
                {order.customerCity || 'Bengaluru'} - <span className="font-mono text-xs bg-yellow-200 px-1 py-0.2 rounded font-black">560103</span>
              </p>
              <p className="text-[10px] text-gray-600 font-mono mt-0.5">Contact: {order.customerPhone || '+91 9876543210'}</p>
            </div>

            {/* Shipper (Return/Pickup Address) */}
            <div className="bg-gray-50 p-2 rounded-lg border border-gray-200 text-[10px] space-y-0.5">
              <span className="font-bold text-gray-600 uppercase">Shipped By (Seller & Hub):</span>
              <p className="font-bold text-gray-900">{pickup}</p>
              <p className="text-gray-600">Plot 12, Industrial Area, Surat, Gujarat - 395002</p>
              <p className="text-gray-600 font-mono">Seller GSTIN: 24AABCA1234F1Z5 • Support: support@akselling.com</p>
            </div>

            {/* Order & Package Specs Table */}
            <table className="w-full text-[10px] border border-gray-300">
              <tbody>
                <tr className="border-b border-gray-200 bg-gray-100 font-bold">
                  <td className="p-1 border-r border-gray-300">Order #</td>
                  <td className="p-1 border-r border-gray-300">Items (SKU)</td>
                  <td className="p-1 border-r border-gray-300">Payment</td>
                  <td className="p-1 text-right">Total</td>
                </tr>
                <tr className="border-b border-gray-200">
                  <td className="p-1 font-mono border-r border-gray-300 font-bold">{order.orderNumber}</td>
                  <td className="p-1 border-r border-gray-300 font-medium truncate max-w-[120px]">{order.items[0]?.title}</td>
                  <td className="p-1 border-r border-gray-300 font-bold text-emerald-800">{order.paymentMethod}</td>
                  <td className="p-1 text-right font-bold">{formatPrice(order.totalAmount)}</td>
                </tr>
              </tbody>
            </table>

            {/* Footer QR & Verification */}
            <div className="flex items-center justify-between text-[9px] text-gray-500 pt-1">
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-600" />
                <span>Verified by Shiprocket Automated Manifest</span>
              </div>
              <span className="font-mono">Printed: {new Date().toLocaleDateString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-gray-50 px-5 py-3.5 border-t border-gray-200 flex gap-2 justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold text-xs rounded-xl"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-sm transition-all"
          >
            <Printer size={15} />
            Print Shipping Label (A4 / Thermal)
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. SHIPMENT TRACKING MODAL (Live Shiprocket Tracking)
function ShipmentTrackingModal({
  order,
  onClose,
}: {
  order: SellerOrder;
  onClose: () => void;
}) {
  const awb = order.awbCode || order.trackingId || 'DEL8492019482';
  const courier = order.courierName || 'Delhivery Surface';
  const pickup = order.pickupLocation || 'Primary Central Warehouse';

  const [copied, setCopied] = useState(false);

  const copyAWB = () => {
    navigator.clipboard.writeText(awb);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const steps = [
    { title: 'Order Received & Confirmed', date: order.orderDate, done: true, desc: 'Customer placed order with online verification' },
    { title: `Pickup Scheduled at ${pickup}`, date: order.orderDate, done: true, desc: 'Courier rider assigned for warehouse pickup' },
    { title: 'Manifest Generated & Package Picked Up', date: order.orderDate, done: true, desc: `Dispatched via ${courier}` },
    { title: 'In-Transit (Hub Sorting Facility)', date: 'Today, Live', active: true, done: false, desc: 'Package scanned at Regional Sorting Center' },
    { title: 'Out for Delivery', date: 'Expected Tomorrow', done: false, desc: `Delivery executive assigned to ${order.customerCity}` },
    { title: 'Delivered to Customer', date: 'Pending', done: false, desc: 'OTP delivery verification' },
  ];

  return (
    <div className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl animate-scale-up border border-gray-200 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/15 rounded-xl">
              <Navigation size={18} className="text-emerald-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Shiprocket Live Tracking</h3>
              <p className="text-xs text-emerald-100/80 mt-0.5">
                Courier: <span className="font-semibold text-white">{courier}</span>
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-white/10 rounded-full text-white/70 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {/* Tracking Details */}
        <div className="p-5 space-y-4 text-xs">
          {/* AWB Card */}
          <div className="flex items-center justify-between bg-emerald-50 p-3.5 rounded-2xl border border-emerald-200">
            <div>
              <span className="text-[10px] text-gray-500 font-semibold block">Shiprocket AWB Tracking Code:</span>
              <span className="text-sm font-black font-mono text-emerald-900">{awb}</span>
            </div>
            <button
              onClick={copyAWB}
              className="px-3 py-1.5 bg-white border border-emerald-300 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg text-xs flex items-center gap-1 shadow-2xs"
            >
              {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          {/* Timeline */}
          <div className="space-y-3 pt-1">
            {steps.map((st, i) => (
              <div key={st.title} className="flex gap-3 relative">
                {/* Line connector */}
                {i < steps.length - 1 && (
                  <div
                    className={`absolute left-3.5 top-6 bottom-0 w-0.5 ${
                      st.done ? 'bg-emerald-500' : 'bg-gray-200'
                    }`}
                  />
                )}
                {/* Step Circle */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 font-bold text-[11px] ${
                    st.done
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : st.active
                      ? 'bg-teal-500 text-white ring-4 ring-teal-100 animate-pulse'
                      : 'bg-gray-100 text-gray-400 border border-gray-300'
                  }`}
                >
                  {st.done ? <Check size={14} /> : i + 1}
                </div>
                {/* Content */}
                <div className="flex-1 pb-3">
                  <div className="flex items-center justify-between">
                    <p className={`font-bold text-xs ${st.active ? 'text-teal-900' : st.done ? 'text-gray-900' : 'text-gray-400'}`}>
                      {st.title}
                    </p>
                    <span className="text-[10px] text-gray-400 font-mono">{st.date}</span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">{st.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-gray-50 p-4 border-t border-gray-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-gray-900 hover:bg-black text-white font-bold text-xs rounded-xl"
          >
            Close Tracking
          </button>
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 3. ORDERS MANAGEMENT COMPONENT (Enhanced with Shiprocket)
// ----------------------------------------------------
function OrdersManagement({
  orders,
  setOrders,
  showToast,
}: {
  orders: SellerOrder[];
  setOrders: React.Dispatch<React.SetStateAction<SellerOrder[]>>;
  showToast: (m: string) => void;
}) {
  const [filter, setFilter] = useState<'all' | 'pending' | 'processing' | 'shipped' | 'delivered'>('all');
  const [shippingOrder, setShippingOrder] = useState<SellerOrder | null>(null);
  const [labelOrder, setLabelOrder] = useState<SellerOrder | null>(null);
  const [trackingOrder, setTrackingOrder] = useState<SellerOrder | null>(null);

  const updateOrderStatus = (id: string, newStatus: SellerOrder['status']) => {
    setOrders(prev =>
      prev.map(o => {
        if (o.id === id) {
          return {
            ...o,
            status: newStatus,
            trackingId:
              newStatus === 'shipped' && !o.trackingId
                ? 'SR-' + Math.floor(1000000000 + Math.random() * 9000000000)
                : o.trackingId,
          };
        }
        return o;
      })
    );
    showToast(`Order status changed to ${newStatus.toUpperCase()}`);
  };

  const handleOrderShipped = (updatedOrder: SellerOrder) => {
    setOrders(prev => prev.map(o => (o.id === updatedOrder.id ? updatedOrder : o)));
    setShippingOrder(null);
    setLabelOrder(updatedOrder);
  };

  const filteredOrders = orders.filter(o => (filter === 'all' ? true : o.status === filter));

  return (
    <div className="space-y-4">
      {/* Shiprocket Quick Notification Banner */}
      <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-cyan-50 border border-emerald-200 p-3.5 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Truck size={17} />
          </div>
          <div>
            <span className="text-xs font-bold text-gray-900 block">
              Shiprocket Automated Order Fulfillment Ready
            </span>
            <span className="text-[11px] text-gray-600">
              Click <b>"Ship with Shiprocket"</b> on any processing order to select warehouse, auto-generate AWB & print label.
            </span>
          </div>
        </div>
        <span className="text-[10px] font-bold bg-emerald-600 text-white px-2.5 py-1 rounded-lg flex items-center gap-1 shadow-2xs whitespace-nowrap">
          <ShieldCheck size={12} /> Auto-Sync Active
        </span>
      </div>

      {/* Orders Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        {(['all', 'pending', 'processing', 'shipped', 'delivered'] as const).map(st => {
          const count = st === 'all' ? orders.length : orders.filter(o => o.status === st).length;
          return (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-1.5 rounded-xl font-bold capitalize border transition-all whitespace-nowrap flex items-center gap-1.5 ${
                filter === st
                  ? 'bg-flipkart-600 text-white border-flipkart-600 shadow-2xs'
                  : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
              }`}
            >
              <span>{st === 'all' ? 'All Orders' : st}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  filter === st ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-200">
          <ShoppingBag size={40} className="text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-700">No orders in this bucket</p>
          <p className="text-xs text-gray-500 mt-1">New incoming customer orders will appear here automatically.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs space-y-3">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                <div>
                  <span className="text-[11px] font-bold text-gray-900 font-mono">{order.orderNumber}</span>
                  <p className="text-[10px] text-gray-500">{order.orderDate} • {order.paymentMethod}</p>
                </div>
                <div className="flex items-center gap-2">
                  {order.courierName && (
                    <span className="text-[10px] bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded-md border border-emerald-200 flex items-center gap-1">
                      <Truck size={11} /> {order.courierName}
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize ${
                      order.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : order.status === 'processing'
                        ? 'bg-blue-100 text-blue-800'
                        : order.status === 'shipped'
                        ? 'bg-purple-100 text-purple-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>

              {/* Customer & Item details */}
              <div className="flex gap-3">
                <img
                  src={order.items[0]?.image}
                  alt=""
                  className="w-14 h-14 rounded-xl object-cover border border-gray-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-900 line-clamp-1">{order.items[0]?.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Qty: {order.items[0]?.quantity} • Total: <b className="text-gray-900">{formatPrice(order.totalAmount)}</b>
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-gray-500 mt-1">
                    <span>
                      Customer: <span className="text-gray-800 font-semibold">{order.customerName}</span> ({order.customerCity})
                    </span>
                    {order.pickupLocation && (
                      <span className="text-emerald-700 font-medium flex items-center gap-0.5">
                        <MapPin size={11} /> Hub: {order.pickupLocation}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* AWB Tracking Banner */}
              {(order.awbCode || order.trackingId) && (
                <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-2.5 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-500 font-medium">Shiprocket AWB:</span>
                    <span className="font-mono font-black text-emerald-900">{order.awbCode || order.trackingId}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setTrackingOrder(order)}
                      className="text-[11px] text-emerald-700 hover:text-emerald-900 font-bold flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-emerald-100 transition-colors"
                    >
                      <Navigation size={12} /> Live Track
                    </button>
                    <button
                      onClick={() => setLabelOrder(order)}
                      className="text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2 py-0.5 rounded-md flex items-center gap-1 shadow-2xs"
                    >
                      <Printer size={12} /> Print Label
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons per status */}
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
                {order.status === 'pending' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'processing')}
                    className="px-3 py-1.5 bg-flipkart-600 hover:bg-flipkart-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Accept & Pack Order
                  </button>
                )}

                {/* SHIPROCKET SHIP BUTTON */}
                {order.status === 'processing' && (
                  <button
                    onClick={() => setShippingOrder(order)}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                  >
                    <Truck size={15} /> Ship via Shiprocket (पिकअप व लेबल)
                  </button>
                )}

                {order.status === 'shipped' && (
                  <button
                    onClick={() => updateOrderStatus(order.id, 'delivered')}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-colors"
                  >
                    Mark as Delivered
                  </button>
                )}

                {order.status === 'delivered' && (
                  <span className="text-xs text-emerald-600 font-bold flex items-center gap-1">
                    <CheckCircle2 size={14} /> Delivery Complete
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SHIPROCKET DISPATCH MODAL */}
      {shippingOrder && (
        <ShipWithShiprocketModal
          order={shippingOrder}
          onClose={() => setShippingOrder(null)}
          onShipped={handleOrderShipped}
          showToast={showToast}
        />
      )}

      {/* PRINT SHIPPING LABEL MODAL */}
      {labelOrder && (
        <ShippingLabelModal
          order={labelOrder}
          onClose={() => setLabelOrder(null)}
        />
      )}

      {/* LIVE SHIPMENT TRACKING MODAL */}
      {trackingOrder && (
        <ShipmentTrackingModal
          order={trackingOrder}
          onClose={() => setTrackingOrder(null)}
        />
      )}
    </div>
  );
}

// ----------------------------------------------------
// 4. RETURNS MANAGEMENT COMPONENT
// ----------------------------------------------------
function ReturnsManagement({
  returns,
  setReturns,
  showToast,
}: {
  returns: ReturnRow[];
  setReturns: React.Dispatch<React.SetStateAction<ReturnRow[]>>;
  showToast: (m: string) => void;
}) {
  const updateReturnStatus = (id: string, status: ReturnRow['status']) => {
    setReturns(prev => prev.map(r => (r.id === id ? { ...r, status } : r)));
    showToast(`Return request ${status.toUpperCase()}`);
  };

  return (
    <div className="space-y-3">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5">
        <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
        <p className="text-xs text-amber-900 leading-relaxed">
          <b>Flipkart Seller Guarantee Policy:</b> Process returns within 48 hours to maintain a high Seller Tier rating and avoid dispute penalties.
        </p>
      </div>

      {returns.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center border border-gray-200">
          <RotateCcw size={40} className="text-gray-300 mx-auto mb-2" />
          <p className="text-sm font-bold text-gray-700">Zero Pending Returns</p>
          <p className="text-xs text-gray-500 mt-1">All customer return requests have been processed.</p>
        </div>
      ) : (
        returns.map(r => (
          <div key={r.id} className="bg-white rounded-2xl p-4 border border-gray-200 shadow-2xs space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex gap-3">
                <img src={r.product_image} alt="" className="w-14 h-14 rounded-xl object-cover border border-gray-100" />
                <div>
                  <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{r.product_title}</h4>
                  <p className="text-[11px] text-gray-500">Order: {r.order_id} • {r.created_at}</p>
                  <p className="text-[11px] text-gray-600 font-medium">Customer: {r.customer_name}</p>
                </div>
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                  r.status === 'approved'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : r.status === 'rejected'
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                {r.status}
              </span>
            </div>

            <div className="bg-gray-50 p-2.5 rounded-xl text-xs text-gray-700">
              <span className="font-semibold text-gray-500 block text-[10px] uppercase">Reason for Return</span>
              {r.reason}
            </div>

            {r.status === 'requested' && (
              <div className="flex gap-2 pt-2 border-t border-gray-100">
                <button
                  onClick={() => updateReturnStatus(r.id, 'approved')}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 rounded-xl transition-colors shadow-2xs"
                >
                  Approve Replacement / Refund
                </button>
                <button
                  onClick={() => updateReturnStatus(r.id, 'rejected')}
                  className="px-4 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold py-2 rounded-xl transition-colors border border-rose-200"
                >
                  Reject Claim
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// ----------------------------------------------------
// 5. PAYOUTS & BANK MANAGEMENT COMPONENT
// ----------------------------------------------------
function PayoutsManagement({
  accounts,
  setAccounts,
  showToast,
  totalRevenue,
}: {
  accounts: BankAccount[];
  setAccounts: React.Dispatch<React.SetStateAction<BankAccount[]>>;
  showToast: (m: string) => void;
  totalRevenue: number;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    account_holder: '',
    account_number: '',
    ifsc_code: '',
    bank_name: '',
    upi_id: '',
  });

  const handleAdd = () => {
    if (!form.account_holder.trim() || !form.account_number.trim() || !form.ifsc_code.trim()) {
      alert('Please fill out account holder name, account number and IFSC code.');
      return;
    }
    const newAcc: BankAccount = {
      id: 'bank_' + Date.now(),
      account_holder: form.account_holder,
      account_number: '•••• ' + form.account_number.slice(-4),
      ifsc_code: form.ifsc_code.toUpperCase(),
      bank_name: form.bank_name || 'Bank Account',
      upi_id: form.upi_id,
      is_primary: accounts.length === 0,
    };
    setAccounts(prev => [...prev, newAcc]);
    setShowAdd(false);
    showToast('Bank account linked for payouts!');
    setForm({ account_holder: '', account_number: '', ifsc_code: '', bank_name: '', upi_id: '' });
  };

  return (
    <div className="space-y-4">
      {/* Payout Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Available Balance</span>
          <h3 className="text-2xl font-extrabold text-gray-900 mt-1">₹14,850.00</h3>
          <p className="text-xs text-emerald-600 font-semibold mt-1">Next automatic settlement in 2 days</p>
          <button
            onClick={() => showToast('Withdrawal request initiated successfully!')}
            className="mt-3 w-full bg-flipkart-600 hover:bg-flipkart-700 text-white text-xs font-bold py-2.5 rounded-xl shadow-xs transition-colors"
          >
            Request Instant Payout
          </button>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs">
          <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Lifetime Disbursed</span>
          <h3 className="text-2xl font-extrabold text-gray-900 mt-1">₹{(totalRevenue * 0.92).toFixed(0)}</h3>
          <p className="text-xs text-gray-500 mt-1">0% Commission tier active on AKSelling</p>
          <div className="mt-3 flex items-center justify-between text-xs bg-gray-50 p-2 rounded-xl">
            <span className="text-gray-600">TDS / TCS Deductions:</span>
            <span className="font-bold text-gray-800">1.0% compliant</span>
          </div>
        </div>
      </div>

      {/* Linked Bank Accounts */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">Linked Bank & Settlement Accounts</h3>
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="text-xs font-bold text-flipkart-600 hover:underline flex items-center gap-1"
          >
            <Plus size={14} /> Link New Account
          </button>
        </div>

        {showAdd && (
          <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200">
            <h4 className="text-xs font-bold text-gray-800">Add Bank Details for Direct NEFT/IMPS Transfer</h4>
            <div>
              <label className="text-[11px] font-semibold text-gray-600 block mb-1">Account Holder Name *</label>
              <input
                value={form.account_holder}
                onChange={e => setForm({ ...form, account_holder: e.target.value })}
                placeholder="As per bank passbook"
                className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">Account Number *</label>
                <input
                  value={form.account_number}
                  onChange={e => setForm({ ...form, account_number: e.target.value })}
                  placeholder="Account Number"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-gray-600 block mb-1">IFSC Code *</label>
                <input
                  value={form.ifsc_code}
                  onChange={e => setForm({ ...form, ifsc_code: e.target.value.toUpperCase() })}
                  placeholder="e.g. HDFC0001234"
                  className="w-full bg-white border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleAdd}
                className="flex-1 bg-flipkart-600 text-white text-xs font-bold py-2 rounded-xl hover:bg-flipkart-700"
              >
                Verify & Save Bank
              </button>
              <button
                onClick={() => setShowAdd(false)}
                className="px-3 bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        <div className="space-y-2">
          {accounts.map(acc => (
            <div key={acc.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl bg-gray-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Building2 size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-bold text-gray-900">{acc.bank_name}</p>
                    {acc.is_primary && (
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 rounded">
                        PRIMARY
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{acc.account_number} • IFSC: {acc.ifsc_code}</p>
                  <p className="text-[10px] text-gray-400">{acc.account_holder}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 6. VIDEOS & LIVE COMMERCE COMPONENT
// ----------------------------------------------------
function VideosManagement({
  videos,
  setVideos,
  showToast,
}: {
  videos: Record<string, unknown>[];
  setVideos: React.Dispatch<React.SetStateAction<Record<string, unknown>[]>>;
  showToast: (m: string) => void;
}) {
  const [showUpload, setShowUpload] = useState(false);
  const [form, setForm] = useState({ title: '', thumbnail: '', description: '' });

  const handleUpload = () => {
    if (!form.title.trim() || !form.thumbnail.trim()) return;
    const newV = {
      id: 'vid_' + Date.now(),
      title: form.title,
      thumbnail: form.thumbnail,
      description: form.description,
      views: 0,
      likes: 0,
      status: 'Live',
    };
    setVideos(prev => [newV, ...prev]);
    setShowUpload(false);
    showToast('Video Reel published to AKSelling Play!');
    setForm({ title: '', thumbnail: '', description: '' });
  };

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-4 text-white flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold flex items-center gap-1.5">
            <Video size={18} /> AKSelling Play & Video Commerce
          </h3>
          <p className="text-xs text-purple-200 mt-0.5">Short videos get 3.2x higher conversion rates.</p>
        </div>
        <button
          onClick={() => setShowUpload(!showUpload)}
          className="bg-white text-purple-700 text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs hover:bg-purple-50"
        >
          + Upload Reel
        </button>
      </div>

      {showUpload && (
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs space-y-3">
          <h4 className="text-xs font-bold text-gray-900">Upload Product Showcase Video</h4>
          <div>
            <label className="text-[11px] font-semibold text-gray-700 block mb-1">Video Title</label>
            <input
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. 5 reasons why this smartwatch is unbeatable"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-gray-700 block mb-1">Thumbnail / Video Cover URL</label>
            <input
              value={form.thumbnail}
              onChange={e => setForm({ ...form, thumbnail: e.target.value })}
              placeholder="https://images.pexels.com/..."
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleUpload}
              className="flex-1 bg-purple-600 text-white text-xs font-bold py-2 rounded-xl hover:bg-purple-700"
            >
              Publish Video
            </button>
            <button
              onClick={() => setShowUpload(false)}
              className="px-4 bg-gray-100 text-gray-700 text-xs font-bold rounded-xl"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {videos.map(v => (
          <div key={v.id as string} className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-2xs">
            <div className="relative h-36 bg-gray-100">
              <img src={v.thumbnail as string} alt="" className="w-full h-full object-cover" />
              <span className="absolute top-2 right-2 bg-black/60 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                {v.status as string}
              </span>
            </div>
            <div className="p-3">
              <h4 className="text-xs font-bold text-gray-900 line-clamp-1">{v.title as string}</h4>
              <p className="text-[11px] text-gray-400 mt-1">
                {(v.views as number) || 0} views • {(v.likes as number) || 0} likes
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ----------------------------------------------------
// 7. MASTER BANNER MANAGEMENT COMPONENT (ADMIN/OWNER EXCLUSIVE)
// ----------------------------------------------------
const PRESET_GRADIENTS = [
  { label: 'Flipkart Blue', value: 'from-blue-600 to-indigo-800' },
  { label: 'Crimson Super Sale', value: 'from-rose-600 to-red-800' },
  { label: 'Emerald Fresh Deals', value: 'from-emerald-600 to-teal-800' },
  { label: 'Royal Purple Fest', value: 'from-purple-600 to-pink-800' },
  { label: 'Sunset Amber Gold', value: 'from-amber-600 to-orange-700' },
  { label: 'Cyber Dark Theme', value: 'from-zinc-900 via-gray-800 to-zinc-900' },
];

const PRESET_BANNER_IMAGES = [
  { label: 'Shopping Bags & Fashion', url: 'https://images.pexels.com/photos/5632402/pexels-photo-5632402.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Electronics & Audio', url: 'https://images.pexels.com/photos/3780681/pexels-photo-3780681.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Smartwatch Tech', url: 'https://images.pexels.com/photos/437037/pexels-photo-437037.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Clothing & Apparel', url: 'https://images.pexels.com/photos/297933/pexels-photo-297933.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { label: 'Sneakers & Shoes', url: 'https://images.pexels.com/photos/1598505/pexels-photo-1598505.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
];

function MasterBannerManagement({
  showToast,
}: {
  showToast: (m: string) => void;
}) {
  const [banners, setBanners] = useState<MasterBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBanner, setEditingBanner] = useState<MasterBanner | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<{
    title: string;
    subtitle: string;
    cta: string;
    image: string;
    gradient: string;
    active: boolean;
    display_order: number;
  }>({
    title: '',
    subtitle: '',
    cta: 'Shop Now',
    image: PRESET_BANNER_IMAGES[0].url,
    gradient: 'from-blue-600 to-indigo-800',
    active: true,
    display_order: 1,
  });

  const loadBanners = async () => {
    setLoading(true);
    const data = await fetchAllMasterBanners();
    setBanners(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const res = ev.target?.result as string;
      if (res) {
        setForm(prev => ({ ...prev, image: res }));
      }
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSaveBanner = async () => {
    if (!form.title.trim() || !form.subtitle.trim() || !form.image.trim()) {
      alert('Please fill out Banner Title, Subtitle, and provide a background image.');
      return;
    }

    if (editingBanner) {
      await updateMasterBanner(editingBanner.id, {
        title: form.title,
        subtitle: form.subtitle,
        cta: form.cta,
        image: form.image,
        gradient: form.gradient,
        active: form.active,
        display_order: form.display_order,
      });
      showToast('Banner updated and published live!');
      setEditingBanner(null);
    } else {
      await addMasterBanner({
        title: form.title,
        subtitle: form.subtitle,
        cta: form.cta || 'Shop Now',
        image: form.image,
        gradient: form.gradient || 'from-blue-600 to-indigo-800',
        active: form.active,
        display_order: banners.length + 1,
      });
      showToast('New Master Banner published to store homepage!');
      setShowAddModal(false);
    }

    await loadBanners();
  };

  const handleToggleActive = async (banner: MasterBanner) => {
    const newStatus = banner.active === false ? true : false;
    await updateMasterBanner(banner.id, { active: newStatus });
    setBanners(prev => prev.map(b => (b.id === banner.id ? { ...b, active: newStatus } : b)));
    showToast(newStatus ? 'Banner activated on Homepage' : 'Banner paused (hidden from store)');
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this promotional banner?')) return;
    await deleteMasterBanner(id);
    setBanners(prev => prev.filter(b => b.id !== id));
    showToast('Banner deleted.');
  };

  const handleMove = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= banners.length) return;

    const list = [...banners];
    const temp = list[index];
    list[index] = list[targetIndex];
    list[targetIndex] = temp;

    // re-assign display orders
    const reordered = list.map((b, i) => ({ ...b, display_order: i + 1 }));
    setBanners(reordered);
    saveLocalMasterBanners(reordered);
    showToast('Banner order updated!');
  };

  const openEdit = (b: MasterBanner) => {
    setEditingBanner(b);
    setForm({
      title: b.title,
      subtitle: b.subtitle,
      cta: b.cta,
      image: b.image,
      gradient: b.gradient,
      active: b.active !== false,
      display_order: b.display_order || 1,
    });
  };

  const openAdd = () => {
    setEditingBanner(null);
    setForm({
      title: '',
      subtitle: '',
      cta: 'Shop Now',
      image: PRESET_BANNER_IMAGES[0].url,
      gradient: 'from-blue-600 to-indigo-800',
      active: true,
      display_order: banners.length + 1,
    });
    setShowAddModal(true);
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 rounded-3xl p-5 text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="bg-white/20 p-1.5 rounded-xl">
              <Crown size={20} className="text-amber-200" />
            </span>
            <h2 className="text-base font-extrabold">Master Banner Control (होमपेज बैनर नियंत्रण)</h2>
          </div>
          <p className="text-xs text-white/90 mt-1 max-w-xl">
            यह कंट्रोल सिर्फ आपके पास है। यहाँ से आप AKSelling के होमपेज पर चलने वाले सभी प्रमोशनल और सेल बैनर्स को बदल, जोड़ या हटा सकते हैं।
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-white text-gray-900 hover:bg-amber-50 text-xs font-extrabold px-4 py-2.5 rounded-xl shadow-md transition-all flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus size={16} /> + Create New Banner
        </button>
      </div>

      {/* Live Preview Box */}
      {banners.filter(b => b.active !== false).length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-gray-800 flex items-center gap-1.5">
              <Eye size={15} className="text-flipkart-600" />
              Live Homepage Banners Preview ({banners.filter(b => b.active !== false).length} Active)
            </h3>
            <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              ● Live in Store
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {banners.filter(b => b.active !== false).map((b, idx) => (
              <div
                key={b.id}
                className={`relative h-36 rounded-xl overflow-hidden shadow-sm bg-gradient-to-br ${b.gradient} p-4 flex flex-col justify-center text-white`}
              >
                <img src={b.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
                <div className="relative z-10">
                  <span className="bg-white/30 text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase tracking-wider mb-1 inline-block">
                    Slot {idx + 1}
                  </span>
                  <h4 className="text-base font-extrabold line-clamp-1">{b.title}</h4>
                  <p className="text-xs text-white/90 line-clamp-1 mt-0.5">{b.subtitle}</p>
                  <button className="mt-2 text-[11px] bg-white text-gray-900 font-bold px-3 py-1 rounded-full shadow-xs w-fit">
                    {b.cta}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banners List with Management Tools */}
      <div className="bg-white rounded-2xl p-4 border border-gray-200 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-gray-900">All Master Banners ({banners.length})</h3>
          <span className="text-xs text-gray-500">Reorder, pause or edit any banner</span>
        </div>

        {loading ? (
          <div className="py-10 text-center">
            <Loader2 size={24} className="animate-spin text-flipkart-600 mx-auto" />
            <p className="text-xs text-gray-500 mt-2">Loading banners...</p>
          </div>
        ) : banners.length === 0 ? (
          <div className="py-10 text-center border-2 border-dashed border-gray-200 rounded-xl">
            <Crown size={32} className="text-gray-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-gray-700">No banners found</p>
            <button
              onClick={openAdd}
              className="mt-2 text-xs bg-flipkart-600 text-white px-3 py-1.5 rounded-lg font-bold"
            >
              + Create First Banner
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {banners.map((banner, index) => {
              const isActive = banner.active !== false;
              return (
                <div
                  key={banner.id}
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
                    isActive ? 'bg-white border-gray-200 shadow-2xs' : 'bg-gray-50/70 border-gray-200 opacity-70'
                  }`}
                >
                  {/* Thumbnail & Info */}
                  <div className="flex items-center gap-3">
                    <div className="relative w-20 h-14 rounded-xl overflow-hidden bg-gray-900 shrink-0 border border-gray-200">
                      <img src={banner.image} alt="" className="w-full h-full object-cover opacity-60" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1">
                        <span className="text-[9px] text-white font-bold">#{index + 1}</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold text-gray-900">{banner.title}</h4>
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                          isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {isActive ? 'ACTIVE' : 'PAUSED'}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 line-clamp-1">{banner.subtitle}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        Button: <span className="font-semibold text-gray-600">{banner.cta}</span> • Theme: {banner.gradient.replace('from-', '').split(' ')[0]}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 self-end sm:self-auto">
                    {/* Reorder Buttons */}
                    <div className="flex items-center bg-gray-100 rounded-lg p-0.5">
                      <button
                        onClick={() => handleMove(index, 'up')}
                        disabled={index === 0}
                        className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-30"
                        title="Move Up"
                      >
                        <ArrowUp size={14} />
                      </button>
                      <button
                        onClick={() => handleMove(index, 'down')}
                        disabled={index === banners.length - 1}
                        className="p-1 text-gray-600 hover:text-gray-900 disabled:opacity-30"
                        title="Move Down"
                      >
                        <ArrowDown size={14} />
                      </button>
                    </div>

                    {/* Toggle Active */}
                    <button
                      onClick={() => handleToggleActive(banner)}
                      className={`p-2 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors ${
                        isActive
                          ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                      title={isActive ? 'Pause Banner' : 'Activate Banner'}
                    >
                      {isActive ? <Eye size={14} /> : <EyeOff size={14} />}
                      <span className="text-[11px] hidden sm:inline">{isActive ? 'Live' : 'Hidden'}</span>
                    </button>

                    {/* Edit */}
                    <button
                      onClick={() => openEdit(banner)}
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-semibold transition-colors"
                      title="Edit Banner"
                    >
                      <Edit3 size={14} />
                    </button>

                    {/* Delete */}
                    <button
                      onClick={() => handleDelete(banner.id)}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-semibold transition-colors"
                      title="Delete Banner"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE / EDIT BANNER MODAL */}
      {(showAddModal || editingBanner) && (
        <div className="fixed inset-0 z-[80] bg-black/50 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                  <Crown size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {editingBanner ? 'Edit Master Banner' : 'Create New Promotional Banner'}
                  </h3>
                  <p className="text-xs text-gray-500">Live for all customers visiting AKSelling</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingBanner(null);
                }}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Live Mini Preview in Modal */}
            <div className={`relative h-32 rounded-2xl overflow-hidden p-4 text-white shadow-md bg-gradient-to-br ${form.gradient}`}>
              <img src={form.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
              <div className="relative z-10 flex flex-col justify-center h-full">
                <h4 className="text-lg font-extrabold drop-shadow-sm">{form.title || 'Your Banner Title Here'}</h4>
                <p className="text-xs text-white/90 mt-0.5">{form.subtitle || 'e.g. Up to 80% Off on Top Brands'}</p>
                <button className="mt-2 bg-white text-gray-900 text-xs font-bold px-3 py-1 rounded-full shadow-xs w-fit">
                  {form.cta || 'Shop Now'}
                </button>
              </div>
            </div>

            {/* Inputs */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Banner Headline / Title *</label>
                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Big Billion Fashion Days"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Offer Tagline / Subtitle *</label>
                <input
                  value={form.subtitle}
                  onChange={e => setForm({ ...form, subtitle: e.target.value })}
                  placeholder="e.g. Cotton T-Shirts, Shirts & Jeans starting ₹299"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">Button Call to Action (CTA)</label>
                <input
                  value={form.cta}
                  onChange={e => setForm({ ...form, cta: e.target.value })}
                  placeholder="Shop Now / Explore Deals"
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2 text-xs outline-none focus:border-flipkart-500"
                />
              </div>

              {/* Banner Background Image Upload / URL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-gray-700 block">Banner Background Image *</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-flipkart-50 text-flipkart-700 hover:bg-flipkart-100 border border-flipkart-200 px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <Upload size={14} /> Upload Image
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <input
                    value={form.image}
                    onChange={e => setForm({ ...form, image: e.target.value })}
                    placeholder="Or paste Image URL..."
                    className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs outline-none focus:border-flipkart-500"
                  />
                </div>

                {/* Preset HD Banners */}
                <div className="pt-1">
                  <span className="text-[10px] text-gray-400 block mb-1">Quick Select HD Preset Backgrounds:</span>
                  <div className="flex flex-wrap gap-1">
                    {PRESET_BANNER_IMAGES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setForm({ ...form, image: preset.url })}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border transition-all ${
                          form.image === preset.url
                            ? 'bg-flipkart-50 border-flipkart-500 text-flipkart-700 font-bold'
                            : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gradient Color Theme */}
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1.5">Color Gradient Theme</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {PRESET_GRADIENTS.map(grad => (
                    <button
                      key={grad.value}
                      type="button"
                      onClick={() => setForm({ ...form, gradient: grad.value })}
                      className={`p-2 rounded-xl text-left border transition-all flex items-center gap-2 ${
                        form.gradient === grad.value
                          ? 'border-flipkart-500 ring-2 ring-flipkart-200 bg-flipkart-50/50'
                          : 'border-gray-200 bg-white hover:bg-gray-50'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-lg bg-gradient-to-r ${grad.value} shrink-0`} />
                      <span className="text-[11px] font-semibold text-gray-800 truncate">{grad.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2.5 pt-3 border-t border-gray-100">
              <button
                onClick={handleSaveBanner}
                className="flex-1 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white text-xs font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Check size={16} />
                {editingBanner ? 'Update & Publish Live' : 'Publish Banner to Store'}
              </button>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingBanner(null);
                }}
                className="px-5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ----------------------------------------------------
// 7. SHIPROCKET LOGISTICS & WAREHOUSE MANAGER (साफ़-सुथरी जगह पर API व पिकअप हब)
// ----------------------------------------------------
function ShiprocketLogisticsManager({
  orders,
  showToast,
}: {
  orders: SellerOrder[];
  showToast: (m: string) => void;
}) {
  const [subTab, setSubTab] = useState<'connect' | 'warehouses' | 'calculator' | 'shipments'>('connect');

  // Config State
  const [config, setConfig] = useState<ShiprocketConfig>(getShiprocketConfig());
  const [showPassword, setShowPassword] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  // Warehouse Locations State
  const [locations, setLocations] = useState<PickupLocation[]>(getPickupLocations());
  const [showAddLocModal, setShowAddLocModal] = useState(false);
  const [locForm, setLocForm] = useState<Omit<PickupLocation, 'id'>>({
    name: '',
    contact_person: '',
    phone: '',
    address_line1: '',
    city: '',
    state: '',
    pincode: '',
    is_default: false,
  });

  // Rate Calculator State
  const [calcPickupPin, setCalcPickupPin] = useState('395002');
  const [calcDestPin, setCalcDestPin] = useState('560038');
  const [calcWeight, setCalcWeight] = useState(0.5);
  const [calcCouriers, setCalcCouriers] = useState<CourierPartner[]>([]);
  const [isCalculating, setIsCalculating] = useState(false);

  // Shipments List State
  const shipments = getShipments();
  const [selectedLabelOrder, setSelectedLabelOrder] = useState<SellerOrder | null>(null);
  const [selectedTrackOrder, setSelectedTrackOrder] = useState<SellerOrder | null>(null);

  const handleCalculateRates = useCallback(async () => {
    setIsCalculating(true);
    try {
      const res = await getAvailableCouriers(calcPickupPin, calcDestPin, calcWeight);
      setCalcCouriers(res);
    } finally {
      setIsCalculating(false);
    }
  }, [calcPickupPin, calcDestPin, calcWeight]);

  useEffect(() => {
    // Initial rate calculation for preview
    handleCalculateRates();
  }, [handleCalculateRates]);

  const handleSaveCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setTestResult(null);

    try {
      const res = await testShiprocketAuth(config.email, config.password);
      if (res.success) {
        const updatedConfig = {
          ...config,
          api_token: res.token || config.api_token,
          is_connected: true,
        };
        setConfig(updatedConfig);
        saveShiprocketConfig(updatedConfig);
        setTestResult({
          success: true,
          message: '✓ Shiprocket API connected successfully! Auto AWB generation is active.',
        });
        showToast('Shiprocket API connected & verified!');
      } else {
        setTestResult({
          success: false,
          message: res.error || 'Authentication failed. Please check credentials.',
        });
      }
    } catch {
      setTestResult({
        success: false,
        message: 'Network error connecting to Shiprocket server.',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locForm.name.trim() || !locForm.pincode.trim() || !locForm.address_line1.trim()) {
      alert('Please fill warehouse name, address and pincode.');
      return;
    }

    const newLoc: PickupLocation = {
      id: 'loc_' + Date.now(),
      ...locForm,
      is_default: locations.length === 0 ? true : locForm.is_default,
    };

    const updated = addPickupLocation(newLoc);
    setLocations(updated);
    setShowAddLocModal(false);
    showToast(`Pickup Warehouse "${newLoc.name}" added successfully!`);
    setLocForm({
      name: '',
      contact_person: '',
      phone: '',
      address_line1: '',
      city: '',
      state: '',
      pincode: '',
      is_default: false,
    });
  };

  const handleDeleteLocation = (id: string) => {
    if (!window.confirm('Are you sure you want to delete this pickup warehouse?')) return;
    const updated = deletePickupLocation(id);
    setLocations(updated);
    showToast('Pickup location removed.');
  };

  const handleSetDefaultLocation = (id: string) => {
    const updated = locations.map(l => ({
      ...l,
      is_default: l.id === id,
    }));
    setLocations(updated);
    try {
      localStorage.setItem('akselling_pickup_locations', JSON.stringify(updated));
    } catch {
      // ignore
    }
    showToast('Primary pickup warehouse updated!');
  };



  return (
    <div className="space-y-5 animate-fade-in">
      {/* Top Banner & Stats */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-cyan-900 rounded-3xl p-5 sm:p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-white/10 to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-white/15 rounded-xl backdrop-blur-xs">
                <Truck size={22} className="text-emerald-300" />
              </span>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">
                Shiprocket Logistics & Delivery Automation
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-emerald-100/90 leading-relaxed">
              Connect your Shiprocket API credentials, manage multi-city pickup warehouses, auto-assign couriers (Delhivery, BlueDart, Shadowfax) & print barcode labels instantly.
            </p>
          </div>

          {/* Connection Status Badge */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/15 shrink-0 flex items-center gap-3">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </div>
            <div>
              <p className="text-xs font-bold">{config.is_connected ? 'Shiprocket API Active' : 'Ready to Connect'}</p>
              <p className="text-[10px] text-emerald-200 font-mono">
                {config.email || 'seller.logistics@akselling.com'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t border-white/15 text-white">
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-emerald-200 block font-medium">Pickup Warehouses</span>
            <span className="text-base font-extrabold">{locations.length} Hubs</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-emerald-200 block font-medium">Active Shipments</span>
            <span className="text-base font-extrabold">{orders.filter(o => o.status === 'shipped').length} In-Transit</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-emerald-200 block font-medium">Courier Rate</span>
            <span className="text-base font-extrabold">₹38 - ₹78 / parcel</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-emerald-200 block font-medium">Default Mode</span>
            <span className="text-base font-extrabold capitalize">{config.default_courier}</span>
          </div>
        </div>
      </div>

      {/* Clean Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'connect' as const, label: '🔑 Shiprocket API Credentials (साफ़-सुथरा सेटअप)', icon: <ShieldCheck size={14} /> },
          { id: 'warehouses' as const, label: `📍 Pickup Warehouses (${locations.length})`, icon: <MapPin size={14} /> },
          { id: 'calculator' as const, label: '⚡ Courier Rate Calculator', icon: <Package size={14} /> },
          { id: 'shipments' as const, label: `📦 All Dispatched Shipments (${shipments.length})`, icon: <Truck size={14} /> },
        ].map(item => (
          <button
            key={item.id}
            onClick={() => setSubTab(item.id)}
            className={`px-3.5 py-2 rounded-xl font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
              subTab === item.id
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* 1. API CONNECTION SUB-TAB (साफ़-सुथरा और सरल स्थान) */}
      {subTab === 'connect' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main Credentials Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                  <Key size={16} className="text-emerald-600" />
                  Shiprocket API Authentication & Key Settings
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Enter your registered Shiprocket email & API secret to enable 1-click AWB dispatch.
                </p>
              </div>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                <CheckCircle2 size={12} /> Live API V2
              </span>
            </div>

            {testResult && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  testResult.success
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-800 border border-red-200'
                }`}
              >
                {testResult.success ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                <span>{testResult.message}</span>
              </div>
            )}

            <form onSubmit={handleSaveCredentials} className="space-y-3.5">
              {/* Shiprocket Email */}
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-1">
                  Shiprocket Account Email (ईमेल आईडी) *
                </label>
                <input
                  type="email"
                  value={config.email}
                  onChange={e => setConfig({ ...config, email: e.target.value })}
                  placeholder="seller.logistics@akselling.com"
                  required
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-emerald-600 font-medium"
                />
              </div>

              {/* Shiprocket Password / Secret */}
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-1">
                  Shiprocket Password / Secret Key (पासवर्ड या सीक्रेट) *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={config.password}
                    onChange={e => setConfig({ ...config, password: e.target.value })}
                    placeholder="••••••••••••"
                    required
                    className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 pr-10 text-xs outline-none focus:border-emerald-600 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* JWT Bearer Token */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-800">
                    Shiprocket API Bearer Token (JWT ऑथेंटिकेशन टोकन)
                  </label>
                  <span className="text-[10px] text-gray-400">Auto-refreshed upon login</span>
                </div>
                <div className="flex gap-2">
                  <input
                    value={config.api_token}
                    onChange={e => setConfig({ ...config, api_token: e.target.value })}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="flex-1 border border-gray-200 bg-gray-50 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:border-emerald-600 font-mono text-gray-600"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(config.api_token);
                      showToast('API Bearer Token copied to clipboard!');
                    }}
                    className="px-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1"
                  >
                    <Copy size={13} /> Copy
                  </button>
                </div>
              </div>

              {/* Default Courier Partner Preference */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="text-xs font-bold text-gray-800 block mb-1">
                    Preferred Courier Priority (पसंदीदा कूरियर)
                  </label>
                  <select
                    value={config.default_courier}
                    onChange={e => setConfig({ ...config, default_courier: e.target.value as ShiprocketConfig['default_courier'] })}
                    className="w-full border border-gray-200 bg-white rounded-xl px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-600"
                  >
                    <option value="delhivery">Delhivery Surface (Best Coverage)</option>
                    <option value="bluedart">BlueDart Express (Fastest 1-Day Air)</option>
                    <option value="shadowfax">Shadowfax (Economical Surface)</option>
                    <option value="xpressbees">Xpressbees (E-commerce Express)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-800 block mb-1">
                    Auto-Generate AWB on Dispatch
                  </label>
                  <div className="flex items-center gap-2 pt-1.5">
                    <input
                      type="checkbox"
                      id="auto-awb"
                      checked={config.auto_generate_awb}
                      onChange={e => setConfig({ ...config, auto_generate_awb: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="auto-awb" className="text-xs text-gray-700 font-semibold cursor-pointer">
                      Instantly generate barcode label on order dispatch
                    </label>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2.5 pt-3 border-t border-gray-100">
                <button
                  type="submit"
                  disabled={isTesting}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                >
                  {isTesting ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
                  {isTesting ? 'Verifying Shiprocket Token...' : 'Test & Save Shiprocket Connection (कनेक्ट और टेस्ट करें)'}
                </button>
              </div>
            </form>
          </div>

          {/* Guide Card / Info Box */}
          <div className="space-y-4">
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-5 space-y-3">
              <h4 className="text-xs font-black text-emerald-950 uppercase tracking-wide flex items-center gap-1.5">
                <Zap size={15} className="text-emerald-700" />
                How Shiprocket Integration Works:
              </h4>
              <ol className="text-xs text-emerald-900/90 space-y-2 list-decimal pl-4 leading-relaxed">
                <li>
                  <b>API Credentials:</b> Enter your Shiprocket email & token to connect.
                </li>
                <li>
                  <b>Pickup Warehouses:</b> Add all your seller hub locations under the "Pickup Warehouses" tab.
                </li>
                <li>
                  <b>1-Click Dispatch:</b> Go to "Orders" tab, click <b>"Ship with Shiprocket"</b> on any processing order.
                </li>
                <li>
                  <b>Print Label:</b> A thermal barcode shipping label is generated for the courier to scan and pick up.
                </li>
              </ol>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-3xl p-5 space-y-2 text-xs text-blue-900">
              <p className="font-bold flex items-center gap-1.5">
                <HelpCircle size={15} className="text-blue-600" />
                Need Shiprocket API Keys?
              </p>
              <p className="text-[11px] text-blue-800/80 leading-relaxed">
                Log into <b>app.shiprocket.in</b> → Go to <b>Settings</b> → <b>API</b> → <b>Configure</b> → Create API User & copy the email/token here.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. PICKUP WAREHOUSES SUB-TAB */}
      {subTab === 'warehouses' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Pickup Locations & Warehouses (पिकअप वेयरहाउस एड्रेस)</h3>
              <p className="text-xs text-gray-500">
                Couriers will pick customer parcels from these registered addresses.
              </p>
            </div>
            <button
              onClick={() => setShowAddLocModal(true)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Plus size={16} /> Add Pickup Warehouse
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {locations.map(loc => (
              <div
                key={loc.id}
                className={`bg-white rounded-2xl p-4 border-2 transition-all space-y-3 relative ${
                  loc.is_default ? 'border-emerald-500 shadow-sm' : 'border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
                      <MapPin size={15} />
                    </span>
                    <div>
                      <h4 className="text-xs font-extrabold text-gray-900">{loc.name}</h4>
                      <p className="text-[10px] text-gray-500">Hub ID: {loc.id}</p>
                    </div>
                  </div>
                  {loc.is_default && (
                    <span className="bg-emerald-600 text-white font-bold text-[10px] px-2 py-0.5 rounded-md flex items-center gap-1">
                      ★ Primary Hub
                    </span>
                  )}
                </div>

                <div className="text-xs text-gray-700 space-y-1">
                  <p className="font-semibold text-gray-900">{loc.address_line1}</p>
                  <p className="text-gray-600">{loc.city}, {loc.state} - <b className="font-mono text-gray-900">{loc.pincode}</b></p>
                  <p className="text-[11px] text-gray-500 pt-1">
                    Contact: <span className="font-medium text-gray-800">{loc.contact_person}</span> • <span className="font-mono">{loc.phone}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
                  {!loc.is_default ? (
                    <button
                      onClick={() => handleSetDefaultLocation(loc.id)}
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold hover:underline"
                    >
                      Set as Primary Hub
                    </button>
                  ) : (
                    <span className="text-[11px] text-gray-400 font-medium">Default for all dispatches</span>
                  )}

                  <button
                    onClick={() => handleDeleteLocation(loc.id)}
                    className="text-[11px] text-red-600 hover:text-red-700 font-bold flex items-center gap-0.5"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Pickup Modal */}
          {showAddLocModal && (
            <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4 border border-emerald-100 animate-scale-up">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                      <MapPin size={18} />
                    </div>
                    <h3 className="text-sm font-bold text-gray-900">Add New Pickup Warehouse</h3>
                  </div>
                  <button onClick={() => setShowAddLocModal(false)} className="p-1 hover:bg-gray-100 rounded-full text-gray-400">
                    <X size={18} />
                  </button>
                </div>

                <form onSubmit={handleAddLocation} className="space-y-3 text-xs">
                  <div>
                    <label className="font-bold text-gray-800 block mb-1">Warehouse / Hub Name *</label>
                    <input
                      value={locForm.name}
                      onChange={e => setLocForm({ ...locForm, name: e.target.value })}
                      placeholder="e.g. Surat Textile Depot, Delhi Central"
                      required
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600 font-semibold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-gray-800 block mb-1">Contact Person</label>
                      <input
                        value={locForm.contact_person}
                        onChange={e => setLocForm({ ...locForm, contact_person: e.target.value })}
                        placeholder="Warehouse Incharge"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-800 block mb-1">Phone Number</label>
                      <input
                        value={locForm.phone}
                        onChange={e => setLocForm({ ...locForm, phone: e.target.value })}
                        placeholder="+91 9876543210"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-gray-800 block mb-1">Full Street Address *</label>
                    <input
                      value={locForm.address_line1}
                      onChange={e => setLocForm({ ...locForm, address_line1: e.target.value })}
                      placeholder="Plot 45, GIDC Industrial Estate"
                      required
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="font-bold text-gray-800 block mb-1">City</label>
                      <input
                        value={locForm.city}
                        onChange={e => setLocForm({ ...locForm, city: e.target.value })}
                        placeholder="Surat"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-800 block mb-1">State</label>
                      <input
                        value={locForm.state}
                        onChange={e => setLocForm({ ...locForm, state: e.target.value })}
                        placeholder="Gujarat"
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-gray-800 block mb-1">Pincode *</label>
                      <input
                        value={locForm.pincode}
                        onChange={e => setLocForm({ ...locForm, pincode: e.target.value })}
                        placeholder="395002"
                        required
                        className="w-full border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-emerald-600 font-mono font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="checkbox"
                      id="make-default"
                      checked={locForm.is_default}
                      onChange={e => setLocForm({ ...locForm, is_default: e.target.checked })}
                      className="w-4 h-4 rounded text-emerald-600"
                    />
                    <label htmlFor="make-default" className="text-gray-700 font-semibold cursor-pointer">
                      Set as primary default pickup location
                    </label>
                  </div>

                  <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button
                      type="submit"
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 rounded-xl shadow-sm transition-colors"
                    >
                      Save Pickup Address
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddLocModal(false)}
                      className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded-xl"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. RATE CALCULATOR SUB-TAB */}
      {subTab === 'calculator' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-gray-900 flex items-center gap-2">
                <Package size={16} className="text-emerald-600" />
                Live Courier Rate & Serviceability Calculator (रेट कैलकुलेटर)
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Check estimated shipping charges and transit times across India.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-1">Pickup Pincode</label>
                <input
                  value={calcPickupPin}
                  onChange={e => setCalcPickupPin(e.target.value)}
                  placeholder="395002"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono font-bold outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-1">Delivery Pincode</label>
                <input
                  value={calcDestPin}
                  onChange={e => setCalcDestPin(e.target.value)}
                  placeholder="560038"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-mono font-bold outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-1">Weight (KG)</label>
                <input
                  type="number"
                  step="0.1"
                  value={calcWeight}
                  onChange={e => setCalcWeight(parseFloat(e.target.value) || 0.5)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-xs font-bold outline-none focus:border-emerald-600"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleCalculateRates}
                  disabled={isCalculating}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5"
                >
                  {isCalculating ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                  Check Rates
                </button>
              </div>
            </div>

            {/* Rates Result Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {calcCouriers.map(c => (
                <div key={c.id} className="bg-gray-50 rounded-2xl p-3.5 border border-gray-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-gray-900">{c.name}</span>
                    <span className="text-sm font-black text-emerald-800">₹{c.rate}</span>
                  </div>
                  <div className="text-[11px] text-gray-600 space-y-0.5">
                    <p>Transit: <b className="text-gray-900">{c.estimated_delivery_days} Business Days</b></p>
                    <p>Mode: <span className="capitalize">{c.mode}</span> • Rating: ⭐ {c.rating}</p>
                  </div>
                  {c.is_recommended && (
                    <span className="inline-block bg-emerald-600 text-white font-bold text-[9px] px-2 py-0.5 rounded">
                      Recommended
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. DISPATCHED SHIPMENTS LIST SUB-TAB */}
      {subTab === 'shipments' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Shiprocket Dispatched Manifests (AWB सूची)</h3>
              <p className="text-xs text-gray-500">Live tracker for all parcels processed with Shiprocket AWB.</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-gray-50 border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="p-3.5">Order #</th>
                    <th className="p-3.5">Shiprocket AWB</th>
                    <th className="p-3.5">Courier Partner</th>
                    <th className="p-3.5">Pickup Hub</th>
                    <th className="p-3.5">Customer / City</th>
                    <th className="p-3.5">Rate</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {orders
                    .filter(o => o.awbCode || o.trackingId)
                    .map(o => (
                      <tr key={o.id} className="hover:bg-gray-50/70 transition-colors">
                        <td className="p-3.5 font-bold font-mono text-gray-900">{o.orderNumber}</td>
                        <td className="p-3.5">
                          <span className="font-mono font-black text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                            {o.awbCode || o.trackingId}
                          </span>
                        </td>
                        <td className="p-3.5 font-semibold text-gray-800">{o.courierName || 'Delhivery Express'}</td>
                        <td className="p-3.5 text-gray-600">{o.pickupLocation || 'Primary Hub'}</td>
                        <td className="p-3.5">
                          <p className="font-semibold text-gray-900">{o.customerName}</p>
                          <p className="text-[10px] text-gray-500">{o.customerCity}</p>
                        </td>
                        <td className="p-3.5 font-bold text-gray-800">₹42</td>
                        <td className="p-3.5 text-right space-x-1.5">
                          <button
                            onClick={() => setSelectedTrackOrder(o)}
                            className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-lg text-[11px] border border-emerald-200 inline-flex items-center gap-1"
                          >
                            <Navigation size={11} /> Track
                          </button>
                          <button
                            onClick={() => setSelectedLabelOrder(o)}
                            className="px-2.5 py-1 bg-gray-900 hover:bg-black text-white font-bold rounded-lg text-[11px] inline-flex items-center gap-1"
                          >
                            <Printer size={11} /> Label
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {selectedLabelOrder && (
            <ShippingLabelModal order={selectedLabelOrder} onClose={() => setSelectedLabelOrder(null)} />
          )}

          {selectedTrackOrder && (
            <ShipmentTrackingModal order={selectedTrackOrder} onClose={() => setSelectedTrackOrder(null)} />
          )}
        </div>
      )}
    </div>
  );
}

