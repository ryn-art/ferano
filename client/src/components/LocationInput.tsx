import { useState, useEffect, useRef } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { MapPin, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

interface LocationInputProps {
  onAddressChange: (address: string) => void;
  onCityChange: (city: string) => void;
  onProvinceChange: (province: string) => void;
  onPostalCodeChange: (postalCode: string) => void;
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
  currentAddress = '',
  currentCity = '',
  currentProvince = '',
  currentPostalCode = ''
}: LocationInputProps) {
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [autocomplete, setAutocomplete] = useState<google.maps.places.Autocomplete | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [marker, setMarker] = useState<google.maps.Marker | null>(null);
  const addressInputRef = useRef<HTMLTextAreaElement>(null);
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadGoogleMaps = async () => {
      try {
        const loader = new Loader({
          apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
          version: 'weekly',
          libraries: ['places']
        });

        await loader.load();
        setMapLoaded(true);
        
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
      }
    };

    loadGoogleMaps();
  }, []);

  useEffect(() => {
    if (mapLoaded && addressInputRef.current && !autocomplete) {
      const autocompleteInstance = new google.maps.places.Autocomplete(
        addressInputRef.current,
        {
          componentRestrictions: { country: 'za' }, // Restrict to South Africa
          types: ['address']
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
            
            const newMarker = new google.maps.Marker({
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
        }
      });

      setAutocomplete(autocompleteInstance);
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
        if ((window as any).google && (window as any).google.maps) {
          const geocoder = new (window as any).google.maps.Geocoder();
          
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
                  
                  const newMarker = new google.maps.Marker({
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
        <Textarea
          id="address"
          ref={addressInputRef}
          rows={3}
          value={currentAddress}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="Start typing your address or click 'Use Current Location'"
          data-testid="textarea-address"
        />
        <p className="text-sm text-muted-foreground mt-1">
          {mapLoaded ? 'Address suggestions will appear as you type' : 'Loading address suggestions...'}
        </p>
      </div>
      
      {mapLoaded && (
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