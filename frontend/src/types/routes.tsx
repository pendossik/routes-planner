import type { Coords } from "./coords";

export type RouteSegment = {
  type: string;
  coordinates: [number, number][];
  color: string;
  isDashed: boolean;
}

export type RouteTimelineBlock = {
  type: 'walk' | 'wait' | 'transit';
  minutes: number;
  color: string;
  routeNames?: string;
};

export type ParsedRoute = {
  id: string | number;
  segments: RouteSegment[];
  duration: number;
  transfers: number;
  arrivalTime: string | null;
  departureTime: string | null;
  primaryColor: string;
  timeline: RouteTimelineBlock[];
}

export type FavoriteRoute = {
  id: string;
  startCoords: Coords;
  finishCoords: Coords;
  startAddress: string;
  finishAddress: string;
  title: string;
  savedRoutes: ParsedRoute[];
}

type ScheduleInfo = {
  precise_time: string;
}

type MovementInfo = {
  type: string;
  moving_duration?: number;
  waiting_duration?: number;
  routes?: {
    color?: string;
    subtype?: string;
    names?: string[];
  }[];

  alternatives?: {
    geometry: {
      selection: string;
    }[];
  }[];
}

export type GisRouteResponse = {
  id: string;
  total_duration: number;
  total_walkway_distance: string;
  transfer_count: number;
  crossing_count: number;
  movements: MovementInfo[];
  schedules?: ScheduleInfo[];
}