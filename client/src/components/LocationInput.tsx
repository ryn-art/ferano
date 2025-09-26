import { useState, useEffect, useRef } from 'react';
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

declare global {
  interface Window {
    google: any;
  }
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
  const [validationMessage, setValidationMessage] = useState<string>('');
  const [loadingError, setLoadingError] = useState<string>('');
  const addressInputRef = useRef<HTMLInputElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const autocompleteRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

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
          // Silently handle missing API key - app will work with manual address entry
          setLoadingError('');
          return;
        }

        // Check if already loaded
        if (window.google?.maps) {
          setMapLoaded(true);
          return;
        }

        // Load Google Maps script
        const script = document.createElement('script');
        script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places&region=ZA&language=en`;
        script.async = true;
        script.defer = true;
        
        script.onload = () => {
          setMapLoaded(true);
          setLoadingError('');
        };
        
        script.onerror = () => {
          setLoadingError('Failed to load Google Maps');
        };

        document.head.appendChild(script);
        
        return () => {
          if (script.parentNode) {
            script.parentNode.removeChild(script);
          }
        };
      } catch (error) {
        console.error('Error loading Google Maps:', error);
        setLoadingError('Failed to load Google Maps. Please refresh the page.');
      }
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (mapLoaded && addressInputRef.current && !autocompleteRef.current && window.google) {
      try {
        // Initialize map
        if (mapRef.current && !mapInstanceRef.current) {
          mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            center: { lat: -25.7479, lng: 28.2293 }, // Pretoria, South Africa
            zoom: 10
          });
        }

        // Initialize autocomplete
        autocompleteRef.current = new window.google.maps.places.Autocomplete(
          addressInputRef.current,
          {
            componentRestrictions: { country: 'za' },
            types: ['address'],
            fields: ['formatted_address', 'geometry', 'address_components']
          }
        );

        autocompleteRef.current.addListener('place_changed', () => {
          const place = autocompleteRef.current.getPlace();
          if (place.formatted_address) {
            onAddressChange(place.formatted_address);
            
            // Update map view
            if (mapInstanceRef.current && place.geometry?.location) {
              mapInstanceRef.current.setCenter(place.geometry.location);
              mapInstanceRef.current.setZoom(15);
              
              // Add or update marker
              if (markerRef.current) {
                markerRef.current.setMap(null);
              }
              
              markerRef.current = new window.google.maps.Marker({
                position: place.geometry.location,
                map: mapInstanceRef.current,
                title: place.formatted_address
              });
            }
            
            // Extract components
            if (place.address_components) {
              place.address_components.forEach((component: any) => {
                const types = component.types;
                
                if (types.includes('locality') || types.includes('administrative_area_level_2')) {
                  onCityChange(component.long_name);
                }
                
                if (types.includes('administrative_area_level_1')) {
                  // Map Google's province names to our form values
                  const provinceName = component.long_name;
                  let mappedProvince = '';
                  
                  switch (provinceName.toLowerCase()) {
                    case 'gauteng':
                      mappedProvince = 'gauteng';
                      break;
                    case 'western cape':
                      mappedProvince = 'western-cape';
                      break;
                    case 'kwazulu-natal':
                    case 'kwa-zulu natal':
                      mappedProvince = 'kwazulu-natal';
                      break;
                    case 'eastern cape':
                      mappedProvince = 'eastern-cape';
                      break;
                    case 'free state':
                      mappedProvince = 'free-state';
                      break;
                    case 'limpopo':
                      mappedProvince = 'limpopo';
                      break;
                    case 'mpumalanga':
                      mappedProvince = 'mpumalanga';
                      break;
                    case 'north west':
                    case 'northwest':
                    case 'north-west':
                      mappedProvince = 'north-west';
                      break;
                    case 'northern cape':
                      mappedProvince = 'northern-cape';
                      break;
                    default:
                      mappedProvince = provinceName.toLowerCase().replace(/\s+/g, '-');
                  }
                  
                  onProvinceChange(mappedProvince);
                }
                
                if (types.includes('postal_code')) {
                  onPostalCodeChange(component.long_name);
                }
              });
            }
            
            // Validate delivery area
            setTimeout(() => {
              const city = place.address_components?.find((c: any) => 
                c.types.includes('locality') || c.types.includes('administrative_area_level_2')
              )?.long_name || '';
              const province = place.address_components?.find((c: any) => 
                c.types.includes('administrative_area_level_1')
              )?.long_name || '';
              
              validateDeliveryArea(city, province, place.formatted_address);
            }, 100);
          }
        });

      } catch (error) {
        console.error('Error setting up autocomplete:', error);
        setLoadingError('Address autocomplete not available');
      }
    }
  }, [mapLoaded, onAddressChange, onCityChange, onProvinceChange, onPostalCodeChange]);

  const detectCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsDetectingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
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
                if (mapInstanceRef.current) {
                  const location = { lat: latitude, lng: longitude };
                  mapInstanceRef.current.setCenter(location);
                  mapInstanceRef.current.setZoom(15);
                  
                  // Add or update marker
                  if (markerRef.current) {
                    markerRef.current.setMap(null);
                  }
                  
                  markerRef.current = new window.google.maps.Marker({
                    position: location,
                    map: mapInstanceRef.current,
                    title: result.formatted_address || 'Current Location'
                  });
                }
                
                // Extract components and validate
                if (result.address_components) {
                  result.address_components.forEach((component: any) => {
                    const types = component.types;
                    
                    if (types.includes('locality') || types.includes('administrative_area_level_2')) {
                      onCityChange(component.long_name);
                    }
                    
                    if (types.includes('administrative_area_level_1')) {
                      // Map Google's province names to our form values
                      const provinceName = component.long_name;
                      let mappedProvince = '';
                      
                      switch (provinceName.toLowerCase()) {
                        case 'gauteng':
                          mappedProvince = 'gauteng';
                          break;
                        case 'western cape':
                          mappedProvince = 'western-cape';
                          break;
                        case 'kwazulu-natal':
                        case 'kwa-zulu natal':
                          mappedProvince = 'kwazulu-natal';
                          break;
                        case 'eastern cape':
                          mappedProvince = 'eastern-cape';
                          break;
                        case 'free state':
                          mappedProvince = 'free-state';
                          break;
                        case 'limpopo':
                          mappedProvince = 'limpopo';
                          break;
                        case 'mpumalanga':
                          mappedProvince = 'mpumalanga';
                          break;
                        case 'north west':
                        case 'northwest':
                        case 'north-west':
                          mappedProvince = 'north-west';
                          break;
                        case 'northern cape':
                          mappedProvince = 'northern-cape';
                          break;
                        default:
                          mappedProvince = provinceName.toLowerCase().replace(/\s+/g, '-');
                      }
                      
                      onProvinceChange(mappedProvince);
                    }
                    
                    if (types.includes('postal_code')) {
                      onPostalCodeChange(component.long_name);
                    }
                  });
                  
                  setTimeout(() => {
                    const city = result.address_components.find((c: any) => 
                      c.types.includes('locality') || c.types.includes('administrative_area_level_2')
                    )?.long_name || '';
                    const province = result.address_components.find((c: any) => 
                      c.types.includes('administrative_area_level_1')
                    )?.long_name || '';
                    
                    validateDeliveryArea(city, province, result.formatted_address || '');
                  }, 100);
                }
              } else {
                alert('Could not get address from your location');
              }
            }
          );
        } else {
          setIsDetectingLocation(false);
          alert('Google Maps not loaded');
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
        maximumAge: 300000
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
          {mapLoaded && (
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
          )}
        </div>
        <Input
          id="address"
          ref={addressInputRef}
          value={currentAddress}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder={mapLoaded ? "Start typing your address or click 'Use Current Location'" : "Please enter your full street address"}
          data-testid="input-address"
          className="min-h-[2.5rem] bg-white"
        />
        <p className="text-sm text-muted-foreground mt-1">
          {mapLoaded ? 'Address suggestions will appear as you type' : 'Please enter your complete address manually'}
        </p>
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