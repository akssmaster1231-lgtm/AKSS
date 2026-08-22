import { useState, useEffect } from 'react';
import { ChevronLeft, Plus, Trash2, Loader2, Image as ImageIcon, Check } from 'lucide-react';
import { fetchAllBanners, addBanner, deleteBanner, updateBanner } from '@/banner-api';
import { useI18n } from '@/i18n';

interface AdminPanelProps {
  onBack: () => void;
}

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const { t } = useI18n();
  const [banners, setBanners] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    cta: 'Shop Now',
    image: '',
    gradient: 'from-flipkart-600 to-flipkart-800',
    display_order: 0,
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const loadBanners = async () => {
    setLoading(true);
    const data = await fetchAllBanners();
    setBanners(data);
    setLoading(false);
  };

  useEffect(() => {
    loadBanners();
  }, []);

  const handleAdd = async () => {
    if (!form.title.trim() || !form.image.trim()) return;
    setSaving(true);
    await addBanner(form);
    setSaving(false);
    setShowAdd(false);
    setForm({ title: '', subtitle: '', cta: 'Shop Now', image: '', gradient: 'from-flipkart-600 to-flipkart-800', display_order: banners.length });
    await loadBanners();
  };

  const handleDelete = async (id: string) => {
    await deleteBanner(id);
    await loadBanners();
  };

  const handleToggleActive = async (id: string, current: boolean) => {
    await updateBanner(id, { active: !current });
    await loadBanners();
    setSavedMsg('Banner updated!');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const gradients = [
    'from-flipkart-600 to-flipkart-800',
    'from-pink-600 to-rose-700',
    'from-blue-600 to-indigo-700',
    'from-purple-600 to-fuchsia-700',
    'from-accent-400 to-accent-600',
    'from-success-500 to-success-600',
  ];

  return (
    <div className="fixed inset-0 z-[70] bg-gray-50 overflow-y-auto">
      <div className="sticky top-0 bg-white shadow-sm px-3 py-2.5 flex items-center gap-3 z-10">
        <button onClick={onBack} className="p-1 text-gray-700">
          <ChevronLeft size={24} />
        </button>
        <h1 className="text-base font-bold text-gray-800">{t('adminPanel')} - {t('manageBanners')}</h1>
      </div>

      {savedMsg && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 bg-success-500 text-white text-sm font-medium px-4 py-2 rounded-full z-[80] flex items-center gap-2">
          <Check size={16} /> {savedMsg}
        </div>
      )}

      <div className="px-3 py-4 pb-12">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 size={28} className="animate-spin text-flipkart-500" />
          </div>
        ) : (
          <>
            {/* Add Banner Button */}
            {!showAdd && (
              <button
                onClick={() => setShowAdd(true)}
                className="w-full bg-flipkart-500 text-white font-bold text-sm py-3 rounded-xl flex items-center justify-center gap-2 mb-4 hover:bg-flipkart-600 transition-colors"
              >
                <Plus size={18} /> Add New Banner
              </button>
            )}

            {/* Add Banner Form */}
            {showAdd && (
              <div className="bg-white rounded-xl shadow-card p-4 mb-4 space-y-3">
                <h3 className="text-sm font-bold text-gray-800">New Banner</h3>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Banner Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. Big Billion Days"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-flipkart-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Subtitle</label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={e => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g. Up to 80% off"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-flipkart-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">CTA Button Text</label>
                  <input
                    type="text"
                    value={form.cta}
                    onChange={e => setForm({ ...form, cta: e.target.value })}
                    placeholder="Shop Now"
                    className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-flipkart-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Image URL *</label>
                  <div className="flex items-center gap-2">
                    <ImageIcon size={18} className="text-gray-400" />
                    <input
                      type="text"
                      value={form.image}
                      onChange={e => setForm({ ...form, image: e.target.value })}
                      placeholder="https://..."
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-flipkart-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Gradient Theme</label>
                  <div className="flex gap-2 flex-wrap">
                    {gradients.map(g => (
                      <button
                        key={g}
                        onClick={() => setForm({ ...form, gradient: g })}
                        className={`w-12 h-12 rounded-lg bg-gradient-to-br ${g} ${form.gradient === g ? 'ring-2 ring-flipkart-500 ring-offset-2' : ''}`}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-gray-500 mb-1.5 block">Display Order</label>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={e => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })}
                    className="w-24 border border-gray-200 rounded-lg px-3 py-2.5 text-sm outline-none focus:border-flipkart-500"
                  />
                </div>
                {form.image && (
                  <div className="rounded-lg overflow-hidden h-32 relative">
                    <img src={form.image} alt="Preview" className="w-full h-full object-cover" />
                    <div className={`absolute inset-0 bg-gradient-to-br ${form.gradient} opacity-60`} />
                    <div className="absolute bottom-2 left-3">
                      <p className="text-white font-bold text-sm">{form.title || 'Preview'}</p>
                      <p className="text-white/80 text-xs">{form.subtitle}</p>
                    </div>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={handleAdd}
                    disabled={saving}
                    className="flex-1 bg-flipkart-500 text-white font-bold text-sm py-2.5 rounded-lg hover:bg-flipkart-600 transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Banner'}
                  </button>
                  <button
                    onClick={() => setShowAdd(false)}
                    className="px-4 text-sm text-gray-500 font-medium rounded-lg hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Banner List */}
            <div className="space-y-3">
              {banners.length === 0 && !showAdd && (
                <div className="text-center py-12 text-gray-400 text-sm">No banners yet. Add one to get started.</div>
              )}
              {banners.map(banner => (
                <div key={banner.id as string} className="bg-white rounded-xl shadow-card overflow-hidden">
                  <div className="relative h-28">
                    <img src={banner.image as string} alt="" className="w-full h-full object-cover" />
                    <div className={`absolute inset-0 bg-gradient-to-br ${banner.gradient as string} opacity-50`} />
                    <div className="absolute bottom-2 left-3">
                      <p className="text-white font-bold text-sm">{banner.title as string}</p>
                      <p className="text-white/80 text-xs">{banner.subtitle as string}</p>
                    </div>
                    <span className={`absolute top-2 right-2 text-xs font-bold px-2 py-0.5 rounded ${banner.active ? 'bg-success-500 text-white' : 'bg-gray-500 text-white'}`}>
                      {banner.active ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <div className="p-3 flex items-center gap-2">
                    <span className="text-xs text-gray-400">Order: {banner.display_order as number}</span>
                    <button
                      onClick={() => handleToggleActive(banner.id as string, banner.active as boolean)}
                      className="text-xs font-bold text-flipkart-500 px-3 py-1.5 rounded-lg hover:bg-flipkart-50 ml-auto"
                    >
                      {banner.active ? 'Hide' : 'Show'}
                    </button>
                    <button
                      onClick={() => handleDelete(banner.id as string)}
                      className="text-xs font-bold text-error-500 px-3 py-1.5 rounded-lg hover:bg-error-50"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
