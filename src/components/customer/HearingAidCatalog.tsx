import React, { useState } from 'react';
import {
  Ear,
  Shield,
  Zap,
  Check,
  ShoppingBag,
  SlidersHorizontal,
  X,
  Phone,
  User,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { HEARING_AIDS } from '../../data/mockClinicData';
import { HearingAidProduct, ProductOrder } from '../../types/clinic';
import { saveOrders, getOrders, formatINR } from '../../utils/storage';
import confetti from 'canvas-confetti';

interface HearingAidCatalogProps {
  onOrderSuccess: (order: ProductOrder) => void;
}

export const HearingAidCatalog: React.FC<HearingAidCatalogProps> = ({ onOrderSuccess }) => {
  const [filterStyle, setFilterStyle] = useState<string>('ALL');
  const [selectedProduct, setSelectedProduct] = useState<HearingAidProduct | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryType, setDeliveryType] = useState<'Clinic Pickup' | 'Home Delivery'>('Clinic Pickup');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState<ProductOrder | null>(null);

  const filteredAids = HEARING_AIDS.filter((item) => {
    if (filterStyle === 'ALL') return true;
    if (filterStyle === 'RECHARGEABLE') return item.batteryType === 'Rechargeable';
    return item.style === filterStyle;
  });

  const handleOpenOrder = (product: HearingAidProduct) => {
    setSelectedProduct(product);
    setOrderComplete(null);
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !customerName.trim() || !phone.trim()) {
      alert('Please fill in your name and contact phone number.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    const orderNum = Math.floor(1000 + Math.random() * 9000);
    const newOrder: ProductOrder = {
      id: `SR-ORD-${orderNum}`,
      type: 'Hearing Aid',
      customerName: customerName.trim(),
      phone: phone.trim(),
      deliveryType,
      address: deliveryType === 'Home Delivery' ? address.trim() : undefined,
      itemId: selectedProduct.id,
      itemTitle: `${selectedProduct.brand} ${selectedProduct.name} (${selectedProduct.style})`,
      unitPrice: selectedProduct.price,
      quantity: 1,
      totalAmount: selectedProduct.price,
      status: 'Order Placed',
      warrantyDetail: `${selectedProduct.warrantyYears} Years Comprehensive Warranty Included`,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    setTimeout(() => {
      const existing = getOrders();
      saveOrders([newOrder, ...existing]);
      setIsSubmitting(false);
      setOrderComplete(newOrder);
      onOrderSuccess(newOrder);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }, 450);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
    setOrderComplete(null);
    setCustomerName('');
    setPhone('');
    setAddress('');
  };

  return (
    <div className="space-y-6">
      {/* Intro Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-sm">
        <div>
          <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 uppercase tracking-wider">
            Dispensing & Fitting Division
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-2">
            Digital Programmable Hearing Aids
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
            World-class audiological hearing aids from Signia, Phonak, Oticon, Widex, and ReSound. Each instrument includes computerized audiogram programming, complimentary trial, and full manufacturer warranty.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 self-start md:self-auto">
          <span className="text-[11px] font-bold text-slate-400 px-2 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3" /> Filter:
          </span>
          {[
            { id: 'ALL', label: 'All Models' },
            { id: 'BTE', label: 'BTE (Behind-the-Ear)' },
            { id: 'RIC', label: 'RIC (Receiver-in-Canal)' },
            { id: 'CIC', label: 'CIC (Invisible Nano)' },
            { id: 'RECHARGEABLE', label: '⚡ Rechargeable' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterStyle(f.id)}
              className={`px-3 py-1.5 text-xs font-bold rounded-xl transition cursor-pointer ${
                filterStyle === f.id
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAids.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-teal-500/50 transition flex flex-col justify-between group"
          >
            <div>
              {/* Card Header */}
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200/60">
                  {item.brand}
                </span>
                <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {item.style} Style
                </span>
              </div>

              {/* Title & Specs */}
              <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-800 transition-colors">
                {item.name}
              </h3>
              <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                {item.description}
              </p>

              {/* Badges / Key Specs */}
              <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 block font-medium">Sound Channels</span>
                  <span className="font-bold text-slate-800">{item.channels} Channels</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 block font-medium">Power Source</span>
                  <span className="font-bold text-slate-800">{item.batteryType}</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 block font-medium">Warranty</span>
                  <span className="font-bold text-slate-800">{item.warrantyYears} Years</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-50">
                  <span className="text-[10px] text-slate-400 block font-medium">Suitable Loss</span>
                  <span className="font-bold text-slate-800">{item.suitableLoss}</span>
                </div>
              </div>

              {/* Feature Bullets */}
              <div className="mt-4 space-y-1.5">
                {item.features.map((feat, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-slate-600">
                    <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Price & Action */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 block font-medium">Clinic Price</span>
                <span className="text-xl font-black text-slate-900">
                  {formatINR(item.price)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleOpenOrder(item)}
                className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition shadow-xs hover:scale-105 active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" /> Order Device
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Order Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={handleCloseModal}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {orderComplete ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Order Successfully Registered
                </span>
                <h3 className="text-2xl font-black text-slate-900 mt-1">
                  Order ID: {orderComplete.id}
                </h3>
                <p className="text-xs text-slate-500 mt-2 max-w-sm mx-auto leading-relaxed">
                  Thank you, <strong>{orderComplete.customerName}</strong>! Our clinical audiologist will contact you at <strong>{orderComplete.phone}</strong> for fitting schedule and ear impression verification.
                </p>

                <div className="mt-6 p-4 bg-slate-50 rounded-2xl text-left text-xs space-y-2 border border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Device:</span>
                    <span className="font-bold text-slate-800">{orderComplete.itemTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Payable:</span>
                    <span className="font-extrabold text-teal-800 text-sm">{formatINR(orderComplete.totalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fulfillment:</span>
                    <span className="font-semibold text-slate-800">{orderComplete.deliveryType}</span>
                  </div>
                </div>

                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={handleCloseModal}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                  >
                    Done & Close
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center">
                    <Ear className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Order Hearing Aid: {selectedProduct.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {selectedProduct.brand} • {selectedProduct.style} • {formatINR(selectedProduct.price)}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-teal-50/70 border border-teal-200 rounded-xl mb-5 text-xs text-teal-800 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-teal-600 shrink-0" />
                  <span>
                    Includes complimentary clinical hearing threshold audiogram check & personalized fitting by senior audiologist!
                  </span>
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Customer / Patient Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Anand Murthy"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Contact Mobile Number *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="tel"
                        maxLength={10}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                        placeholder="10-digit number"
                        className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Delivery / Collection Preference *
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setDeliveryType('Clinic Pickup')}
                        className={`py-2 px-3 text-xs font-bold rounded-xl border text-left cursor-pointer transition ${
                          deliveryType === 'Clinic Pickup'
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div>🏥 Clinic Pickup & Trial</div>
                        <span className="text-[10px] font-normal opacity-90">Recommended for live ear fitting</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeliveryType('Home Delivery')}
                        className={`py-2 px-3 text-xs font-bold rounded-xl border text-left cursor-pointer transition ${
                          deliveryType === 'Home Delivery'
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        <div>📦 Home Delivery</div>
                        <span className="text-[10px] font-normal opacity-90">Insured express courier</span>
                      </button>
                    </div>
                  </div>

                  {deliveryType === 'Home Delivery' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Shipping Delivery Address *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <textarea
                          required
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="House No., Street, Landmark, City & Pincode"
                          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600">Total Device Price:</span>
                    <span className="text-base font-black text-slate-900">
                      {formatINR(selectedProduct.price)}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-teal-600/20 cursor-pointer transition disabled:opacity-50"
                  >
                    {isSubmitting ? 'Confirming Order...' : 'Confirm Order & Request Fitting Session'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
