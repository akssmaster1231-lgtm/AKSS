import { useState, type FormEvent } from 'react';
import { ChevronLeft, Store, FileText, Loader2, CheckCircle2, Building2, CreditCard, Phone, Mail, MapPin } from 'lucide-react';
import { supabase } from '@/supabase-client';

interface SellerRegistrationProps {
  onBack: () => void;
  onOpenDashboard?: () => void;
}

type RegType = 'gst' | 'pan';
type FormState = 'form' | 'submitting' | 'success';

export default function SellerRegistration({ onBack, onOpenDashboard }: SellerRegistrationProps) {
  const [regType, setRegType] = useState<RegType | null>(null);
  const [formState, setFormState] = useState<FormState>('form');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    businessName: '',
    gstNumber: '',
    panNumber: '',
    aadharNumber: '',
    mobileNumber: '',
    email: '',
    address: '',
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regType || !formData.businessName.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    if (regType === 'gst' && !formData.gstNumber.trim()) {
      setError('Please enter your GST number.');
      return;
    }

    if (regType === 'pan') {
      if (!formData.panNumber.trim() || !formData.aadharNumber.trim() || !formData.mobileNumber.trim()) {
        setError('Please fill in PAN, Aadhar, and Mobile number.');
        return;
      }
    }

    setFormState('submitting');

    try {
      const regRecord = {
        id: 'reg_' + Date.now(),
        business_name: formData.businessName,
        registration_type: regType,
        gst_number: regType === 'gst' ? formData.gstNumber : null,
        pan_number: regType === 'pan' ? formData.panNumber : null,
        aadhar_number: regType === 'pan' ? formData.aadharNumber : null,
        mobile_number: regType === 'pan' ? formData.mobileNumber : formData.mobileNumber || null,
        email: formData.email || null,
        address: formData.address || null,
        status: 'approved',
        created_at: new Date().toISOString(),
      };

      try {
        localStorage.setItem('akselling_is_seller', 'true');
        localStorage.setItem('akselling_active_seller', JSON.stringify(regRecord));
        const stored = JSON.parse(localStorage.getItem('akselling_seller_regs') || '[]');
        localStorage.setItem('akselling_seller_regs', JSON.stringify([regRecord, ...stored]));
      } catch {
        // ignore
      }

      try {
        await supabase.from('seller_registrations').insert({
          business_name: formData.businessName,
          registration_type: regType,
          gst_number: regType === 'gst' ? formData.gstNumber : null,
          pan_number: regType === 'pan' ? formData.panNumber : null,
          aadhar_number: regType === 'pan' ? formData.aadharNumber : null,
          mobile_number: regType === 'pan' ? formData.mobileNumber : formData.mobileNumber || null,
          email: formData.email || null,
          address: formData.address || null,
          status: 'approved',
        });
      } catch {
        // ignore
      }

      setFormState('success');
    } catch {
      setError('Failed to submit registration. Please try again.');
      setFormState('form');
    }
  };

  if (formState === 'success') {
    return (
      <div className="fixed inset-0 z-[70] bg-white flex flex-col items-center justify-center animate-fade-in px-4">
        <div className="w-20 h-20 rounded-full bg-emerald-500 flex items-center justify-center mb-4 animate-scale-in shadow-lg shadow-emerald-200">
          <CheckCircle2 size={48} className="text-white" />
        </div>
        <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full mb-2 border border-emerald-200">
          SELLER ACCOUNT ACTIVATED
        </span>
        <h2 className="text-xl font-bold text-gray-900 text-center">Welcome to AKSelling Seller Hub!</h2>
        <p className="text-xs text-gray-500 mt-2 text-center max-w-xs leading-relaxed">
          Your business <b>{formData.businessName}</b> is now registered. You can now manage products, orders, stock inventory and payouts!
        </p>

        <div className="mt-6 flex flex-col gap-2.5 w-full max-w-xs">
          <button
            onClick={() => {
              if (onOpenDashboard) {
                onOpenDashboard();
              } else {
                onBack();
              }
            }}
            className="w-full bg-flipkart-600 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-flipkart-700 transition-all shadow-md flex items-center justify-center gap-2"
          >
            <Store size={18} />
            Open Seller Dashboard
          </button>
          <button
            onClick={onBack}
            className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs py-3 rounded-xl transition-colors text-center"
          >
            Back to Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] bg-gray-50 overflow-y-auto">
      <div className="sticky top-0 bg-white shadow-sm px-3.5 py-2.5 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1 text-gray-700 hover:bg-gray-100 rounded-full">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-base font-bold text-gray-800">Sell on AKSelling</h1>
        </div>
        {onOpenDashboard && (
          <button
            onClick={onOpenDashboard}
            className="text-xs font-bold text-flipkart-600 hover:text-flipkart-700 bg-flipkart-50 px-2.5 py-1 rounded-lg border border-flipkart-200 flex items-center gap-1"
          >
            <Store size={14} /> Open Dashboard
          </button>
        )}
      </div>

      {formState === 'submitting' ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 size={36} className="animate-spin text-flipkart-500 mb-4" />
          <p className="text-sm text-gray-500">Submitting your registration...</p>
        </div>
      ) : (
        <div className="px-4 py-4 pb-12">
          {/* Hero */}
          <div className="bg-gradient-to-br from-flipkart-500 to-flipkart-700 rounded-2xl p-5 mb-5 text-center">
            <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto mb-3">
              <Store size={28} className="text-white" />
            </div>
            <h2 className="text-lg font-bold text-white">Become a Seller</h2>
            <p className="text-white/80 text-xs mt-1">
              Reach millions of customers across India. Start selling in minutes.
            </p>
          </div>

          {/* Choose Registration Type */}
          {!regType && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-gray-700 mb-2">Choose Registration Method</h3>
              <button
                onClick={() => setRegType('gst')}
                className="w-full bg-white rounded-xl shadow-card p-4 flex items-center gap-3 text-left hover:shadow-card-hover transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-flipkart-50 flex items-center justify-center">
                  <FileText size={24} className="text-flipkart-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">Register with GST</p>
                  <p className="text-xs text-gray-500">For businesses with a valid GST number</p>
                </div>
              </button>

              <button
                onClick={() => setRegType('pan')}
                className="w-full bg-white rounded-xl shadow-card p-4 flex items-center gap-3 text-left hover:shadow-card-hover transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-accent-400/10 flex items-center justify-center">
                  <CreditCard size={24} className="text-accent-500" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-bold text-gray-800">Register with PAN & Aadhar</p>
                  <p className="text-xs text-gray-500">For individuals without GST - use PAN, Aadhar & Mobile</p>
                </div>
              </button>
            </div>
          )}

          {/* GST Registration Form */}
          {regType === 'gst' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-flipkart-50 rounded-xl p-3 flex items-center gap-2 mb-2">
                <FileText size={18} className="text-flipkart-500" />
                <p className="text-sm text-flipkart-700 font-medium">GST Registration</p>
              </div>
              <FormField
                icon={<Building2 size={16} />}
                label="Business Name *"
                value={formData.businessName}
                onChange={v => setFormData({ ...formData, businessName: v })}
                placeholder="Enter your business name"
              />
              <FormField
                icon={<FileText size={16} />}
                label="GST Number *"
                value={formData.gstNumber}
                onChange={v => setFormData({ ...formData, gstNumber: v.toUpperCase() })}
                placeholder="15-digit GST number"
                maxLength={15}
              />
              <FormField
                icon={<Phone size={16} />}
                label="Mobile Number"
                value={formData.mobileNumber}
                onChange={v => setFormData({ ...formData, mobileNumber: v.replace(/\D/g, '').slice(0, 10) })}
                placeholder="10-digit mobile number"
              />
              <FormField
                icon={<Mail size={16} />}
                label="Email"
                value={formData.email}
                onChange={v => setFormData({ ...formData, email: v })}
                placeholder="Business email"
              />
              <FormField
                icon={<MapPin size={16} />}
                label="Business Address"
                value={formData.address}
                onChange={v => setFormData({ ...formData, address: v })}
                placeholder="Enter business address"
                textarea
              />
              {error && <p className="text-sm text-error-500 bg-error-50 rounded-lg px-3 py-2">{error}</p>}
              <button type="submit" className="w-full bg-flipkart-500 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-flipkart-600 transition-colors">
                Submit Registration
              </button>
              <button type="button" onClick={() => setRegType(null)} className="w-full text-sm text-gray-500 font-medium py-2">
                Choose different method
              </button>
            </form>
          )}

          {/* PAN/Aadhar Registration Form */}
          {regType === 'pan' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="bg-accent-400/10 rounded-xl p-3 flex items-center gap-2 mb-2">
                <CreditCard size={18} className="text-accent-500" />
                <p className="text-sm text-accent-600 font-medium">PAN & Aadhar Registration</p>
              </div>
              <FormField
                icon={<Building2 size={16} />}
                label="Business / Seller Name *"
                value={formData.businessName}
                onChange={v => setFormData({ ...formData, businessName: v })}
                placeholder="Enter your name or business name"
              />
              <FormField
                icon={<CreditCard size={16} />}
                label="PAN Card Number *"
                value={formData.panNumber}
                onChange={v => setFormData({ ...formData, panNumber: v.toUpperCase() })}
                placeholder="10-digit PAN number"
                maxLength={10}
              />
              <FormField
                icon={<CreditCard size={16} />}
                label="Aadhar Card Number *"
                value={formData.aadharNumber}
                onChange={v => setFormData({ ...formData, aadharNumber: v.replace(/\D/g, '').slice(0, 12) })}
                placeholder="12-digit Aadhar number"
                maxLength={12}
              />
              <FormField
                icon={<Phone size={16} />}
                label="Mobile Number *"
                value={formData.mobileNumber}
                onChange={v => setFormData({ ...formData, mobileNumber: v.replace(/\D/g, '').slice(0, 10) })}
                placeholder="10-digit mobile number"
              />
              <FormField
                icon={<Mail size={16} />}
                label="Email"
                value={formData.email}
                onChange={v => setFormData({ ...formData, email: v })}
                placeholder="Your email"
              />
              <FormField
                icon={<MapPin size={16} />}
                label="Address"
                value={formData.address}
                onChange={v => setFormData({ ...formData, address: v })}
                placeholder="Enter your address"
                textarea
              />
              {error && <p className="text-sm text-error-500 bg-error-50 rounded-lg px-3 py-2">{error}</p>}
              <button type="submit" className="w-full bg-flipkart-500 text-white font-bold text-sm py-3.5 rounded-xl hover:bg-flipkart-600 transition-colors">
                Submit Registration
              </button>
              <button type="button" onClick={() => setRegType(null)} className="w-full text-sm text-gray-500 font-medium py-2">
                Choose different method
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

function FormField({
  icon,
  label,
  value,
  onChange,
  placeholder,
  maxLength,
  textarea,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  maxLength?: number;
  textarea?: boolean;
}) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-500 mb-1.5 block">{label}</label>
      <div className="flex items-start gap-2 border border-gray-200 rounded-lg overflow-hidden focus-within:border-flipkart-500">
        <div className="pl-3 pt-3 text-gray-400 shrink-0">{icon}</div>
        {textarea ? (
          <textarea
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            rows={2}
            className="flex-1 px-2 py-3 text-sm outline-none resize-none"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={e => onChange(e.target.value)}
            placeholder={placeholder}
            maxLength={maxLength}
            className="flex-1 px-2 py-3 text-sm outline-none"
          />
        )}
      </div>
    </div>
  );
}
