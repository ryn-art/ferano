import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MapPin } from 'lucide-react';

interface LocationInputProps {
  onAddressChange: (address: string) => void;
  onCityChange: (city: string) => void;
  onProvinceChange: (province: string) => void;
  onPostalCodeChange: (postalCode: string) => void;
  onValidationChange?: (isValid: boolean, reason?: string) => void;
  currentAddress?: string;
  currentCity?: string;
  currentProvince?: string;
  currentPostalCode?: string;
}

export default function LocationInput({
  onAddressChange,
  onCityChange,
  onProvinceChange,
  onPostalCodeChange,
  onValidationChange,
  currentAddress = '',
  currentCity = '',
  currentProvince = '',
  currentPostalCode = ''
}: LocationInputProps) {

  // South African provinces
  const provinces = [
    'Eastern Cape',
    'Free State', 
    'Gauteng',
    'KwaZulu-Natal',
    'Limpopo',
    'Mpumalanga',
    'Northern Cape',
    'North West',
    'Western Cape'
  ];

  const validateAddress = () => {
    if (currentAddress && currentCity && currentProvince && currentPostalCode) {
      onValidationChange?.(true);
    } else {
      onValidationChange?.(false, 'Please fill in all address fields');
    }
  };

  const handleAddressChange = (value: string) => {
    onAddressChange(value);
    setTimeout(validateAddress, 100);
  };

  const handleCityChange = (value: string) => {
    onCityChange(value);
    setTimeout(validateAddress, 100);
  };

  const handleProvinceChange = (value: string) => {
    onProvinceChange(value);
    setTimeout(validateAddress, 100);
  };

  const handlePostalCodeChange = (value: string) => {
    onPostalCodeChange(value);
    setTimeout(validateAddress, 100);
  };

  return (
    <div className="space-y-4">
      {/* Street Address */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="address" className="text-sm font-medium text-foreground">
            Delivery Address *
          </Label>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            South Africa Only
          </div>
        </div>
        <Input
          id="address"
          value={currentAddress}
          onChange={(e) => handleAddressChange(e.target.value)}
          placeholder="Street address (e.g., 123 Main Street, Suburb)"
          data-testid="input-address"
          className="bg-white"
        />
      </div>

      {/* City, Province, Postal Code Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* City */}
        <div>
          <Label htmlFor="city" className="text-sm font-medium text-foreground">
            City *
          </Label>
          <Input
            id="city"
            value={currentCity}
            onChange={(e) => handleCityChange(e.target.value)}
            placeholder="City"
            data-testid="input-city"
            className="bg-white mt-1"
          />
        </div>

        {/* Province */}
        <div>
          <Label htmlFor="province" className="text-sm font-medium text-foreground">
            Province *
          </Label>
          <select
            id="province"
            value={currentProvince}
            onChange={(e) => handleProvinceChange(e.target.value)}
            className="mt-1 flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            data-testid="select-province"
          >
            <option value="">Select Province</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </div>

        {/* Postal Code */}
        <div>
          <Label htmlFor="postalCode" className="text-sm font-medium text-foreground">
            Postal Code *
          </Label>
          <Input
            id="postalCode"
            value={currentPostalCode}
            onChange={(e) => handlePostalCodeChange(e.target.value)}
            placeholder="0000"
            maxLength={4}
            data-testid="input-postal-code"
            className="bg-white mt-1"
          />
        </div>
      </div>

      {/* Delivery Info */}
      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
        <p className="text-sm text-blue-800">
          <strong>Delivery Information:</strong> We deliver throughout South Africa. Delivery times may vary by location. Special delivery arrangements can be made for remote areas.
        </p>
      </div>
    </div>
  );
}