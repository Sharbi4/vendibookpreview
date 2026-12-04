import React, { useState } from 'react';
import { Navigation, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface GpsLocationButtonProps {
  onLocationDetected: (data: {
    street_address: string;
    city: string;
    state: string;
    zip_code: string;
    country: string;
    lat: number;
    lng: number;
  }) => void;
}

export const GpsLocationButton: React.FC<GpsLocationButtonProps> = ({ onLocationDetected }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleDetectLocation = async () => {
    if (!navigator.geolocation) {
      toast({ title: 'GPS not supported', description: 'Your browser does not support location detection.', variant: 'destructive' });
      return;
    }

    setIsLoading(true);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        });
      });

      const { latitude, longitude } = position.coords;
      // Address lookup runs on the server; the browser key cannot geocode.
      const { data, error } = await supabase.functions.invoke('geocode-location', {
        body: { query: `${latitude},${longitude}`, limit: 1 },
      });
      const formatted: string | undefined = data?.results?.[0]?.placeName;
      if (error || !formatted) {
        toast({ title: 'Could not detect address', description: 'Try entering it manually.', variant: 'destructive' });
        setIsLoading(false);
        return;
      }

      // e.g. "123 Main St, Phoenix, AZ 85004, USA"
      const parts = formatted.split(',').map((p) => p.trim()).filter((p) => p && !/^(USA|United States)$/i.test(p));
      const stateZip = parts.length ? parts[parts.length - 1].match(/^([A-Z]{2})\s*(\d{5})?/) : null;
      const state = stateZip?.[1] || '';
      const zip = stateZip?.[2] || '';
      const city = stateZip ? (parts[parts.length - 2] || '') : '';
      const streetParts = stateZip ? parts.slice(0, -2) : [];
      const streetNumber = '';
      const route = streetParts.join(', ');

      const streetAddress = [streetNumber, route].filter(Boolean).join(' ');

      onLocationDetected({
        street_address: streetAddress,
        city,
        state,
        zip_code: zip,
        country: 'United States - US',
        lat: latitude,
        lng: longitude,
      });

      toast({ title: 'Location detected!', description: streetAddress ? `${streetAddress}, ${city}` : `${city}, ${state}` });
    } catch (error: any) {
      if (error?.code === 1) {
        toast({ title: 'Location access denied', description: 'Please allow location access in your browser settings.', variant: 'destructive' });
      } else if (error?.code === 2) {
        toast({ title: 'Location unavailable', description: 'Could not determine your position. Try again.', variant: 'destructive' });
      } else {
        toast({ title: 'Location error', description: 'Could not detect your location. Please enter it manually.', variant: 'destructive' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleDetectLocation}
      disabled={isLoading}
      className="gap-2"
    >
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <Navigation className="h-4 w-4" />
      )}
      {isLoading ? 'Detecting...' : 'Use my location'}
    </Button>
  );
};
