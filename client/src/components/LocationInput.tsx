import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MapPin, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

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
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [autocomplete, setAutocomplete] = useState<any>(null);
  const [map, setMap] = useState<any>(null);
  const [marker, setMarker] = useState<any>(null);
  const [validationMessage, setValidationMessage] = useState<string>('');
  const [loadingError, setLoadingError] = useState<string>('');
  const addressInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  // Delivery areas covered (major cities/regions in South Africa)
  const deliveryAreas = [
    'gauteng', 'johannesburg', 'pretoria', 'cape town', 'western cape',
    'durban', 'kwazulu-natal', 'port elizabeth', 'eastern cape',
    'bloemfontein', 'free state', 'polokwane', 'limpopo',
    'nelspruit', 'mpumalanga', 'mafikeng', 'north west',
    'kimberley', 'northern cape'
  ];

  const validateDeliveryArea = (city: string, province: string, address: string) => {
    const searchText = `${city} ${province} ${address}`.toLowerCase();
    const isValid = deliveryAreas.some(area => 
      searchText.includes(area) || area.includes(city.toLowerCase())
    );
    
    if (!isValid && city && province) {
      const message = `Unfortunately, we don't currently deliver to ${city}, ${province}. Please contact us for special delivery arrangements.`;
      setValidationMessage(message);
      onValidationChange?.(false, message);
    } else if (isValid) {
      setValidationMessage('');
      onValidationChange?.(true);
    }
    
    return isValid;
  };

  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
        if (!apiKey) {
          setLoadingError('Google Maps API key not found');
          return;
        }

        const loader = new Loader({
          apiKey: apiKey,
          version: 'weekly',
          libraries: ['places'],
          region: 'ZA',
          language: 'en'
        });

        const google = await loader.load();
        setMapLoaded(true);
        setLoadingError('');
        
        // Initialize map
        if (mapRef.current) {
          const mapInstance = new google.maps.Map(mapRef.current, {
            center: { lat: -25.7479, lng: 28.2293 }, // Pretoria, South Africa
            zoom: 10,
            styles: [
              {
                featureType: 'all',
                elementType: 'geometry.fill',
                stylers: [{ color: '#f5f5f5' }]
              },
              {
                featureType: 'road',
                elementType: 'geometry',
                stylers: [{ color: '#ffffff' }]
              }
            ]
          });
          setMap(mapInstance);
        }
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        setLoadingError('Failed to load Google Maps. Please refresh the page.');
      }
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (mapLoaded && addressInputRef.current && !autocomplete && window.google) {
      try {
        const autocompleteInstance = new window.google.maps.places.Autocomplete(
          addressInputRef.current,
          {
            componentRestrictions: { country: 'za' }, // Restrict to South Africa
            types: ['address'],
            fields: ['formatted_address', 'geometry', 'address_components']
          }
        );

        autocompleteInstance.addListener('place_changed', () => {
          const place = autocompleteInstance.getPlace();
          if (place.formatted_address) {
            onAddressChange(place.formatted_address);
            
            // Update map view
            if (map && place.geometry?.location) {
              map.setCenter(place.geometry.location);
              map.setZoom(15);
              
              // Add or update marker
              if (marker) {
                marker.setMap(null);
              }
              
              const newMarker = new window.google.maps.Marker({
                position: place.geometry.location,
                map: map,
                title: place.formatted_address
              });
              setMarker(newMarker);
            }
            
            // Extract components
            place.address_components?.forEach((component: any) => {
              const types = component.types;
              
              if (types.includes('locality') || types.includes('administrative_area_level_2')) {
                onCityChange(component.long_name);
              }
              
              if (types.includes('administrative_area_level_1')) {
                onProvinceChange(component.long_name);
              }
              
              if (types.includes('postal_code')) {
                onPostalCodeChange(component.long_name);
              }
            });
            
            // Validate delivery area
            setTimeout(() => {
              validateDeliveryArea(
                place.address_components?.find((c: any) => 
                  c.types.includes('locality') || c.types.includes('administrative_area_level_2')
                )?.long_name || '',
                place.address_components?.find((c: any) => 
                  c.types.includes('administrative_area_level_1')
                )?.long_name || '',
                place.formatted_address
              );
            }, 100);
          }
        });

        setAutocomplete(autocompleteInstance);
      } catch (error) {
        console.error('Error setting up autocomplete:', error);
        setLoadingError('Failed to set up address autocomplete');
      }
    }
  }, [mapLoaded, onAddressChange, onCityChange, onProvinceChange, onPostalCodeChange, autocomplete]);

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Use Google Geocoding to get address from coordinates
        if (window.google?.maps) {
          const geocoder = new window.google.maps.Geocoder();
          
          geocoder.geocode(
            { location: { lat: latitude, lng: longitude } },
            (results: any, status: any) => {
              setIsDetectingLocation(false);
              
              if (status === 'OK' && results && results[0]) {
                const result = results[0];
                onAddressChange(result.formatted_address || '');
                
                // Update map view
                if (map) {
                  const location = { lat: latitude, lng: longitude };
                  map.setCenter(location);
                  map.setZoom(15);
                  
                  // Add or update marker
                  if (marker) {
                    marker.setMap(null);
                  }
                  
                  const newMarker = new window.google.maps.Marker({
                    position: location,
                    map: map,
                    title: result.formatted_address || 'Current Location'
                  });
                  setMarker(newMarker);
                }
                
                // Extract components
                result.address_components?.forEach((component: any) => {
                  const types = component.types;
                  
                  if (types.includes('locality') || types.includes('administrative_area_level_2')) {
                    onCityChange(component.long_name);
                  }
                  
                  if (types.includes('administrative_area_level_1')) {
                    onProvinceChange(component.long_name);
                  }
                  
                  if (types.includes('postal_code')) {
                    onPostalCodeChange(component.long_name);
                  }
                });
                
                // Validate delivery area
                setTimeout(() => {
                  validateDeliveryArea(
                    result.address_components?.find((c: any) => 
                      c.types.includes('locality') || c.types.includes('administrative_area_level_2')
                    )?.long_name || '',
                    result.address_components?.find((c: any) => 
                      c.types.includes('administrative_area_level_1')
                    )?.long_name || '',
                    result.formatted_address || ''
                  );
                }, 100);
              } else {
                alert('Could not get address from your location');
              }
            }
          );
        }
      },
      (error) => {
        setIsDetectingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            alert('Location access denied. Please enable location permissions.');
            break;
          case error.POSITION_UNAVAILABLE:
            alert('Location information is unavailable.');
            break;
          case error.TIMEOUT:
            alert('Location request timed out.');
            break;
          default:
            alert('An unknown error occurred while getting location.');
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000 // 5 minutes
      }
    );
  };

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between mb-2">
          <Label htmlFor="address" className="text-sm font-medium text-foreground">
            Delivery Address *
          </Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={detectCurrentLocation}
            disabled={isDetectingLocation || !mapLoaded}
            className="flex items-center gap-2"
            data-testid="button-detect-location"
          >
            {isDetectingLocation ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <MapPin className="w-4 h-4" />
            )}
            {isDetectingLocation ? 'Detecting...' : 'Use Current Location'}
          </Button>
        </div>
        <Input
          id="address"
          ref={addressInputRef}
          value={currentAddress}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="Start typing your address or click 'Use Current Location'"
          data-testid="input-address"
          className="min-h-[2.5rem] bg-white"
        />
        {loadingError ? (
          <p className="text-sm text-red-600 mt-1">
            {loadingError}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground mt-1">
            {mapLoaded ? 'Address suggestions will appear as you type' : 'Loading address suggestions...'}
          </p>
        )}
        {validationMessage && (
          <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
            <p className="text-sm text-amber-800" data-testid="warning-delivery-area">
              {validationMessage}
            </p>
          </div>
        )}
      </div>
      
      {mapLoaded && !loadingError && (
        <Card className="overflow-hidden">
          <CardContent className="p-0">
            <div
              ref={mapRef}
              className="w-full h-64"
              data-testid="map-preview"
            />
          </CardContent>
        </Card>
      )}
    </div>
  );
}