/**
 * Lanka Metro Transit (LMT) Journey Planner - Types
 */

export type ConfidenceLevel =
  | 'OFFICIAL_LIVE'
  | 'OFFICIAL_STATIC'
  | 'OFFICIAL_DOCUMENT'
  | 'HIGH'
  | 'MEDIUM'
  | 'LOW'
  | 'UNVERIFIED';

export type FareStatus = 'VERIFIED' | 'ESTIMATED' | 'UNKNOWN' | 'UNAVAILABLE';
export type TransitDataStatus = 'LIVE' | 'SCHEDULED' | 'ESTIMATED' | 'UNAVAILABLE';

export interface Route {
  id: string; // e.g. lmt_cm01
  publicCode: string; // e.g. CM01
  nameEn: string;
  nameSi: string;
  nameTa: string;
  corridor: string;
  description: string;
  color: string;
  textColor: string;
  distanceKm: number;
  estimatedDurationMinutes: number;
  isCircular: boolean;
  status: 'ACTIVE' | 'SUPERSEDED' | 'INVALID';
  source: string;
  sourceUrl?: string;
  sourceUpdatedAt: string;
  dataConflictWarning?: string;
}

export interface Stop {
  id: string;
  externalStopId?: string;
  nameEn: string;
  nameSi: string;
  nameTa: string;
  aliases: string[];
  lat: number | null;
  lng: number | null;
  locationType: 'STOP' | 'STATION' | 'TERMINAL';
  wheelchairAccessible: boolean;
  status: 'ACTIVE' | 'NEEDS_VERIFICATION' | 'INACTIVE';
  confidence: ConfidenceLevel;
  source: string;
  sourceUrl?: string;
  verifiedAt?: string;
  verifiedBy?: string;
}

export interface RouteStop {
  routeId: string;
  stopId: string;
  directionId: 0 | 1; // 0: Outbound/Clockwise, 1: Inbound/Counter-clockwise
  stopSequence: number;
  distanceFromStartKm?: number;
  isTimingPoint?: boolean;
}

export interface TripSchedule {
  tripId: string;
  routeId: string;
  directionId: 0 | 1;
  headsign: string;
  departureTimes: string[]; // HH:MM in 24hr format
  frequencyMinutes: number;
}

export interface FareRule {
  id: string;
  routeId: string;
  fromStopId: string;
  toStopId: string;
  amount: number | null;
  currency: string;
  fareType: 'STANDARD_METRO' | 'STUDENT' | 'PASS';
  status: FareStatus;
  source: string;
  effectiveFrom?: string;
  verifiedAt?: string;
  notes?: string;
}

export interface FuelPrice {
  fuelType: 'Petrol 92' | 'Petrol 95' | 'Auto Diesel' | 'Super Diesel';
  pricePerLitre: number;
  currency: 'LKR';
  effectiveDate: string;
  source: string;
}

export interface VehicleProfile {
  id: string;
  name: string;
  fuelType: 'Petrol 92' | 'Petrol 95' | 'Auto Diesel' | 'Super Diesel';
  efficiencyKmPerLitre: number;
  iconName: string;
}

export interface JourneyLeg {
  id: string;
  type: 'WALK' | 'METRO' | 'DRIVE';
  origin: {
    name: string;
    lat?: number | null;
    lng?: number | null;
  };
  destination: {
    name: string;
    lat?: number | null;
    lng?: number | null;
  };
  routeId?: string;
  routePublicCode?: string;
  routeColor?: string;
  directionHeadsign?: string;
  departureTime: string;
  arrivalTime: string;
  durationMin: number;
  distanceKm: number;
  intermediateStops?: Array<{
    id: string;
    name: string;
    lat?: number | null;
    lng?: number | null;
  }>;
  pathCoordinates?: Array<[number, number]>;
  instructions: string;
  status: TransitDataStatus;
  source: string;
  isCircular?: boolean;
}

export interface Journey {
  id: string;
  mode: 'METRO_RECOMMENDED' | 'METRO_ALTERNATIVE' | 'DRIVING';
  title: string;
  departureTime: string;
  arrivalTime: string;
  totalDurationMin: number;
  walkingDurationMin: number;
  waitingDurationMin: number;
  transitDurationMin: number;
  transferCount: number;
  distanceKm: number;
  fare: {
    amount: number | null;
    currency: string;
    status: FareStatus;
    source: string;
  };
  fuelCost?: {
    amount: number;
    litres: number;
    vehicleType: string;
    pricePerLitre: number;
  };
  legs: JourneyLeg[];
  dataStatus: TransitDataStatus;
  dataFreshnessText: string;
  carbonSavedKg?: number;
}

export interface LiveVehicle {
  id: string;
  vehicleNumber: string;
  routeId: string;
  routeCode: string;
  routeColor: string;
  headsign: string;
  directionId: 0 | 1;
  currentLat: number;
  currentLng: number;
  bearing: number;
  speedKmh: number;
  nextStopName: string;
  delayMinutes: number;
  occupancyStatus: 'EMPTY' | 'MANY_SEATS_AVAILABLE' | 'FEW_SEATS_AVAILABLE' | 'STANDING_ROOM_ONLY';
  lastSeenSecondsAgo: number;
  status: 'LIVE' | 'RECENT';
}

export interface ServiceAlert {
  id: string;
  routeId?: string;
  routeCode?: string;
  title: string;
  description: string;
  severity: 'INFO' | 'WARNING' | 'ALERT';
  active: boolean;
  startTime: string;
  endTime?: string;
  source: string;
}

export interface DataConflict {
  id: string;
  entityType: 'ROUTE' | 'STOP' | 'FARE';
  entityId: string;
  title: string;
  sourceA: { name: string; value: string; date: string };
  sourceB: { name: string; value: string; date: string };
  status: 'NEEDS_VERIFICATION' | 'RESOLVED';
  resolutionNotes?: string;
}

export interface DataReport {
  id: string;
  stopId?: string;
  routeId?: string;
  reportType: 'WRONG_STOP' | 'WRONG_LOCATION' | 'WRONG_ROUTE' | 'WRONG_FARE' | 'BUS_NOT_HERE' | 'OTHER';
  description: string;
  submittedAt: string;
  status: 'PENDING' | 'VERIFIED' | 'DISMISSED';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue: string;
  newValue: string;
}

export interface SavedPlace {
  id: string;
  name: string;
  type: 'HOME' | 'WORK' | 'UNIVERSITY' | 'CUSTOM';
  address: string;
  lat: number;
  lng: number;
}
