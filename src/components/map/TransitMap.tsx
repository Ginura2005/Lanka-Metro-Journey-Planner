/**
 * Lanka Metro Transit Map Component
 * Built with Leaflet, customized for Colombo transit geography.
 * Supports journey rendering, full network view, live vehicle tracking, and stop inspection.
 */

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Journey, Route, Stop, LiveVehicle } from '../../types/transit';
import { SEED_ROUTES, SEED_STOPS, SEED_ROUTE_STOPS } from '../../data/seedTransitData';

interface TransitMapProps {
  journey?: Journey | null;
  activeRouteId?: string | null;
  selectedStopId?: string | null;
  showAllRoutes?: boolean;
  showLiveVehicles?: boolean;
  liveVehicles?: LiveVehicle[];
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
  onSelectStop,
  onSelectRoute,
  className = 'h-full w-full',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Center on Colombo
    const map = L.map(mapContainerRef.current, {
      center: [6.9147, 79.885],
      zoom: 12,
      zoomControl: true,
      attributionControl: false,
    });

    // Clean OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    // Custom attribution
    L.control
      .attribution({
        position: 'bottomright',
        prefix: '<span>© OpenStreetMap • Lanka Metro Transit</span>',
      })
      .addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Layers when props change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();
    const bounds = L.latLngBounds([]);

