/**
 * Lanka Metro Transit Map Component
 * Built with Leaflet, customized for Colombo transit geography.
 * Supports interactive map-click picking for Origin & Drop-off,
 * draggable pins, GPS tracking, and complete route visualization.
 */

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Journey, Route, Stop, LiveVehicle } from '../../types/transit';
import { SEED_ROUTES, SEED_STOPS, SEED_ROUTE_STOPS } from '../../data/seedTransitData';
import { getNearestLocationName, formatDuration } from '../../lib/routingEngine';
import { Navigation, MapPin, Compass, X, Crosshair, Maximize2, Layers, Check } from 'lucide-react';

interface TransitMapProps {
  journey?: Journey | null;
  activeRouteId?: string | null;
  selectedStopId?: string | null;
  showAllRoutes?: boolean;
  showLiveVehicles?: boolean;
  liveVehicles?: LiveVehicle[];
  pickingMode?: 'origin' | 'destination' | null;
  originCoords?: { lat: number; lng: number; name: string } | null;
  destCoords?: { lat: number; lng: number; name: string } | null;
  onMapPointPicked?: (type: 'origin' | 'destination', lat: number, lng: number, name: string) => void;
  onCancelPickingMode?: () => void;
  onGpsRequest?: () => void;
  isLocatingGps?: boolean;
  onSelectStop?: (stop: Stop) => void;
  onSelectRoute?: (routeId: string) => void;
  className?: string;
}

