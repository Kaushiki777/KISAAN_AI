/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Component, useRef } from "react";
import { useApp } from "../lib/appContext";
import { motion } from "motion/react";
import { 
  MapPin, 
  Navigation, 
  Compass, 
  Layers, 
  CheckCircle, 
  Info,
  RefreshCw,
  Globe,
  Settings,
  HelpCircle,
  Sprout
} from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
const satelliteFarmView = "/src/assets/images/satellite_farm_view_1783069488821.jpg";
const roadmapFarmView = "/src/assets/images/farm_roadmap_view_1783070326669.jpg";

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  "";

const hasValidKey = Boolean(API_KEY) && API_KEY !== "YOUR_API_KEY" && API_KEY.trim() !== "";

class MapErrorBoundary extends Component<{ children: React.ReactNode; fallback: React.ReactNode }, { hasError: boolean }> {
  state: { hasError: boolean };
  props: { children: React.ReactNode; fallback: React.ReactNode };

  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.warn("[MapErrorBoundary] Failed to load Google Maps script or components. Rendering localized simulation fallback:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

import { useFarm } from "../hooks/useFarm";
import { LocationService } from "../services/locationService";

export const LocationTab: React.FC = () => {
  const { language, showToast } = useApp();
  const { farm, loading, updateLocation } = useFarm();
  const [isGpsActive, setIsGpsActive] = useState(() => localStorage.getItem("gps_active") === "true");
  const [gpsLoading, setGpsLoading] = useState(false);
  const [hasMapLoadError, setHasMapLoadError] = useState(false);
  const [simulatedLayer, setSimulatedLayer] = useState<"map" | "satellite">("satellite");
  const [mapIframeLoading, setMapIframeLoading] = useState(true);
  const isOverallLoading = loading || gpsLoading;

  const coordinates = farm?.location 
    ? { lat: farm.location.latitude, lng: farm.location.longitude } 
    : { lat: 29.6857, lng: 76.9907 };

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    setMapIframeLoading(true);

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const satelliteUrl = "https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}";
    const roadmapUrl = "https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}";

    const activeUrl = simulatedLayer === "satellite" ? satelliteUrl : roadmapUrl;
    const attribution = "Map data &copy; Google";

    const map = L.map(mapContainerRef.current, {
      center: [coordinates.lat, coordinates.lng],
      zoom: 16,
      zoomControl: false,
      attributionControl: false
    });

    mapInstanceRef.current = map;

    const tiles = L.tileLayer(activeUrl, {
      maxZoom: 19,
      attribution
    });

    tiles.on("load", () => {
      setMapIframeLoading(false);
    });

    tiles.addTo(map);

    const fallbackTimer = setTimeout(() => {
      setMapIframeLoading(false);
    }, 1500);

    const pinColor = simulatedLayer === "satellite" ? "bg-emerald-600" : "bg-red-500";
    const ringColor = simulatedLayer === "satellite" ? "bg-emerald-400" : "bg-red-400";
    
    const pinHtml = `
      <div class="relative flex items-center justify-center" style="width: 40px; height: 40px;">
        <div class="absolute w-12 h-12 ${ringColor}/35 rounded-full animate-ping pointer-events-none"></div>
        <div class="absolute w-8 h-8 ${ringColor}/45 rounded-full animate-pulse pointer-events-none"></div>
        <div class="relative p-2.5 ${pinColor} rounded-full shadow-lg border-2 border-white z-10 flex items-center justify-center">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
        </div>
      </div>
    `;

    const customIcon = L.divIcon({
      html: pinHtml,
      className: "custom-farming-pin",
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });

    L.marker([coordinates.lat, coordinates.lng], { icon: customIcon }).addTo(map);

    setTimeout(() => {
      map.invalidateSize();
    }, 200);

    return () => {
      clearTimeout(fallbackTimer);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates.lat, coordinates.lng, simulatedLayer]);
    
  const farmName = farm?.name || "Agronomic Twin Farm";
  const soilType = farm?.soilType || "clay-loam";
  const currentCrop = farm?.currentCrop || "wheat";

  // Predefined regional farming hubs for quick testing and virtualization
  const hubs = [
    { name: "Karnal", state: "Haryana", lat: 29.6857, lng: 76.9907, soilType: "clay-loam", crop: "Wheat" },
    { name: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567, soilType: "black-cotton", crop: "Sugarcane" },
    { name: "Hyderabad", state: "Telangana", lat: 17.3850, lng: 78.4867, soilType: "red-sandy", crop: "Cotton" },
    { name: "Amritsar", state: "Punjab", lat: 31.6340, lng: 74.8723, soilType: "alluvial-sandy", crop: "Wheat" },
    { name: "Coimbatore", state: "Tamil Nadu", lat: 11.0168, lng: 76.9558, soilType: "red-gravelly", crop: "Maize" }
  ];

  // Update dynamic coordinates on backend & trigger Gemini updates
  const handleUpdateCoordinates = async (lat: number, lng: number) => {
    await updateLocation(lat, lng);
  };

  // Turn on/off GPS location tracking
  const handleToggleGps = async (enabled: boolean) => {
    if (enabled) {
      localStorage.setItem("gps_active", "true");
      setIsGpsActive(true);
      showToast(t.gpsTurnedOn, "info");
      
      // Perform initial coordinate sync
      setGpsLoading(true);
      try {
        const coords = await LocationService.getCurrentPosition();
        await updateLocation(coords.latitude, coords.longitude);
      } catch (error: any) {
        showToast(error.message || "Could not access hardware location.", "error");
      } finally {
        setGpsLoading(false);
      }
    } else {
      localStorage.removeItem("gps_active");
      setIsGpsActive(false);
      showToast(t.gpsTurnedOff, "warning");
      // Revert to Karnal default coordinates (29.6857, 76.9907)
      setGpsLoading(true);
      await updateLocation(29.6857, 76.9907);
      setGpsLoading(false);
    }
  };

  // Turn on Geolocation and query hardware GPS manually on-demand
  const handleSyncGpsLocation = async () => {
    if (!isGpsActive) {
      showToast(t.gpsPromptTurnOn, "warning");
      return;
    }

    setGpsLoading(true);
    try {
      const coords = await LocationService.getCurrentPosition();
      await updateLocation(coords.latitude, coords.longitude);
      showToast("GPS coordinates synchronized successfully.", "success");
    } catch (error: any) {
      showToast(error.message || "Could not access hardware location.", "error");
    } finally {
      setGpsLoading(false);
    }
  };

  // Translations
  const trans: any = {
    hi: {
      title: "खेत की लोकेशन और नक्शा",
      syncBtn: "जीपीएस (GPS) सिंक करें",
      activeGps: "जीपीएस सक्रिय है...",
      syncing: "सिंक हो रहा है...",
      coordinates: "भौगोलिक निर्देशांक",
      latitude: "अक्षांश (Latitude)",
      longitude: "देशांतर (Longitude)",
      soil: "मिट्टी का प्रकार",
      crop: "वर्तमान फसल",
      testHeading: "क्षेत्र बदलें (त्वरित परीक्षण)",
      testDesc: "नीचे दिए गए कृषि केंद्रों में से किसी एक पर क्लिक करके तुरंत एआई सलाह और मौसम को अपडेट करें:",
      apiKeyMissing: "गूगल मैप्स API कुंजी की आवश्यकता है",
      apiKeyDesc: "सटीक लाइव उपग्रह दृश्यों के लिए अपनी गूगल मैप्स कुंजी जोड़ें, या हमारे उच्च-गुणवत्ता वाले इंटरेक्टिव सिमुलेशन का उपयोग करें।",
      apiSteps: "AI Studio में कुंजी जोड़ने के चरण:",
      apiStep1: "1. ऊपर दाईं ओर गियर आइकन (⚙️ Settings) पर क्लिक करें।",
      apiStep2: "2. Secrets सिलेक्ट करें और GOOGLE_MAPS_PLATFORM_KEY जोड़ें।",
      farmMarker: "आपका खेत यहाँ स्थित है",
      simulatedMap: "सक्रिय कृषि नक्शा सिमुलेशन (लाइव)",
      gpsControl: "जीपीएस नियंत्रण केंद्र",
      gpsToggle: "लोकेशन सेवा चालू करें (Turn On Location)",
      gpsToggleDesc: "सटीक स्थानीय मौसम, मिट्टी और लाइव एआई सलाह प्राप्त करने के लिए जीपीएस लोकेशन चालू करें।",
      gpsStatusActive: "जीपीएस लोकेशन सेवाएं: सक्रिय (ACTIVE)",
      gpsStatusInactive: "जीपीएस लोकेशन सेवाएं: बंद (DISABLED)",
      gpsPromptTurnOn: "कृपया पहले लोकेशन सेवा चालू करें!",
      gpsTurnedOff: "लोकेशन सेवाएं बंद की गईं। करनाल डिफ़ॉल्ट पर रीसेट किया जा रहा है।",
      gpsTurnedOn: "लोकेशन सेवाएं चालू की गईं। वर्तमान स्थान प्राप्त किया जा रहा है..."
    },
    mr: {
      title: "शेताचे स्थान आणि नकाशा",
      syncBtn: "जीपीएस (GPS) सिंक करा",
      activeGps: "जीपीएस सक्रिय आहे...",
      syncing: "सिंक होत आहे...",
      coordinates: "भौगोलिक निर्देशांक",
      latitude: "अक्षांश (Latitude)",
      longitude: "रेखांश (Longitude)",
      soil: "मातीचा प्रकार",
      crop: "सध्याचे पीक",
      testHeading: "प्रादेशिक बदल (त्वरित चाचणी)",
      testDesc: "खालीलपैकी कोणत्याही एका कृषी केंद्रावर क्लिक करून एआय सल्ला आणि हवामान त्वरित अपडेट करा:",
      apiKeyMissing: "गुगल मॅप्स API की आवश्यक आहे",
      apiKeyDesc: "थेट उपग्रह दृश्यांसाठी तुमची गुगल मॅप्स की जोडा किंवा आमच्या उत्कृष्ट नकाशा सिम्युलेटरचा वापर करा.",
      apiSteps: "AI Studio मध्ये की जोडण्याच्या पायऱ्या:",
      apiStep1: "1. वरच्या उजव्या कोपर्यात गियर आयकॉन (⚙️ Settings) वर क्लिक करा.",
      apiStep2: "2. Secrets निवडा आणि GOOGLE_MAPS_PLATFORM_KEY जोडा.",
      farmMarker: "तुमचे शेत येथे आहे",
      simulatedMap: "सक्रिय कृषी नकाशा सिमुलेशन (लाइव)",
      gpsControl: "जीपीएस नियंत्रण केंद्र",
      gpsToggle: "लोकेशन सेवा चालू करा",
      gpsToggleDesc: "अचूक स्थानिक हवामान, माती आणि थेट एआय सल्ला मिळवण्यासाठी जीपीएस लोकेशन चालू करा.",
      gpsStatusActive: "जीपीएस स्थान सेवा: सक्रिय (ACTIVE)",
      gpsStatusInactive: "जीपीएस स्थान सेवा: बंद (DISABLED)",
      gpsPromptTurnOn: "कृपया आधी लोकेशन सेवा चालू करा!",
      gpsTurnedOff: "लोकेशन सेवा बंद केली. कर्नाळ डीफॉल्टवर रीसेट करत आहे.",
      gpsTurnedOn: "लोकेशन सेवा सुरू केली. चालू स्थान मिळवत आहे..."
    },
    en: {
      title: "Farm Location & Map",
      syncBtn: "Sync GPS Coordinates",
      activeGps: "GPS Acquiring...",
      syncing: "Syncing with AI...",
      coordinates: "Geographic Coordinates",
      latitude: "Latitude",
      longitude: "Longitude",
      soil: "Soil Type",
      crop: "Current Crop",
      testHeading: "Teleport Farm (Test Regional Coordinates)",
      testDesc: "Click any localized agricultural center to teleport your farm coordinates, instantly re-generating weather & AI insights:",
      apiKeyMissing: "Google Maps API Key Required",
      apiKeyDesc: "Add your Google Maps API key for high-fidelity satellite viewports, or play with our interactive offline simulator below.",
      apiSteps: "How to add your API key in AI Studio:",
      apiStep1: "1. Open Settings (⚙️ gear icon, top-right corner)",
      apiStep2: "2. Select Secrets, add key name GOOGLE_MAPS_PLATFORM_KEY and paste your value.",
      farmMarker: "Your Farm is located here",
      simulatedMap: "Interactive Farm Map Simulation",
      gpsControl: "GPS Control Center",
      gpsToggle: "Turn On Geolocation Tracking",
      gpsToggleDesc: "Explicitly enable GPS hardware tracking to retrieve exact dynamic weather, soil, and Mandi market intelligence.",
      gpsStatusActive: "GPS Location Services: ACTIVE",
      gpsStatusInactive: "GPS Location Services: INACTIVE",
      gpsPromptTurnOn: "Please turn on Geolocation Tracking above before syncing live GPS coordinates.",
      gpsTurnedOff: "GPS services disabled. Resetting coordinates to Karnal regional default.",
      gpsTurnedOn: "GPS services enabled. Acquiring current location..."
    }
  };

  const t = trans[language as keyof typeof trans] || trans.en;

  return (
    <div id="location_tab_view" className="space-y-5">
      {/* Tab Header */}
      <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-brand-primary animate-spin-slow" />
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">{t.title}</h2>
        </div>
        <div className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${isGpsActive ? "bg-status-success/10 text-status-success" : "bg-gray-100 dark:bg-gray-850 text-gray-400"}`}>
          {isGpsActive ? "GPS LIVE" : "MANUAL GRID"}
        </div>
      </div>

      {/* Map Segment */}
      <div className="relative w-full h-64 md:h-72 rounded-2xl overflow-hidden border border-white/40 shadow-lg dark:border-gray-800 bg-gray-100 dark:bg-gray-900">
        {/* Loading skeleton wrapper */}
        {mapIframeLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 z-10">
            <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
            <span className="text-xs text-gray-500 mt-2 font-medium">Loading live Google satellite grid...</span>
          </div>
        )}

        <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 1 }} />

        {/* Floating View Switcher at Top-Right */}
        <div className="absolute top-3 right-3 z-30 flex items-center gap-1 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md p-1 rounded-xl shadow-lg border border-white/20">
          <button
            onClick={() => setSimulatedLayer("map")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              simulatedLayer === "map"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-650 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Map
          </button>
          <button
            onClick={() => setSimulatedLayer("satellite")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              simulatedLayer === "satellite"
                ? "bg-emerald-600 text-white shadow-md"
                : "text-gray-650 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Satellite
          </button>
        </div>

        {/* Overlay Telemetry Metadata */}
        <div className="absolute bottom-3 left-3 bg-gray-950/80 backdrop-blur-md px-3 py-1.5 rounded-xl text-[9px] font-mono border border-white/10 shadow-md text-white z-20 flex flex-col gap-0.5 pointer-events-none">
          <span className="text-emerald-400 font-bold tracking-wider">🛰️ REAL-TIME TELEMETRY</span>
          <span>LAT: {coordinates.lat.toFixed(5)}</span>
          <span>LNG: {coordinates.lng.toFixed(5)}</span>
        </div>
      </div>

      {/* GPS Toggle & Control Panel */}
      <div className="glass-panel-3 rounded-2xl p-5 border border-white/20 space-y-4">
        <h3 className="text-xs font-black text-brand-primary uppercase tracking-wider flex items-center gap-1.5">
          <Settings className="w-4 h-4" />
          {t.gpsControl}
        </h3>
        
        {/* Toggle Switch */}
        <div className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-900/50 rounded-xl border border-gray-100 dark:border-gray-850">
          <div className="space-y-0.5 max-w-[75%]">
            <span className="text-xs font-bold text-gray-900 dark:text-white">{t.gpsToggle}</span>
            <p className="text-[11px] text-gray-500 leading-normal">{t.gpsToggleDesc}</p>
          </div>
          
          {/* iOS-style toggle switch */}
          <button
            onClick={() => handleToggleGps(!isGpsActive)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
              isGpsActive ? "bg-brand-primary" : "bg-gray-200 dark:bg-gray-750"
            }`}
          >
            <span
              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                isGpsActive ? "translate-x-5" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        {/* GPS Sync & Telemetry Block */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <div className="space-y-1 self-start sm:self-center">
            <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Navigation className="w-4 h-4 text-brand-primary" />
              {t.coordinates}
            </h3>
            <p className="text-xs text-gray-500">
              {coordinates.lat.toFixed(5)}° N, {coordinates.lng.toFixed(5)}° E
            </p>
            <div className="flex items-center gap-1.5 mt-1">
              <span className={`w-2 h-2 rounded-full ${isGpsActive ? "bg-status-success animate-pulse" : "bg-gray-400"}`} />
              <span className="text-[10px] font-bold text-gray-500">
                {isGpsActive ? t.gpsStatusActive : t.gpsStatusInactive}
              </span>
            </div>
          </div>

          <button
            onClick={handleSyncGpsLocation}
            disabled={!isGpsActive || isOverallLoading}
            className={`w-full sm:w-auto px-5 py-2.5 rounded-full font-bold text-xs flex items-center justify-center gap-2 transition shadow-md ${
              (!isGpsActive || isOverallLoading)
                ? "bg-gray-100 dark:bg-gray-850 text-gray-400 cursor-not-allowed border border-gray-200/50 dark:border-gray-800" 
                : "bg-brand-primary hover:bg-brand-primary/95 text-white active:scale-95"
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${isOverallLoading ? "animate-spin" : ""}`} />
            {isOverallLoading ? t.syncing : t.syncBtn}
          </button>
        </div>

        {/* Local Metadata Display */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-100 dark:border-gray-800">
          <div className="bg-gray-50/50 dark:bg-gray-900/30 p-3 rounded-xl border border-gray-100 dark:border-gray-900">
            <span className="text-[10px] text-gray-500 uppercase font-black">{t.soil}</span>
            <p className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-1 capitalize">{soilType.replace("-", " ")}</p>
          </div>
          <div className="bg-gray-50/50 dark:bg-gray-900/30 p-3 rounded-xl border border-gray-100 dark:border-gray-900">
            <span className="text-[10px] text-gray-500 uppercase font-black">{t.crop}</span>
            <p className="text-xs font-bold text-gray-800 dark:text-gray-200 mt-1 capitalize flex items-center gap-1">
              <Sprout className="w-3.5 h-3.5 text-status-success" />
              {currentCrop}
            </p>
          </div>
        </div>
      </div>

      {/* Regional Selector (Teleportation Matrix) */}
      <div className="glass-panel-3 rounded-2xl p-5 border border-white/20 space-y-3">
        <h3 className="text-xs font-black text-brand-tertiary uppercase tracking-wider flex items-center gap-1.5">
          <Globe className="w-4 h-4" />
          {t.testHeading}
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed">
          {t.testDesc}
        </p>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2">
          {hubs.map((h) => {
            const isCurrent = Math.abs(coordinates.lat - h.lat) < 0.01;
            return (
              <button
                key={h.name}
                onClick={() => handleUpdateCoordinates(h.lat, h.lng)}
                disabled={isOverallLoading}
                className={`p-2.5 rounded-xl border text-left transition flex flex-col justify-between ${
                  isCurrent
                    ? "bg-brand-primary/10 border-brand-primary text-brand-primary font-bold shadow-sm"
                    : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-850"
                }`}
              >
                <div>
                  <span className="text-[10px] font-bold block">{h.name}</span>
                  <span className="text-[9px] text-gray-400 block">{h.state}</span>
                </div>
                <div className="text-[8px] font-mono text-gray-400 mt-1">
                  {h.lat.toFixed(1)}°, {h.lng.toFixed(1)}°
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Google Maps API Setup Instructions Panel */}
      {!hasValidKey && (
        <div className="bg-status-info/5 border border-status-info/20 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-status-info">
            <Settings className="w-5 h-5" />
            <h3 className="text-sm font-bold">{t.apiKeyMissing}</h3>
          </div>
          <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
            {t.apiKeyDesc}
          </p>
          <div className="bg-white/40 dark:bg-gray-900/40 p-3 rounded-xl border border-gray-200/50 dark:border-gray-800 text-[11px] space-y-1 text-gray-500 font-mono">
            <span className="font-bold text-gray-700 dark:text-gray-300">{t.apiSteps}</span>
            <p>{t.apiStep1}</p>
            <p>{t.apiStep2}</p>
          </div>
        </div>
      )}
    </div>
  );
};
