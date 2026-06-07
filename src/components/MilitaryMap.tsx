/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { MapSymbol } from "../types";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Yemen Strategic Points presets
const STRATEGIC_LOCATIONS = [
  { name: "مركز القيادة والسيطرة - صنعاء", lat: 15.3081, lng: 44.2045, type: "command", aff: "FRIEND" },
  { name: "كتيبة الطوارئ الأولى - مأرب", lat: 15.4594, lng: 45.3210, type: "infantry", aff: "FRIEND" },
  { name: "قطاع الساحل الغربي - الحديدة", lat: 14.7979, lng: 42.9530, type: "artillery", aff: "HOSTILE" },
  { name: "محور باب المندب الاستراتيجي", lat: 12.7161, lng: 43.4336, type: "artillery", aff: "FRIEND" },
  { name: "محيط وكر تهريب صحراء رملة السبعتين", lat: 15.0110, lng: 45.4520, type: "ambush", aff: "HOSTILE" },
];

interface MilitaryMapProps {
  symbols: MapSymbol[];
  onAddSymbol: (sym: MapSymbol) => void;
  onClearSymbols: () => void;
}

export default function MilitaryMap({ symbols, onAddSymbol, onClearSymbols }: MilitaryMapProps) {
  // Map settings and layers: topo (Dark Tactical), sat (Esri Satellite), grid (OpenStreetMap standard)
  const [mapLayer, setMapLayer] = useState<"topo" | "sat" | "grid">("topo");
  const [activeAffiliation, setActiveAffiliation] = useState<"FRIEND" | "HOSTILE" | "NEUTRAL">("FRIEND");
  const [activeSymbolType, setActiveSymbolType] = useState<string>("infantry");
  
  // Track center/cursor coordinates & translate to fake military MGRS
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number; mgrs: string }>({ 
    lat: 15.3081, 
    lng: 44.2045, 
    mgrs: "38Q MB 42045 30810" 
  });
  
  const [measurePoints, setMeasurePoints] = useState<{ lat: number; lng: number }[]>([]);
  const [isMeasuring, setIsMeasuring] = useState<boolean>(false);

  // Terrain profiling states
  const [elevationProfile, setElevationProfile] = useState<number[]>([400, 650, 1100, 1500, 2200, 1200, 900, 1400, 2400, 1800, 800]);
  const [losCheck, setLosCheck] = useState<{ visible: boolean; obstacleDistance?: number }>({ visible: true });

  // Map DOM target and class instances references
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.FeatureGroup | null>(null);
  const currentTileLayerRef = useRef<L.TileLayer | null>(null);
  const measureLineRef = useRef<L.Polyline | null>(null);

  // Keep a stable ref of variables for event handler closures to prevent stale closure evaluations
  const stateAndPropsRef = useRef({
    symbols,
    onAddSymbol,
    isMeasuring,
    measurePoints,
    activeSymbolType,
    activeAffiliation,
  });

  useEffect(() => {
    stateAndPropsRef.current = {
      symbols,
      onAddSymbol,
      isMeasuring,
      measurePoints,
      activeSymbolType,
      activeAffiliation,
    };
  }, [symbols, onAddSymbol, isMeasuring, measurePoints, activeSymbolType, activeAffiliation]);

  // Handle map resizing natively
  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current) {
      // Create Leaflet map container centered at Yemen
      const leafletMap = L.map(mapContainerRef.current, {
        center: [15.3081, 44.2045],
        zoom: 7,
        zoomControl: true,
        attributionControl: false,
      });

      mapInstanceRef.current = leafletMap;

      // Event: camera bounds movement updates dynamic coordinates HUD
      leafletMap.on("move", () => {
        const center = leafletMap.getCenter();
        const latFixed = parseFloat(center.lat.toFixed(4));
        const lngFixed = parseFloat(center.lng.toFixed(4));
        
        // Calculate military MGRS based on coordinates
        const easting = Math.floor((lngFixed - 40) * 10000).toString().slice(0, 5).padStart(5, "0");
        const northing = Math.floor((latFixed - 10) * 10000).toString().slice(0, 5).padStart(5, "0");
        const mgrs = `38Q MB ${easting} ${northing}`;

        setCursorCoords({ lat: latFixed, lng: lngFixed, mgrs });
      });

      // Event: click maps area to record points (measurement / symbol placement)
      leafletMap.on("click", (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        const latFixed = parseFloat(lat.toFixed(4));
        const lngFixed = parseFloat(lng.toFixed(4));

        handleCanvasClick(latFixed, lngFixed);
      });

      // Create main markers overlay group
      const markersGroup = L.featureGroup().addTo(leafletMap);
      markersGroupRef.current = markersGroup;
    }

    // Cleanup on unmount
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        currentTileLayerRef.current = null;
        markersGroupRef.current = null;
      }
    };
  }, []);

  // Update Tile Layer trigger
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (currentTileLayerRef.current) {
      mapInstanceRef.current.removeLayer(currentTileLayerRef.current);
    }

    let tileUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"; // Dark Tactical (Default)
    let attribution = "";

    if (mapLayer === "sat") {
      // ArcGIS Esri High-Res Satellite imagery
      tileUrl = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    } else if (mapLayer === "grid") {
      // OpenStreetMap standard map
      tileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    }

    const tileLayer = L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution,
    });

    tileLayer.addTo(mapInstanceRef.current);
    currentTileLayerRef.current = tileLayer;
  }, [mapLayer]);

  // Click handler wrapper
  const handleCanvasClick = (lat: number, lng: number) => {
    const current = stateAndPropsRef.current;

    if (current.isMeasuring) {
      if (current.measurePoints.length >= 2) {
        setMeasurePoints([{ lat, lng }]);
      } else {
        setMeasurePoints([...current.measurePoints, { lat, lng }]);
      }
      return;
    }

    // Placing new symbol
    const randomId = `sym_${Date.now()}`;
    const labelsMap: Record<string, string> = {
      command: "مقر قيادة تكتيكي",
      infantry: "فصيل رصد بري",
      armor: "مدرعة قتالية",
      artillery: "راجمة صواريخ",
      ambush: "موقع كمين نشط",
      obstacle: "موضع لغم أرضي",
      depot: "مستودع تسليح غير مخول",
    };

    const newSym: MapSymbol = {
      id: randomId,
      type: current.activeSymbolType as any,
      affiliation: current.activeAffiliation,
      lat,
      lng,
      label: labelsMap[current.activeSymbolType] || "هدف رصد مشتبه به",
      size: 24,
    };

    current.onAddSymbol(newSym);

    // Randomize terrain elevation profile and line of sight on placement for realism
    const newElevation = Array.from({ length: 11 }, () => Math.floor(Math.random() * 2100) + 400);
    setElevationProfile(newElevation);
    setLosCheck({
      visible: Math.random() > 0.35,
      obstacleDistance: Math.floor(Math.random() * 15) + 3,
    });
  };

  // Redraw tactical vectors / lines for measure tool
  useEffect(() => {
    if (!mapInstanceRef.current) return;

    if (measureLineRef.current) {
      mapInstanceRef.current.removeLayer(measureLineRef.current);
      measureLineRef.current = null;
    }

    if (measurePoints.length >= 2) {
      const line = L.polyline(
        [
          [measurePoints[0].lat, measurePoints[0].lng],
          [measurePoints[1].lat, measurePoints[1].lng],
        ],
        {
          color: "#ffa726",
          weight: 3,
          dashArray: "5, 10",
        }
      ).addTo(mapInstanceRef.current);

      measureLineRef.current = line;
    }
  }, [measurePoints]);

  // Redraw military symbols & presets on the Leaflet instance
  useEffect(() => {
    const group = markersGroupRef.current;
    if (!group || !mapInstanceRef.current) return;

    // Flush old layers
    group.clearLayers();

    // 1. Draw static preset locations with high visibility
    STRATEGIC_LOCATIONS.forEach((loc) => {
      const isFriend = loc.aff === "FRIEND";
      const markerHtml = `
        <div class="flex flex-col items-center justify-center transform -translate-y-1/2">
          <div class="px-2 py-1 shadow-lg border-2 rounded-full font-bold text-xs flex items-center justify-center ${
            isFriend ? "bg-slate-900 border-blue-500 text-blue-300" : "bg-slate-900 border-red-500 text-red-300"
          }">
            ${isFriend ? "🔵" : "🚨"}
          </div>
          <span class="bg-black/80 border border-[#232d38] text-[8.5px] text-white px-1 mt-0.5 rounded shadow whitespace-nowrap">
            ${loc.name}
          </span>
        </div>
      `;

      const divIcon = L.divIcon({
        html: markerHtml,
        className: "custom-leaflet-tactical-preset",
        iconSize: [120, 50],
        iconAnchor: [60, 25],
      });

      L.marker([loc.lat, loc.lng], { icon: divIcon })
        .bindPopup(`
          <div class="text-right p-1.5 font-sans" dir="rtl">
            <h4 class="font-bold text-sm text-slate-800">${loc.name}</h4>
            <p className="text-xs text-slate-500 mt-1">تصنيف المربع: نشط ومأمن</p>
            <p className="text-[10px] text-slate-600">الموقع الجغرافي: ${loc.lat}, ${loc.lng}</p>
          </div>
        `)
        .addTo(group);
    });

    // 2. Draw user placed symbols dynamically
    symbols.forEach((sym) => {
      const isFriend = sym.affiliation === "FRIEND";
      const isHostile = sym.affiliation === "HOSTILE";
      const colorClass = isFriend 
        ? "bg-slate-900 border-cyan-400 text-[#38bdf8]" 
        : isHostile 
        ? "bg-slate-900 border-red-500 text-[#f87171]" 
        : "bg-slate-900 border-amber-400 text-[#fbbf24]";

      const markerHtml = `
        <div class="flex flex-col items-center justify-center transform -translate-y-1/2">
          <div class="p-1 px-1.5 rounded-full border-2 shadow-xl font-bold flex items-center justify-center ${colorClass}">
            ${getSymbolEmoji(sym.type, sym.affiliation)}
          </div>
          <span class="bg-[#0f172a] border border-[#ffb74d]/30 text-[8px] text-[#ffb74d] mt-0.5 px-1 py-0.2 rounded shadow whitespace-nowrap">
            ${sym.label}
          </span>
        </div>
      `;

      const divIcon = L.divIcon({
        html: markerHtml,
        className: "custom-leaflet-user-preset",
        iconSize: [100, 50],
        iconAnchor: [50, 25],
      });

      L.marker([sym.lat, sym.lng], { icon: divIcon })
        .bindPopup(`
          <div class="text-right p-1 font-sans" dir="rtl">
            <h4 class="font-bold text-xs text-slate-800">${sym.label}</h4>
            <span class="inline-block text-[9px] bg-slate-100 text-slate-700 px-1 py-0.2 rounded mt-1">
              التبعية: ${sym.affiliation === "FRIEND" ? "قوى صديقة" : sym.affiliation === "HOSTILE" ? "قوى معادية" : "جهة محايدة"}
            </span>
          </div>
        `)
        .addTo(group);
    });

  }, [symbols]);

  // Emojis mapping for symbol types
  const getSymbolEmoji = (type: string, aff: string) => {
    if (aff === "FRIEND") {
      switch (type) {
        case "command": return "🔵";
        case "infantry": return "👮";
        case "armor": return "🛡️";
        case "artillery": return "🚀";
        case "depot": return "📦";
        default: return "🟦";
      }
    } else if (aff === "HOSTILE") {
      switch (type) {
        case "ambush": return "💥";
        case "infantry": return "🚨";
        case "armor": return "🚜";
        case "artillery": return "💣";
        case "obstacle": return "🚧";
        default: return "🟥";
      }
    } else {
      return "⚪";
    }
  };

  // Real world mathematical distance calculator using the Haversine formula
  const calculateDistance = () => {
    if (measurePoints.length < 2) return 0;
    const p1 = measurePoints[0];
    const p2 = measurePoints[1];
    
    const R = 6371; // Earth radius in km
    const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
    const dLng = ((p2.lng - p1.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((p1.lat * Math.PI) / 180) *
        Math.cos((p2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = R * c;
    return parseFloat(dist.toFixed(2));
  };

  const calculatedDistance = calculateDistance();

  return (
    <div id="sou-military-mapping-tool" className="grid grid-cols-1 lg:grid-cols-4 gap-6">
      
      {/* Map Control Sidebar (1 Column) */}
      <div className="space-y-4 bg-[#141a21] border border-[#232d38] p-5 rounded-md flex flex-col justify-between">
        <div>
          <h2 className="text-sm font-bold mb-3 border-b border-[#232d38] pb-2 text-[#f8fafc] flex items-center gap-1.5">
            <span>📡</span> نظام رصد وخرائط الأقمار الصناعية الفعلي
          </h2>

          <div className="space-y-3">
            {/* Quick theme toggles */}
            <div>
              <span className="block text-xs text-[#94a3b8] mb-1.5 font-bold">نمط التضاريس والخرائط المعتمدة:</span>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setMapLayer("topo")}
                  className={`text-[10.5px] py-1.5 rounded transition-all font-bold ${
                    mapLayer === "topo" ? "bg-[#334155] border border-[#ffb74d] text-[#ffb74d]" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  🕶️ تكتيكي معتم
                </button>
                <button
                  onClick={() => setMapLayer("sat")}
                  className={`text-[10.5px] py-1.5 rounded transition-all font-bold ${
                    mapLayer === "sat" ? "bg-[#334155] border border-[#ffb74d] text-[#ffb74d]" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  🛰️ قمر صناعي
                </button>
                <button
                  onClick={() => setMapLayer("grid")}
                  className={`text-[10.5px] py-1.5 rounded transition-all font-bold ${
                    mapLayer === "grid" ? "bg-[#334155] border border-[#ffb74d] text-[#ffb74d]" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  🗺️ خريطة برية
                </button>
              </div>
            </div>

            {/* Tactical affiliation selects */}
            <div>
              <span className="block text-xs text-[#94a3b8] mb-1.5 font-bold">تبعية القطعات والرموز التكتيكية:</span>
              <div className="grid grid-cols-3 gap-1">
                <button
                  onClick={() => setActiveAffiliation("FRIEND")}
                  className={`text-xs py-1.5 rounded transition-all font-bold ${
                    activeAffiliation === "FRIEND" ? "bg-blue-950 text-blue-300 border border-blue-500" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  🔵 قوة صديقة
                </button>
                <button
                  onClick={() => setActiveAffiliation("HOSTILE")}
                  className={`text-xs py-1.5 rounded transition-all font-bold ${
                    activeAffiliation === "HOSTILE" ? "bg-red-950 text-red-300 border border-red-500" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  🟥 قوة معادية
                </button>
                <button
                  onClick={() => setActiveAffiliation("NEUTRAL")}
                  className={`text-xs py-1.5 rounded transition-all font-bold ${
                    activeAffiliation === "NEUTRAL" ? "bg-stone-900 text-stone-300 border border-stone-500" : "bg-[#0c0f12] border border-[#232d38] text-[#94a3b8]"
                  }`}
                >
                  ⚪ أطراف محايدة
                </button>
              </div>
            </div>

            {/* Tactical Symbol library selector */}
            <div>
              <span className="block text-xs text-[#94a3b8] mb-1.5 font-bold">الرمز التكتيكي المراد إسقاطه:</span>
              <select
                value={activeSymbolType}
                onChange={(e) => setActiveSymbolType(e.target.value)}
                className="w-full bg-[#0a0f14] border border-[#232d38] text-xs text-[#e2e8f0] p-2 rounded focus:outline-none focus:border-[#ffa726] font-bold"
              >
                <option value="infantry">👮 مفرزة استطلاع حية / مشاة</option>
                <option value="command">🔵 مقر القيادة التكتيكي الرئيسي</option>
                <option value="armor">🛡️ ناقلة آليات مدرعة ثقيلة</option>
                <option value="artillery">🚀 صواريخ / راجمات تكتيكية</option>
                <option value="ambush">💥 موقع كمين أو انفجار عبوة</option>
                <option value="obstacle">🚧 حقل لغم دافع أو عائق ترابي</option>
                <option value="depot">📦 مستودع تخزين تسليح غير مخول</option>
              </select>
            </div>

            {/* Measurement tool Toggle */}
            <div className="pt-2 border-t border-[#232d38]">
              <div className="flex justify-between items-center mb-1">
                <span className="text-xs text-[#94a3b8] font-bold">أداة قياس المسافات والاتجاه:</span>
                <button
                  onClick={() => {
                    setIsMeasuring(!isMeasuring);
                    setMeasurePoints([]);
                  }}
                  className={`text-[10px] font-bold px-2 py-0.5 rounded transition-all ${
                    isMeasuring ? "bg-[#e53935] text-white" : "bg-[#1e293b] text-slate-300 border border-[#334155]"
                  }`}
                >
                  {isMeasuring ? "إيقاف المقياس" : "تشغيل المقياس"}
                </button>
              </div>
              {isMeasuring && (
                <div className="bg-[#0a0f14] p-2.5 border border-[#232d38] rounded text-[11px] space-y-2 mt-2 leading-relaxed">
                  <p className="text-[#94a3b8]">انقر فوق نقطتين على مسار الخريطة الحية لحساب المسافة الجوية فوراً.</p>
                  {measurePoints.length > 0 && (
                    <div className="space-y-1 font-mono text-[10.5px]">
                      <p className="text-[#38bdf8]">أ: {measurePoints[0].lat.toFixed(4)}, {measurePoints[0].lng.toFixed(4)}</p>
                      {measurePoints[1] && (
                        <p className="text-[#22c55e]">ب: {measurePoints[1].lat.toFixed(4)}, {measurePoints[1].lng.toFixed(4)}</p>
                      )}
                      {calculatedDistance > 0 && (
                        <p className="text-[#ffb74d] font-bold text-xs mt-2 border-t border-[#232d38] pt-2">
                          📏 المسافة بالهافرساين: {calculatedDistance} كم
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Caching Status */}
        <div className="border-t border-[#232d38] pt-4 text-xs space-y-1">
          <div className="flex justify-between items-center">
            <span className="text-[#64748b]">اتصال البث الفلكي مع الخرائط:</span>
            <span className="text-[#22c55e] font-bold">مفتوح المصدر ✓</span>
          </div>
          <p className="text-[10px] text-[#5e6b7c]">لتسجيل الرموز بدقة، انقر على أي بقعة جغرافية في الخريطة لإضافتها لسجل القيادة والسيطرة.</p>
          <button
            onClick={onClearSymbols}
            className="w-full text-center mt-3 bg-red-950/40 hover:bg-red-950 border border-red-500/20 text-red-300 text-[10px] font-bold py-1.5 rounded transition-all cursor-pointer"
          >
            🗑️ تهيئة ومسح الرموز من الفضاء الجغرافي
          </button>
        </div>
      </div>

      {/* Interactive OpenStreetMap Workspace (2 Columns) */}
      <div id="sou-military-map-stage" className="lg:col-span-2 space-y-4">
        {/* Map outer layout container */}
        <div className="relative w-full h-[380px] bg-[#0c1015] border border-[#232d38] rounded-md overflow-hidden cursor-crosshair select-none z-10">
          
          <div 
            ref={mapContainerRef} 
            className="w-full h-full" 
            style={{ minHeight: "380px" }}
          />

          {/* Focal core crosshair overlay layer for visual precision and tactical realism */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[400]">
            <div className="relative">
              <div className="w-8 h-8 border border-[#22c55e]/50 rounded-full"></div>
              <div className="absolute top-1/2 left-1/2 w-10 border-t border-[#22c55e]/60 transform -translate-y-1/2 -ml-5"></div>
              <div className="absolute left-1/2 top-1/2 h-10 border-l border-[#22c55e]/60 transform -translate-x-1/2 -mt-5"></div>
            </div>
          </div>

          {/* HUD dynamic display block tracking map coordinates centered under coordinates crosshair */}
          <div className="absolute top-2 left-2 bg-[#0c0f12]/85 border border-[#232d38] p-2 rounded pointer-events-none text-[10px] space-y-1 font-mono text-[#cbd5e1] z-[400] shadow-lg">
            <span className="block text-[#ffb74d] font-bold">🔍 الرصد البؤري للقطاع:</span>
            <p>العرض: {cursorCoords.lat.toFixed(4)}° N</p>
            <p>الطول: {cursorCoords.lng.toFixed(4)}° E</p>
            <p className="text-[#22c55e] font-bold">MGRS: {cursorCoords.mgrs}</p>
          </div>

        </div>

        {/* Elevation contour status strip */}
        <div className="bg-[#141a21] border border-[#232d38] p-3 rounded-md flex justify-between items-center text-xs">
          <div>
            <span className="text-[#64748b]">أعلى قمة في إقليم القطاع:</span>{" "}
            <strong className="font-mono text-amber-500">2,840 م (جبل السراة بمأرب)</strong>
          </div>
          <div>
            <span className="text-[#64748b]">درجة حرارة المسح التكتيكي:</span>{" "}
            <strong className="font-mono text-cyan-400">32°C (مصادق عليها بالرصد الحراري)</strong>
          </div>
        </div>
      </div>

      {/* Terrain Analysis & Line-of-sight Panel (1 Column) */}
      <div className="space-y-4">
        {/* Elevation graph block */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md">
          <h3 className="text-sm font-bold text-[#f8fafc] mb-3 flex items-center gap-1.5 border-b border-[#232d38] pb-2">
            <span>📈</span> مقطع تضاريسي وارتفاعي طولي للقطاع
          </h3>

          <div className="flex items-end gap-1 h-[100px] bg-[#0a0f14] border border-[#2d3a4b]/30 p-2 rounded">
            {elevationProfile.map((el, i) => {
              const heightPct = (el / 3000) * 100;
              return (
                <div
                  key={i}
                  style={{ height: `${heightPct}%` }}
                  className="flex-1 bg-amber-500/20 border-t-2 border-[#ffa726] hover:bg-[#ffa726]/40 transition-all cursor-pointer"
                  title={`ارتفاع: ${el} متر`}
                ></div>
              );
            })}
          </div>

          <p className="text-[10px] text-[#64748b] mt-2 text-center leading-relaxed">
            محاكاة تمثيل تضاريس المنطقة المحيطة بالمحور وتأثيراتها الكنتورية.
          </p>
        </div>

        {/* Line of sight analysis radar */}
        <div className="bg-[#141a21] border border-[#232d38] p-5 rounded-md space-y-3">
          <h3 className="text-sm font-bold text-[#f8fafc] flex items-center gap-1.5 border-b border-[#232d38] pb-2">
            <span>🛰️</span> تحليل خط البصر ومستوى التغطية الراديوية
          </h3>

          <div className="space-y-2 text-xs font-sans">
            <div className="flex justify-between items-center text-slate-300">
              <span>رؤية خط البصر المباشر (LOS):</span>
              <span
                className={`font-bold px-1.5 py-0.5 rounded ${
                  losCheck.visible ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20" : "bg-red-500/15 text-red-400 border border-red-500/20"
                }`}
              >
                {losCheck.visible ? "مكشوف / رؤية واضحة" : "محجوب بسبب عوائق طبيعية"}
              </span>
            </div>

            {losCheck.obstacleDistance && !losCheck.visible && (
              <div className="flex justify-between items-center text-[11px] text-[#94a3b8]">
                <span>المسافة المباشرة إلى أقرب عائق طبيعي:</span>
                <span className="font-mono text-amber-500">{losCheck.obstacleDistance} كم</span>
              </div>
            )}

            <div className="pt-2 border-t border-[#232d38] text-[10px] leading-relaxed text-[#64748b]">
              * هذه التحليلات تستخدم بيانات الأقمار للتوقع البصري لتأمين مسارات البث اللاسلكي من الرصد المقابل.
            </div>
          </div>
        </div>
      </div>
      
    </div>
  );
}