    // 1. If Journey is provided, draw the Journey path
    if (journey) {
      journey.legs.forEach((leg) => {
        // Walking Leg
        if (leg.type === 'WALK' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const poly = L.polyline(leg.pathCoordinates, {
            color: '#64748B',
            weight: 4,
            dashArray: '6, 8',
            opacity: 0.85,
          }).addTo(layerGroup);
          poly.bindTooltip(`${leg.instructions} (${leg.durationMin}m)`, { sticky: true });
          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }

        // Metro Transit Leg
        if (leg.type === 'METRO' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const color = leg.routeColor || '#2563EB';
          const poly = L.polyline(leg.pathCoordinates, {
            color,
            weight: 6,
            opacity: 0.95,
          }).addTo(layerGroup);

          poly.bindTooltip(`Metro ${leg.routePublicCode} • ${leg.directionHeadsign}`, {
            sticky: true,
            className: 'font-semibold text-xs',
          });

          leg.pathCoordinates.forEach((c) => bounds.extend(c));

          // Draw stop points along the Metro leg
          if (leg.intermediateStops) {
            leg.intermediateStops.forEach((st, idx) => {
              if (st.lat && st.lng) {
                const marker = L.circleMarker([st.lat, st.lng], {
                  radius: 5,
                  fillColor: '#FFFFFF',
                  color: color,
                  weight: 3,
                  fillOpacity: 1,
                }).addTo(layerGroup);
                marker.bindPopup(`
                  <div class="p-1">
                    <div class="text-xs font-bold text-slate-800">${st.name}</div>
                    <div class="text-[10px] text-slate-500">Stop #${idx + 1} on ${leg.routePublicCode}</div>
                  </div>
                `);
              }
            });
          }
        }

        // Driving Leg
        if (leg.type === 'DRIVE' && leg.pathCoordinates && leg.pathCoordinates.length > 0) {
          const poly = L.polyline(leg.pathCoordinates, {
            color: '#D97706',
            weight: 6,
            opacity: 0.9,
          }).addTo(layerGroup);
          poly.bindTooltip(`Driving Route (${leg.distanceKm} km • ${leg.durationMin}m)`, {
            sticky: true,
          });
          leg.pathCoordinates.forEach((c) => bounds.extend(c));
        }
      });

      // Add Start & End Markers
      const firstLeg = journey.legs[0];
      const lastLeg = journey.legs[journey.legs.length - 1];

      if (firstLeg?.origin.lat && firstLeg.origin.lng) {
        const startIcon = L.divIcon({
          className: 'custom-pin-start',
          html: `<div style="background-color:#10B981; width:28px; height:28px; border-radius:50%; border:3px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:12px; font-weight:bold;">A</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([firstLeg.origin.lat, firstLeg.origin.lng], { icon: startIcon })
          .addTo(layerGroup)
          .bindPopup(`<b>Start</b><br/>${firstLeg.origin.name}`);
        bounds.extend([firstLeg.origin.lat, firstLeg.origin.lng]);
      }

      if (lastLeg?.destination.lat && lastLeg.destination.lng) {
        const endIcon = L.divIcon({
          className: 'custom-pin-end',
          html: `<div style="background-color:#EF4444; width:28px; height:28px; border-radius:50%; border:3px solid white; box-shadow:0 2px 6px rgba(0,0,0,0.3); display:flex; align-items:center; justify-content:center; color:white; font-size:12px; font-weight:bold;">B</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([lastLeg.destination.lat, lastLeg.destination.lng], { icon: endIcon })
          .addTo(layerGroup)
          .bindPopup(`<b>Destination</b><br/>${lastLeg.destination.name}`);
        bounds.extend([lastLeg.destination.lat, lastLeg.destination.lng]);
      }

      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
      }
      return;
    }

    // 2. If viewing single Route or All Routes
    const routesToDisplay = activeRouteId
      ? SEED_ROUTES.filter((r) => r.id === activeRouteId)
      : showAllRoutes
      ? SEED_ROUTES
      : [];

    routesToDisplay.forEach((route) => {
      const routeStops = SEED_ROUTE_STOPS.filter(
        (rs) => rs.routeId === route.id && rs.directionId === 0
      ).sort((a, b) => a.stopSequence - b.stopSequence);

      const pathCoords: Array<[number, number]> = [];

      routeStops.forEach((rs) => {
        const stop = SEED_STOPS.find((s) => s.id === rs.stopId);
        if (stop && stop.lat !== null && stop.lng !== null) {
          pathCoords.push([stop.lat, stop.lng]);
          bounds.extend([stop.lat, stop.lng]);

          // Draw Stop Marker
          const isSelected = selectedStopId === stop.id;
          const stopMarker = L.circleMarker([stop.lat, stop.lng], {
            radius: isSelected ? 9 : 5,
            fillColor: isSelected ? '#F59E0B' : '#FFFFFF',
            color: route.color,
            weight: isSelected ? 4 : 2.5,
            fillOpacity: 1,
          }).addTo(layerGroup);

          stopMarker.bindPopup(`
            <div class="p-1 min-w-[160px]">
              <div class="font-bold text-slate-900 text-sm">${stop.nameEn}</div>
              <div class="text-[11px] text-slate-500">${stop.nameSi || ''}</div>
              <div class="mt-2 inline-block px-2 py-0.5 rounded text-[10px] font-semibold text-white" style="background-color: ${route.color}">
                ${route.publicCode}
              </div>
              <div class="mt-1 text-[10px] text-slate-400">
                Confidence: <span class="font-medium text-emerald-600">${stop.confidence}</span>
              </div>
            </div>
          `);

          stopMarker.on('click', () => {
            if (onSelectStop) onSelectStop(stop);
          });
        }
      });

      if (pathCoords.length > 1) {
        const polyline = L.polyline(pathCoords, {
          color: route.color,
          weight: activeRouteId === route.id ? 7 : 4,
          opacity: activeRouteId && activeRouteId !== route.id ? 0.35 : 0.85,
        }).addTo(layerGroup);

        polyline.bindTooltip(`Metro ${route.publicCode}: ${route.nameEn}`, {
          sticky: true,
          className: 'text-xs font-semibold',
        });

        polyline.on('click', () => {
          if (onSelectRoute) onSelectRoute(route.id);
        });
      }
    });

    // 3. Render Live Vehicles if enabled
    if (showLiveVehicles && liveVehicles.length > 0) {
      liveVehicles.forEach((veh) => {
        if (!veh.currentLat || !veh.currentLng) return;

        const busIcon = L.divIcon({
          className: 'custom-bus-marker',
          html: `
            <div style="background-color:${veh.routeColor}; width:32px; height:32px; border-radius:50%; border:2.5px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.35); display:flex; align-items:center; justify-content:center; color:white; font-size:14px; position:relative;">
              🚌
              <div style="position:absolute; bottom:-3px; right:-3px; background:#10B981; width:9px; height:9px; border-radius:50%; border:1.5px solid white;"></div>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const vMarker = L.marker([veh.currentLat, veh.currentLng], { icon: busIcon }).addTo(
          layerGroup
        );

        vMarker.bindPopup(`
          <div class="p-1 min-w-[170px]">
            <div class="flex items-center gap-1.5 font-bold text-slate-800">
              <span class="px-1.5 py-0.5 rounded text-[11px] text-white" style="background-color:${veh.routeColor}">
                ${veh.routeCode}
              </span>
              <span>${veh.vehicleNumber}</span>
            </div>
            <div class="text-xs text-slate-600 mt-1 font-medium">${veh.headsign}</div>
            <div class="text-[11px] text-slate-500 mt-1">Next: <span class="text-slate-800 font-semibold">${veh.nextStopName}</span></div>
            <div class="text-[11px] text-slate-500">Speed: ${veh.speedKmh} km/h • ${veh.delayMinutes <= 0 ? '<span class="text-emerald-600 font-medium">On time</span>' : `<span class="text-amber-600 font-medium">+${veh.delayMinutes}m delay</span>`}</div>
            <div class="text-[10px] text-slate-400 mt-1">Live • ${veh.lastSeenSecondsAgo}s ago</div>
          </div>
        `);
      });
    }

    // Auto fit bounds when appropriate
    if (bounds.isValid() && (activeRouteId || journey)) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    }
  }, [
    journey,
    activeRouteId,
    selectedStopId,
    showAllRoutes,
    showLiveVehicles,
    liveVehicles,
    onSelectStop,
    onSelectRoute,
  ]);

  return <div ref={mapContainerRef} className={className} />;
};
