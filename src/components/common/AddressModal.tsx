import React, { useState } from 'react';
import { useStore } from '../../context/StoreContext';
import { Address } from '../../types';
import {
  MapPin,
  X,
  Plus,
  Navigation,
  Check,
  Home,
  Briefcase,
  MapPinned,
} from 'lucide-react';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    activeCustomer,
    selectedAddress,
    setSelectedAddress,
    addCustomerAddress,
  } = useStore();

  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  // New address form state
  const [label, setLabel] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [area, setArea] = useState('Indiranagar');
  const [city, setCity] = useState('Bengaluru');
  const [pincode, setPincode] = useState('560038');

  if (!isOpen) return null;

  const handleUseCurrentLocation = () => {
    setIsLocating(true);
    setTimeout(() => {
      setIsLocating(false);
      const simulatedGpsAddress: Omit<Address, 'id' | 'userId'> = {
        label: 'Other',
        street: 'Current GPS Location (Simulated)',
        landmark: 'Near 100ft Road',
        area: 'Indiranagar',
        city: 'Bengaluru',
        pincode: '560038',
        latitude: 12.9719,
        longitude: 77.6412,
        isDefault: true,
      };
      addCustomerAddress(simulatedGpsAddress);
      onClose();
    }, 600);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!street.trim()) return;

    // Approximate coords for popular Bangalore areas
    let lat = 12.9716;
    let lng = 77.6413;
    if (area.toLowerCase().includes('koramangala')) {
      lat = 12.9352;
      lng = 77.6245;
    } else if (area.toLowerCase().includes('hsr')) {
      lat = 12.9121;
      lng = 77.6446;
    } else if (area.toLowerCase().includes('malleshwaram')) {
      lat = 13.0031;
      lng = 77.5701;
    }

    addCustomerAddress({
      label,
      street,
      landmark,
      area,
      city,
      pincode,
      latitude: lat,
      longitude: lng,
    });

    setIsAddingNew(false);
    onClose();
  };

  const getLabelIcon = (type: string) => {
    if (type === 'Home') return <Home className="w-4 h-4" />;
    if (type === 'Work') return <Briefcase className="w-4 h-4" />;
    return <MapPinned className="w-4 h-4" />;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">Select Delivery Location</h3>
              <p className="text-xs text-slate-500">
                Choose or add a delivery address for store discovery
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {/* Quick GPS button */}
          <button
            type="button"
            onClick={handleUseCurrentLocation}
            disabled={isLocating}
            className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl border-2 border-emerald-500 text-emerald-700 font-semibold bg-emerald-50/60 hover:bg-emerald-100/60 transition-all cursor-pointer shadow-xs active:scale-98"
          >
            <Navigation className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Detecting Location...' : 'Use Current GPS Location'}</span>
          </button>

          {!isAddingNew ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Saved Addresses
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(true)}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add New Address</span>
                </button>
              </div>

              <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                {activeCustomer.addresses.map((addr) => {
                  const isSelected = selectedAddress.id === addr.id;
                  return (
                    <div
                      key={addr.id}
                      onClick={() => {
                        setSelectedAddress(addr);
                        onClose();
                      }}
                      className={`p-3.5 rounded-xl border-2 transition-all cursor-pointer flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'border-emerald-600 bg-emerald-50/50 shadow-xs'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            isSelected
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {getLabelIcon(addr.label)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-bold text-sm text-slate-900">
                              {addr.label}
                            </span>
                            {addr.landmark && (
                              <span className="text-[11px] text-slate-500">
                                ({addr.landmark})
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-snug">
                            {addr.street}, {addr.area}, {addr.city} - {addr.pincode}
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0 mt-1">
                          <Check className="w-3.5 h-3.5" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveAddress} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">New Address Details</span>
                <button
                  type="button"
                  onClick={() => setIsAddingNew(false)}
                  className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="flex gap-2">
                {(['Home', 'Work', 'Other'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setLabel(t)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                      label === t
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {getLabelIcon(t)}
                    <span>{t}</span>
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  House / Flat / Street Address *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flat 402, Lotus Residency, 12th Main"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Landmark (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Near Metro Station"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Area / Locality *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Indiranagar"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Pincode
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl text-sm transition-all shadow-md cursor-pointer"
              >
                Save & Set Delivery Address
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
