/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface GeocodedAddress {
  name: string;
  village: string;
  district: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
}

const HUBS = [
  { name: "Karnal", district: "Karnal", state: "Haryana", lat: 29.6857, lng: 76.9907 },
  { name: "Panipat", district: "Panipat", state: "Haryana", lat: 29.3908, lng: 76.9635 },
  { name: "Kurukshetra", district: "Kurukshetra", state: "Haryana", lat: 29.9691, lng: 76.8783 },
  { name: "Pune", district: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567 },
  { name: "Nashik", district: "Nashik", state: "Maharashtra", lat: 19.9975, lng: 73.7898 },
  { name: "Hyderabad", district: "Rangareddy", state: "Telangana", lat: 17.3850, lng: 78.4867 },
  { name: "Coimbatore", district: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558 },
  { name: "Amritsar", district: "Amritsar", state: "Punjab", lat: 31.6340, lng: 74.8723 }
];

export function getClosestHub(lat: number, lng: number) {
  let minDistance = Infinity;
  let closest = HUBS[0];

  for (const hub of HUBS) {
    const dist = Math.sqrt(Math.pow(lat - hub.lat, 2) + Math.pow(lng - hub.lng, 2));
    if (dist < minDistance) {
      minDistance = dist;
      closest = hub;
    }
  }

  return {
    name: closest.name,
    village: closest.name + " local",
    district: closest.district,
    state: closest.state,
    country: "India",
    latitude: lat,
    longitude: lng
  };
}

export const LocationService = {
  /**
   * Triggers the browser's Geolocation API to get high-accuracy coordinates
   */
  async getCurrentPosition(): Promise<{ latitude: number; longitude: number }> {
    if (!navigator.geolocation) {
      throw new Error("Geolocation is not supported by your browser.");
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          let errorMsg = "Could not access hardware location.";
          if (error.code === error.PERMISSION_DENIED) {
            errorMsg = "Please grant location access permissions in your browser.";
          } else if (error.code === error.POSITION_UNAVAILABLE) {
            errorMsg = "Location information is unavailable.";
          } else if (error.code === error.TIMEOUT) {
            errorMsg = "The request to get user location timed out.";
          }
          reject(new Error(errorMsg));
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  },

  /**
   * Reverse geocodes latitude/longitude into structured location details using Nominatim API with a robust regional fallback
   */
  async reverseGeocode(lat: number, lng: number): Promise<GeocodedAddress> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10&addressdetails=1`, {
        headers: {
          "User-Agent": "AgriculturalTwinApp/1.0 (contact: support@ai.studio.build)"
        },
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const district = addr.state_district || addr.district || addr.county || addr.city || addr.suburb || "Local Region";
        const state = addr.state || "India";
        const village = addr.village || addr.town || addr.suburb || addr.neighbourhood || "Local Village";
        const name = village !== "Local Village" ? `${village} Farm` : `Farm at [${lat.toFixed(3)}, ${lng.toFixed(3)}]`;
        
        return {
          name,
          village,
          district,
          state,
          country: addr.country || "India",
          latitude: lat,
          longitude: lng
        };
      }
    } catch (err) {
      console.warn("LocationService: reverseGeocode failed, falling back to closest hub", err);
    }

    return getClosestHub(lat, lng);
  }
};
