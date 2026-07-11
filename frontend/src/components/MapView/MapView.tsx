import { useEffect, useRef } from 'react';
import { load } from '@2gis/mapgl';
import type { ParsedRoute } from '../../types/routes';
import './MapView.css';

type MapViewProps = {
  activeRoute: ParsedRoute | null;
}
export const MapView = ({ activeRoute }: MapViewProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);

  const mapRef = useRef<any>(null);
  const mapglRef = useRef<any>(null);
  const polylinesRef = useRef<any[]>([]);

  useEffect(() => {
    let isMounted = true;

    load().then((mapglAPI) => {
      if (!mapContainer.current || !isMounted) return;

      mapglRef.current = mapglAPI;
      mapRef.current = new mapglAPI.Map(mapContainer.current, {
        center: [92.8932, 56.0153],
        zoom: 13,
        key: import.meta.env.VITE_MAPGL_KEY,
      });
    });

    return () => {
      isMounted = false;
      if (mapRef.current) {
        mapRef.current.destroy();
      }
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !mapglRef.current || !activeRoute) {
      polylinesRef.current.forEach(line => line.destroy());
      polylinesRef.current = [];
      return;
    }

    polylinesRef.current.forEach(line => line.destroy());
    polylinesRef.current = [];

    activeRoute.segments.forEach((segment) => {
      if (!segment.coordinates || segment.coordinates.length === 0) return;

      const polyline = new mapglRef.current.Polyline(mapRef.current, {
        coordinates: segment.coordinates,
        width: segment.type === 'walkway' ? 4 : 6,
        color: segment.color,
        zIndex: segment.type === 'walkway' ? 10 : 20
      });

      polylinesRef.current.push(polyline);
    });

  }, [activeRoute]);

  return <div className='map-container' ref={mapContainer} />;
};