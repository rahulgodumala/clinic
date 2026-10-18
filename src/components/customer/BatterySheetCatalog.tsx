import React, { useState } from 'react';
import {
  Battery,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  Package,
  X,
  Phone,
  User,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { BATTERY_SHEETS } from '../../data/mockClinicData';
import { BatterySheetProduct, ProductOrder } from '../../types/clinic';
import { saveOrders, getOrders, formatINR } from '../../utils/storage';
import confetti from 'canvas-confetti';

interface BatterySheetCatalogProps {
  onOrderSuccess: (order: ProductOrder) => void;
}

export const BatterySheetCatalog: React.FC<BatterySheetCatalogProps> = ({ onOrderSuccess }) => {
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'BAT-10': 1,
    'BAT-312': 2,
    'BAT-13': 2,
    'BAT-675': 1,
  });

  const [activeItem, setActiveItem] = useState<BatterySheetProduct | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [deliveryType, setDeliveryType] = useState<'Clinic Pickup' | 'Home Delivery'>('Clinic Pickup');
  const [address, setAddress] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderComplete, setOrderComplete] = useState<ProductOrder | null>(null);

  const handleQtyChange = (id: string, delta: number) => {
    setQuantities((prev) => {
      const current = prev[id] || 1;
      const next = Math.max(1, Math.min(25, current + delta));
      return { ...prev, [id]: next };
    });
  };

  const handleOpenCheckout = (product: BatterySheetProduct) => {
    setActiveItem(product);
    setOrderComplete(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !customerName.trim() || !phone.trim()) {
      alert('Please fill in your name and phone number.');
      return;
    }

    if (phone.replace(/\D/g, '').length < 10) {
      alert('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    const qty = quantities[activeItem.id] || 1;
    const totalAmount = activeItem.pricePerSheet * qty;
    const orderNum = Math.floor(1000 + Math.random() * 9000);

    const newOrder: ProductOrder = {
      id: `SR-ORD-${orderNum}`,
      type: 'Battery Sheet',
      customerName: customerName.trim(),
      phone: phone.trim(),
      deliveryType,
      address: deliveryType === 'Home Delivery' ? address.trim() : undefined,
      itemId: activeItem.id,
      itemTitle: `Zinc-Air ${activeItem.code} (${qty} sheet[s] = ${qty * activeItem.cellsPerSheet} cells)`,
      unitPrice: activeItem.pricePerSheet,
      quantity: qty,
      totalAmount,
      status: 'Order Placed',
      warrantyDetail: 'Hermetically Sealed Factory Blister Pack',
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
          particleCount: 60,
          spread: 60,
          origin: { y: 0.6 },
        });
      } catch {
        // ignore
      }
    }, 400);
  };

  const handleCloseModal = () => {
    setActiveItem(null);
    setOrderComplete(null);
    setCustomerName('');
    setPhone('');
    setAddress('');
  };

  return (
    <div className="space-y-6">
      {/* Battery Overview Hero */}
      <div className="bg-white p-6 md:p-8 rounded-3xl border border-slate-200/90 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-200 uppercase tracking-wider">
            Original Hearing Aid Power Cells
          </span>
          <h2 className="text-2xl font-black text-slate-900 mt-2">
            Zinc-Air Battery Sheets (6 Cells / Blister Sheet)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed">
            Freshly imported, mercury-free zinc-air cells engineered specifically for digital hearing aids. Activated with oxygen once the color-coded safety tab is peeled.
          </p>
        </div>

        <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-xs text-amber-900 max-w-sm">
          <p className="font-bold flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Clinic Care Tip:
          </p>
          After peeling the colored sticker, wait <strong>60 seconds</strong> before closing the battery door to let oxygen fully activate the voltage!
        </div>
      </div>

      {/* 4 Standard Battery Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {BATTERY_SHEETS.map((bat) => {
          const qty = quantities[bat.id] || 1;
          const lineTotal = bat.pricePerSheet * qty;

          return (
            <div
              key={bat.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-sm hover:shadow-md hover:border-teal-500/50 transition flex flex-col justify-between"
            >
              <div>
                {/* Top Badge & Color Marker */}
                <div className="flex justify-between items-center mb-3">
                  <span
                    className="w-4 h-4 rounded-full shadow-xs"
                    style={{ backgroundColor: bat.colorHex }}
                  />
                  <span className="text-[11px] font-extrabold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-200">
                    {bat.cellsPerSheet} Cells/Sheet
                  </span>
                </div>

                <h3 className="text-lg font-black text-slate-900">{bat.code}</h3>
                <p className="text-xs text-slate-500 mt-1 min-h-[36px]">{bat.suitableFor}</p>

                <div className="mt-3 py-2 px-3 bg-slate-50 rounded-xl text-[11px] text-slate-500 flex justify-between items-center">
                  <span>Shelf Life:</span>
                  <span className="font-semibold text-slate-700">{bat.shelfLife}</span>
                </div>
              </div>

              {/* Price & Quantity Adjuster */}
              <div className="mt-5 pt-4 border-t border-slate-100 space-y-4">
                <div className="flex justify-between items-baseline">
                  <span className="text-xs text-slate-400">Unit Price</span>
                  <span className="text-lg font-black text-slate-900">
                    {formatINR(bat.pricePerSheet)}
                    <span className="text-xs font-normal text-slate-400"> / sheet</span>
                  </span>
                </div>

                <div className="flex items-center justify-between bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                  <span className="text-xs font-semibold text-slate-600 pl-2">Sheets:</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQtyChange(bat.id, -1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 cursor-pointer text-xs"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-extrabold text-sm w-6 text-center text-slate-900">
                      {qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQtyChange(bat.id, 1)}
                      className="w-7 h-7 rounded-lg bg-white border border-slate-200 text-slate-700 flex items-center justify-center hover:bg-slate-100 cursor-pointer text-xs"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Total ({qty * bat.cellsPerSheet} cells):</span>
                  <span className="font-extrabold text-teal-800 text-sm">{formatINR(lineTotal)}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenCheckout(bat)}
                  className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition shadow-xs hover:scale-[1.02] active:scale-[0.98]"
                >
                  <ShoppingBag className="w-4 h-4" /> Order {qty} Sheet{qty > 1 ? 's' : ''}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Modal */}
      {activeItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl relative">
            <button
              onClick={handleCloseModal}
              className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {orderComplete ? (
              <div className="text-center py-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Battery Order Confirmed</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Order ID: <strong>{orderComplete.id}</strong>
                </p>

                <div className="mt-5 p-4 bg-slate-50 rounded-2xl text-left text-xs space-y-2 border border-slate-200">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Item:</span>
                    <span className="font-bold text-slate-800">{orderComplete.itemTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer:</span>
                    <span className="font-semibold text-slate-800">{orderComplete.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Total Payable:</span>
                    <span className="font-extrabold text-teal-800 text-sm">
                      {formatINR(orderComplete.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fulfillment:</span>
                    <span className="font-semibold text-slate-800">{orderComplete.deliveryType}</span>
                  </div>
                </div>

                <button
                  onClick={handleCloseModal}
                  className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
                >
                  Close & Done
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Battery className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      Order {activeItem.code}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {quantities[activeItem.id]} Sheets ({quantities[activeItem.id] * activeItem.cellsPerSheet} Cells) • {formatINR(activeItem.pricePerSheet * quantities[activeItem.id])}
                    </p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Customer Full Name *
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input
                        required
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. Anand Kumar"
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
                      Fulfillment Mode *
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
                        <div>🏥 Clinic Pickup</div>
                        <span className="text-[10px] font-normal opacity-90">Collect at front desk</span>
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
                        <span className="text-[10px] font-normal opacity-90">Speed courier delivery</span>
                      </button>
                    </div>
                  </div>

                  {deliveryType === 'Home Delivery' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Shipping Address *
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                        <textarea
                          required
                          rows={2}
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Delivery address with pincode"
                          className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                        />
                      </div>
                    </div>
                  )}

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-600">Total Payable:</span>
                    <span className="text-lg font-black text-teal-800">
                      {formatINR(activeItem.pricePerSheet * (quantities[activeItem.id] || 1))}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-bold shadow-md shadow-teal-600/20 cursor-pointer transition disabled:opacity-50"
                  >
                    {isSubmitting ? 'Placing Order...' : 'Confirm Battery Order'}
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