export const TransitMap: React.FC<TransitMapProps> = ({
  journey,
  activeRouteId,
  selectedStopId,
  showAllRoutes = false,
  showLiveVehicles = false,
  liveVehicles = [],
  pickingMode = null,
  originCoords,
  destCoords,
  onMapPointPicked,
  onCancelPickingMode,
  onGpsRequest,
  isLocatingGps = false,
  onSelectStop,
  onSelectRoute,
  className = 'h-full w-full',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const [networkOverlayActive, setNetworkOverlayActive] = useState(showAllRoutes);

  const pickModeRef = useRef<'origin' | 'destination' | null>(pickingMode);
  pickModeRef.current = pickingMode;

  const onMapPointPickedRef = useRef(onMapPointPicked);
  onMapPointPickedRef.current = onMapPointPicked;

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Greater Colombo hub
    const map = L.map(mapContainerRef.current, {
      center: [6.9147, 79.885],
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
    });

    // Add standard zoom control at bottom-right
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // OpenStreetMap standard tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '© OpenStreetMap contributors',
    }).addTo(map);

    // Subtle attribution
    L.control
      .attribution({
        position: 'bottomright',
        prefix: '<span class="text-[10px] text-slate-400">Lanka Metro Transit GIS</span>',
      })
      .addTo(map);

    // Click handler for interactive location picking
    map.on('click', (e: L.LeafletMouseEvent) => {
      const mode = pickModeRef.current;
      if (mode && onMapPointPickedRef.current) {
        const { lat, lng } = e.latlng;
        const name = getNearestLocationName(lat, lng);
        onMapPointPickedRef.current(mode, lat, lng, name);
      }
    });

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    // Trigger invalidateSize to prevent Leaflet blank tile sizing bugs
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 600);

    const handleResize = () => map.invalidateSize();
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update cursor style when picking mode is enabled
  useEffect(() => {
    const container = mapContainerRef.current;
    if (container) {
      if (pickingMode) {
        container.style.cursor = 'crosshair';
      } else {
        container.style.cursor = '';
      }
    }
  }, [pickingMode]);

  // Main Render Layer Effect
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const bounds = L.latLngBounds([]);

    // 1. RENDER COMPLETE JOURNEY ROUTE IF ACTIVE
    if (journey) {
      journey.legs.forEach((leg, legIdx) => {
        const isLastLeg = legIdx === journey.legs.length - 1;

        // WALKING LEG
        if (leg.type === 'WALK' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          // Walking dotted path
          const walkPoly = L.polyline(leg.pathCoordinates, {
            color: '#0284c7',
            weight: 4,
            dashArray: '6, 8',
            opacity: 0.9,
            lineCap: 'round',
          }).addTo(layerGroup);

          walkPoly.bindTooltip(
            `<div class="font-sans text-[11px] font-medium">🚶 ${leg.instructions} (${leg.durationMin}m)</div>`,
            { sticky: true }
          );

          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }

        // METRO TRANSIT LEG
        if (leg.type === 'METRO' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const routeColor = leg.routeColor || '#059669';

          // Outer white casing for high-contrast visibility against roads & satellite
          L.polyline(leg.pathCoordinates, {
            color: '#FFFFFF',
            weight: 10,
            opacity: 0.95,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(layerGroup);

          // Inner route polyline
          const transitPoly = L.polyline(leg.pathCoordinates, {
            color: routeColor,
            weight: 6,
            opacity: 1,
            lineCap: 'round',
            lineJoin: 'round',
          }).addTo(layerGroup);

          transitPoly.bindTooltip(
            `<div class="font-sans p-0.5">
              <div class="font-extrabold text-xs text-slate-900 flex items-center gap-1.5">
                <span class="px-1.5 py-0.2 rounded text-[10px] text-white" style="background:${routeColor}">
                  ${leg.routePublicCode}
                </span>
                <span>Metro Express</span>
              </div>
              <div class="text-[11px] text-slate-600 mt-0.5">Towards ${leg.destination.name}</div>
              <div class="text-[10px] text-emerald-700 font-semibold mt-0.5">${leg.durationMin} min transit ride</div>
            </div>`,
            { sticky: true }
          );

          leg.pathCoordinates.forEach((c) => bounds.extend(c));

          // Boarding Station Marker
          if (leg.origin.lat && leg.origin.lng) {
            const boardIcon = L.divIcon({
              className: 'custom-board-icon',
              html: `
                <div style="background-color:${routeColor}; width:28px; height:28px; border-radius:50%; border:3px solid white; box-shadow:0 3px 10px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:13px; font-weight:bold;">
                  🚌
                </div>
              `,
              iconSize: [28, 28],
              iconAnchor: [14, 14],
            });

            const boardMarker = L.marker([leg.origin.lat, leg.origin.lng], { icon: boardIcon }).addTo(layerGroup);
            boardMarker.bindPopup(`
              <div class="p-1 font-sans">
                <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Board Here</div>
                <div class="font-bold text-xs text-slate-900 mt-0.5">${leg.origin.name}</div>
                <div class="text-[11px] text-slate-600 mt-1">Board <span class="font-bold">${leg.routePublicCode}</span> towards ${leg.destination.name}</div>
                <div class="text-[10px] text-slate-400 mt-1">Departs ${leg.departureTime}</div>
              </div>
            `);
          }

          // Alighting Station Marker
          if (leg.destination.lat && leg.destination.lng) {
            const alightIcon = L.divIcon({
              className: 'custom-alight-icon',
              html: `
                <div style="background-color:#0f172a; width:26px; height:26px; border-radius:50%; border:2.5px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:12px;">
                  🏁
                </div>
              `,
              iconSize: [26, 26],
              iconAnchor: [13, 13],
            });

            const alightMarker = L.marker([leg.destination.lat, leg.destination.lng], { icon: alightIcon }).addTo(layerGroup);
            alightMarker.bindPopup(`
              <div class="p-1 font-sans">
                <div class="text-[10px] font-bold uppercase tracking-wider text-slate-600">Alight Stop</div>
                <div class="font-bold text-xs text-slate-900 mt-0.5">${leg.destination.name}</div>
                <div class="text-[11px] text-slate-600 mt-1">Exit Metro · Arrival ~${leg.arrivalTime}</div>
              </div>
            `);
          }

          // Intermediate Stops along the Metro leg
          if (leg.intermediateStops && leg.intermediateStops.length > 0) {
            leg.intermediateStops.forEach((st, idx) => {
              if (st.lat && st.lng) {
                const stopMarker = L.circleMarker([st.lat, st.lng], {
                  radius: 5,
                  fillColor: '#FFFFFF',
                  color: routeColor,
                  weight: 2.5,
                  fillOpacity: 1,
                }).addTo(layerGroup);

                stopMarker.bindTooltip(`${idx + 1}. ${st.name}`, { sticky: true });
                bounds.extend([st.lat, st.lng]);
              }
            });
          }

          // Simulated Live bus on this Metro corridor
          if (leg.pathCoordinates.length > 3) {
            const midCoord = leg.pathCoordinates[Math.floor(leg.pathCoordinates.length / 2)];
            const busPulseIcon = L.divIcon({
              className: 'custom-live-bus',
              html: `
                <div style="position:relative; display:flex; align-items:center; justify-content:center;">
                  <div style="position:absolute; width:36px; height:36px; border-radius:50%; background:${routeColor}; opacity:0.25;" class="pulse-circle"></div>
                  <div style="background-color:${routeColor}; width:30px; height:30px; border-radius:50%; border:2.5px solid white; box-shadow:0 4px 12px rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; position:relative; z-index:2;">
                    🚍
                  </div>
                </div>
              `,
              iconSize: [36, 36],
              iconAnchor: [18, 18],
            });

            const liveBusMarker = L.marker(midCoord, { icon: busPulseIcon }).addTo(layerGroup);
            liveBusMarker.bindPopup(`
              <div class="p-1 font-sans">
                <div class="flex items-center gap-1.5 font-bold text-slate-900 text-xs">
                  <span class="px-1.5 py-0.5 rounded text-[10px] text-white" style="background:${routeColor}">
                    ${leg.routePublicCode}
                  </span>
                  <span>Bus #WP-NB-4412</span>
                </div>
                <div class="text-[11px] text-slate-600 mt-1">Live Speed: 28 km/h • Moderate load</div>
                <div class="text-[10px] text-emerald-700 font-semibold mt-0.5">🟢 On Time · Approaching next halt</div>
              </div>
            `);
          }
        }

        // DRIVING LEG
        if (leg.type === 'DRIVE' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          L.polyline(leg.pathCoordinates, {
            color: '#FFFFFF',
            weight: 10,
            opacity: 0.95,
          }).addTo(layerGroup);

          const drivePoly = L.polyline(leg.pathCoordinates, {
            color: '#D97706',
            weight: 6,
            opacity: 0.95,
          }).addTo(layerGroup);

          drivePoly.bindTooltip(`🚗 Driving Route (${leg.distanceKm} km • ${leg.durationMin}m)`, { sticky: true });
          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }
      });
    }

    // 2. RENDER DRAGGABLE ORIGIN (PIN A) & DESTINATION (PIN B)
    const effectiveOrigin = originCoords || (journey?.legs[0]?.origin ? {
      lat: journey.legs[0].origin.lat || 6.9015,
      lng: journey.legs[0].origin.lng || 79.8608,
      name: journey.legs[0].origin.name,
    } : null);

    const effectiveDest = destCoords || (journey?.legs[journey.legs.length - 1]?.destination ? {
      lat: journey.legs[journey.legs.length - 1].destination.lat || 6.9334,
      lng: journey.legs[journey.legs.length - 1].destination.lng || 79.8438,
      name: journey.legs[journey.legs.length - 1].destination.name,
    } : null);

    // Draggable Start/Pick-up Pin (A)
    if (effectiveOrigin?.lat && effectiveOrigin.lng) {
      const startIcon = L.divIcon({
        className: 'custom-pin-start',
        html: `
          <div style="position:relative; display:flex; align-items:center; justify-content:center;">
            <div style="background-color:#059669; width:36px; height:36px; border-radius:50%; border:3px solid white; box-shadow:0 4px 12px rgba(5,150,105,0.4); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:900; cursor:grab; position:relative; z-index:2;">
              A
              <div style="position:absolute; bottom:-7px; left:13px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:7px solid #059669;"></div>
            </div>
          </div>
        `,
        iconSize: [36, 42],
        iconAnchor: [18, 40],
      });

      const startMarker = L.marker([effectiveOrigin.lat, effectiveOrigin.lng], {
        icon: startIcon,
        draggable: true,
        title: 'Pick-up point (A) - Drag to adjust location',
      }).addTo(layerGroup);

      startMarker.bindPopup(`
        <div class="p-1 font-sans">
          <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Pick-up Location (A)</div>
          <div class="font-bold text-xs text-slate-900 mt-0.5">${effectiveOrigin.name}</div>
          <div class="text-[10px] text-slate-500 mt-1 font-mono">${effectiveOrigin.lat.toFixed(4)}, ${effectiveOrigin.lng.toFixed(4)}</div>
          <div class="text-[10px] text-emerald-800 font-semibold mt-1">💡 Drag pin anywhere on map to reposition</div>
        </div>
      `);

      startMarker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        const name = getNearestLocationName(lat, lng);
        if (onMapPointPickedRef.current) {
          onMapPointPickedRef.current('origin', lat, lng, name);
        }
      });

      bounds.extend([effectiveOrigin.lat, effectiveOrigin.lng]);
    }

    // Draggable Drop-off/Destination Pin (B)
    if (effectiveDest?.lat && effectiveDest.lng) {
      const endIcon = L.divIcon({
        className: 'custom-pin-end',
        html: `
          <div style="position:relative; display:flex; align-items:center; justify-content:center;">
            <div style="background-color:#E11D48; width:36px; height:36px; border-radius:50%; border:3px solid white; box-shadow:0 4px 12px rgba(225,29,72,0.4); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; font-weight:900; cursor:grab; position:relative; z-index:2;">
              B
              <div style="position:absolute; bottom:-7px; left:13px; width:0; height:0; border-left:5px solid transparent; border-right:5px solid transparent; border-top:7px solid #E11D48;"></div>
            </div>
          </div>
        `,
        iconSize: [36, 42],
        iconAnchor: [18, 40],
      });

      const endMarker = L.marker([effectiveDest.lat, effectiveDest.lng], {
        icon: endIcon,
        draggable: true,
        title: 'Drop-off point (B) - Drag to adjust location',
      }).addTo(layerGroup);

      endMarker.bindPopup(`
        <div class="p-1 font-sans">
          <div class="text-[10px] font-bold uppercase tracking-wider text-rose-700">Drop-off Location (B)</div>
          <div class="font-bold text-xs text-slate-900 mt-0.5">${effectiveDest.name}</div>
          <div class="text-[10px] text-slate-500 mt-1 font-mono">${effectiveDest.lat.toFixed(4)}, ${effectiveDest.lng.toFixed(4)}</div>
          <div class="text-[10px] text-rose-800 font-semibold mt-1">💡 Drag pin anywhere on map to reposition</div>
        </div>
      `);

      endMarker.on('dragend', (e) => {
        const { lat, lng } = e.target.getLatLng();
        const name = getNearestLocationName(lat, lng);
        if (onMapPointPickedRef.current) {
          onMapPointPickedRef.current('destination', lat, lng, name);
        }
      });

      bounds.extend([effectiveDest.lat, effectiveDest.lng]);
    }

    // 3. RENDER ALL CORRIDORS IF OVERLAY TOGGLED OR ACTIVE ROUTE SPECIFIED
    const showCorridors = activeRouteId || networkOverlayActive;
    if (showCorridors) {
      const routesToDraw = activeRouteId
        ? SEED_ROUTES.filter((r) => r.id === activeRouteId)
        : SEED_ROUTES;

      routesToDraw.forEach((route) => {
        const rStops = SEED_ROUTE_STOPS.filter(
          (rs) => rs.routeId === route.id && rs.directionId === 0
        ).sort((a, b) => a.stopSequence - b.stopSequence);

        const coords: Array<[number, number]> = [];
        rStops.forEach((rs) => {
          const st = SEED_STOPS.find((s) => s.id === rs.stopId);
          if (st && st.lat !== null && st.lng !== null) {
            coords.push([st.lat, st.lng]);
            bounds.extend([st.lat, st.lng]);

            // Draw Stop Marker
            const isSelected = selectedStopId === st.id;
            const stopMarker = L.circleMarker([st.lat, st.lng], {
              radius: isSelected ? 8 : 4.5,
              fillColor: isSelected ? '#F59E0B' : '#FFFFFF',
              color: route.color,
              weight: isSelected ? 3.5 : 2,
              fillOpacity: 1,
            }).addTo(layerGroup);

            stopMarker.bindPopup(`
              <div class="p-1 min-w-[170px] font-sans">
                <div class="font-bold text-slate-900 text-xs">${st.nameEn}</div>
                <div class="text-[10px] text-slate-500">${st.nameSi || ''}</div>
                <div class="mt-1 flex items-center gap-1.5">
                  <span class="px-2 py-0.5 rounded text-[10px] font-extrabold text-white" style="background-color: ${route.color}">
                    ${route.publicCode}
                  </span>
                  <span class="text-[10px] text-slate-400">Metro Stop</span>
                </div>
                <div class="mt-2 flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
                  <button id="quick-origin-${st.id}" class="px-2 py-0.5 rounded bg-emerald-100 hover:bg-emerald-200 text-emerald-800 text-[10px] font-bold">
                    Pick-up (A)
                  </button>
                  <button id="quick-dest-${st.id}" class="px-2 py-0.5 rounded bg-rose-100 hover:bg-rose-200 text-rose-800 text-[10px] font-bold">
                    Drop-off (B)
                  </button>
                </div>
              </div>
            `);

            stopMarker.on('popupopen', () => {
              const oBtn = document.getElementById(`quick-origin-${st.id}`);
              const dBtn = document.getElementById(`quick-dest-${st.id}`);
              if (oBtn && onMapPointPickedRef.current) {
                oBtn.onclick = () => onMapPointPickedRef.current!('origin', st.lat!, st.lng!, st.nameEn);
              }
              if (dBtn && onMapPointPickedRef.current) {
                dBtn.onclick = () => onMapPointPickedRef.current!('destination', st.lat!, st.lng!, st.nameEn);
              }
            });

            stopMarker.on('click', () => {
              if (onSelectStop) onSelectStop(st);
            });
          }
        });

        if (coords.length > 1) {
          const poly = L.polyline(coords, {
            color: route.color,
            weight: activeRouteId === route.id ? 7 : 3.5,
            opacity: activeRouteId && activeRouteId !== route.id ? 0.35 : 0.75,
          }).addTo(layerGroup);

          poly.bindTooltip(`Metro ${route.publicCode}: ${route.nameEn}`, {
            sticky: true,
            className: 'text-xs font-semibold',
          });

          poly.on('click', () => {
            if (onSelectRoute) onSelectRoute(route.id);
          });
        }
      });
    }

    // 4. RENDER LIVE VEHICLES FLEET IF REQUESTED
    if (showLiveVehicles && liveVehicles.length > 0) {
      liveVehicles.forEach((veh) => {
        if (!veh.currentLat || !veh.currentLng) return;

        const busIcon = L.divIcon({
          className: 'custom-bus-marker',
          html: `
            <div style="background-color:${veh.routeColor}; width:30px; height:30px; border-radius:50%; border:2px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:13px; position:relative;">
              🚌
              <div style="position:absolute; bottom:-2px; right:-2px; background:#10B981; width:8px; height:8px; border-radius:50%; border:1.5px solid white;"></div>
            </div>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        const vMarker = L.marker([veh.currentLat, veh.currentLng], { icon: busIcon }).addTo(layerGroup);
        vMarker.bindPopup(`
          <div class="p-1 min-w-[160px] font-sans">
            <div class="flex items-center gap-1.5 font-bold text-slate-800 text-xs">
              <span class="px-1.5 py-0.5 rounded text-[10px] text-white" style="background-color:${veh.routeColor}">
                ${veh.routeCode}
              </span>
              <span>${veh.vehicleNumber}</span>
            </div>
            <div class="text-[11px] text-slate-600 mt-1">${veh.headsign}</div>
            <div class="text-[11px] text-slate-500 mt-0.5">Next Stop: <strong class="text-slate-800">${veh.nextStopName}</strong></div>
            <div class="text-[11px] text-slate-500">Speed: ${veh.speedKmh} km/h • ${veh.delayMinutes <= 0 ? '<span class="text-emerald-600 font-bold">On time</span>' : `<span class="text-amber-600 font-bold">+${veh.delayMinutes}m</span>`}</div>
          </div>
        `);
      });
    }

    // AUTO-FIT BOUNDS SO ROUTE IS IMMEDIATELY VISIBLE
    if (bounds.isValid() && !pickingMode) {
      map.fitBounds(bounds, {
        padding: [45, 45],
        maxZoom: 15,
        animate: true,
      });
    }
  }, [
    journey,
    activeRouteId,
    selectedStopId,
    networkOverlayActive,
    showLiveVehicles,
    liveVehicles,
    originCoords?.lat,
    originCoords?.lng,
    destCoords?.lat,
    destCoords?.lng,
    pickingMode,
  ]);

  const handleResetToRoute = () => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (journey && journey.legs.length > 0) {
      const b = L.latLngBounds([]);
      journey.legs.forEach((l) => {
        if (l.pathCoordinates) l.pathCoordinates.forEach((c) => b.extend(c));
      });
      if (b.isValid()) {
        map.fitBounds(b, { padding: [45, 45], maxZoom: 15, animate: true });
        return;
      }
    }

    map.setView([6.9147, 79.885], 12);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Interactive Map Canvas */}
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* Floating Mode Banner when Picking Location on Map */}
      {pickingMode && (
        <div className="absolute top-3 left-3 right-3 sm:left-1/2 sm:-translate-x-1/2 sm:max-w-md z-[1000] animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="bg-slate-900/95 text-white backdrop-blur-md px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5">
              <span className={`w-3.5 h-3.5 rounded-full animate-ping ${pickingMode === 'origin' ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
              <div>
                <div className="font-extrabold text-sm">
                  {pickingMode === 'origin' ? 'Select Pick-up Point (A)' : 'Select Drop-off Point (B)'}
                </div>
                <div className="text-[11px] text-slate-300">Click anywhere on the map to set location</div>
              </div>
            </div>
            {onCancelPickingMode && (
              <button
                onClick={onCancelPickingMode}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Done</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Route Summary Overlay on Map when Journey is active */}
      {journey && (
        <div className="absolute top-3 left-3 z-[990] max-w-xs sm:max-w-sm pointer-events-auto">
          <div className="bg-white/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-lg border border-slate-200/90 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="px-2 py-0.5 rounded font-extrabold text-[11px] text-white shadow-2xs"
                  style={{
                    backgroundColor:
                      journey.mode === 'DRIVING'
                        ? '#D97706'
                        : journey.legs.find((l) => l.type === 'METRO')?.routeColor || '#006a4e',
                  }}
                >
                  {journey.mode === 'DRIVING' ? 'CAR' : journey.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'METRO'}
                </span>
                <span className="font-extrabold text-slate-900 text-sm">
                  {formatDuration(journey.totalDurationMin)}
                </span>
                <span className="text-slate-400 text-[11px]">
                  ({journey.departureTime} → {journey.arrivalTime})
                </span>
              </div>
              <span className="font-black text-slate-900 text-xs">
                {journey.mode === 'DRIVING' ? `Rs. ${journey.fuelCost?.amount}` : `Rs. ${journey.fare.amount || 180}`}
              </span>
            </div>

            {/* Micro Route Flow */}
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600 font-medium overflow-x-auto no-scrollbar">
              <span className="inline-flex items-center gap-1 text-emerald-700 font-bold shrink-0">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                <span>Pin A</span>
              </span>
              <span className="text-slate-300">➔</span>
              {journey.mode !== 'DRIVING' && (
                <>
                  <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 shrink-0 text-[10px]">
                    Walk {journey.walkingDurationMin}m
                  </span>
                  <span className="text-slate-300">➔</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold shrink-0 text-[10px]">
                    🚌 {journey.legs.find((l) => l.type === 'METRO')?.routePublicCode || 'Metro'} ({journey.transitDurationMin}m)
                  </span>
                  <span className="text-slate-300">➔</span>
                </>
              )}
              <span className="inline-flex items-center gap-1 text-rose-700 font-bold shrink-0">
                <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                <span>Pin B</span>
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Map Utility Action Bar */}
      <div className="absolute top-3 right-3 z-[990] flex flex-col gap-2">
        {/* GPS Current Location Button */}
        {onGpsRequest && (
          <button
            onClick={onGpsRequest}
            disabled={isLocatingGps}
            className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
              isLocatingGps
                ? 'bg-blue-600 text-white border-blue-500 animate-pulse'
                : 'bg-white/95 hover:bg-white text-slate-700 hover:text-blue-600 border-slate-200'
            }`}
            title="Locate me using GPS"
          >
            <Navigation className={`w-4 h-4 ${isLocatingGps ? 'animate-spin' : ''}`} />
          </button>
        )}

        {/* Pick Origin Pin on Map */}
        <button
          onClick={() =>
            onMapPointPickedRef.current &&
            onMapPointPickedRef.current('origin', 6.9015, 79.8608, 'Select Pick-up (A)')
          }
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            pickingMode === 'origin'
              ? 'bg-emerald-600 text-white border-emerald-500 ring-2 ring-emerald-400/40'
              : 'bg-white/95 hover:bg-white text-emerald-700 border-slate-200'
          }`}
          title="Pick Pick-up point (A) on map"
        >
          <MapPin className="w-4 h-4" />
        </button>

        {/* Pick Destination Pin on Map */}
        <button
          onClick={() =>
            onMapPointPickedRef.current &&
            onMapPointPickedRef.current('destination', 6.9334, 79.8438, 'Select Drop-off (B)')
          }
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            pickingMode === 'destination'
              ? 'bg-rose-600 text-white border-rose-500 ring-2 ring-rose-400/40'
              : 'bg-white/95 hover:bg-white text-rose-700 border-slate-200'
          }`}
          title="Pick Drop-off point (B) on map"
        >
          <Compass className="w-4 h-4" />
        </button>

        {/* Reset / Fit Route Button */}
        <button
          onClick={handleResetToRoute}
          className="p-2.5 rounded-xl bg-white/95 hover:bg-white text-slate-700 hover:text-slate-900 shadow-md backdrop-blur-xs border border-slate-200 transition-all active:scale-95 flex items-center justify-center"
          title="Fit full route in viewport"
        >
          <Crosshair className="w-4 h-4" />
        </button>

        {/* Toggle All Corridors Overlay */}
        <button
          onClick={() => setNetworkOverlayActive(!networkOverlayActive)}
          className={`p-2.5 rounded-xl shadow-md backdrop-blur-xs border transition-all active:scale-95 flex items-center justify-center ${
            networkOverlayActive
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-white/95 hover:bg-white text-slate-600 border-slate-200'
          }`}
          title="Toggle 7 Metro Corridors Network Overlay"
        >
          <Layers className="w-4 h-4" />
        </button>
      </div>

      {/* Dragging hint at bottom-left */}
      <div className="absolute bottom-2 left-2 z-[990] bg-slate-900/80 text-white backdrop-blur-xs px-2.5 py-1 rounded-lg shadow-xs text-[10px] pointer-events-none hidden sm:flex items-center gap-1.5">
        <span>📍 Drag Pin A or Pin B anywhere on map to adjust locations</span>
      </div>
    </div>
  );
};
