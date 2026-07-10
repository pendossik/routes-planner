import { useEffect, useRef } from 'react';
import { load } from '@2gis/mapgl';
import type { ParsedRoute } from '../../types/routes';
import './MapView.css';

type MapViewProps = {
  routes: ParsedRoute[];
}

export const MapView = ({ routes }: MapViewProps) => {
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
        key: 'b5b0f314-5b47-44f5-9a0a-4dc26e24bae8',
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
    if (!mapRef.current || !mapglRef.current || routes.length === 0) return;

    polylinesRef.current.forEach(line => line.destroy());
    polylinesRef.current = [];

    routes.forEach((route) => {
      route.segments.forEach((segment) => {
        if (!segment.coordinates || segment.coordinates.length === 0) return;

        const polyline = new mapglRef.current.Polyline(mapRef.current, {
          coordinates: segment.coordinates,
          width: segment.type === 'walkway' ? 4 : 6,
          color: segment.color,
          zIndex: segment.type === 'walkway' ? 10 : 20
        });

        polylinesRef.current.push(polyline);
      });
    });

  }, [routes]);

  return <div className='map-container' ref={mapContainer} />;
};