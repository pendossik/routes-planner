import React from 'react';
import type { ParsedRoute } from '../../types/routes';

interface RouteListProps {
  routes: ParsedRoute[];
  activeRouteId: number | string | null;
  onSelect: (id: number | string) => void;
}

export const RouteList: React.FC<RouteListProps> = ({ routes, activeRouteId, onSelect }) => {
  if (!routes || routes.length === 0) return null;

  return (
    <div className="routes-wrapper">
      <h3 className="section-title">Варианты проезда:</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {routes.map((route) => {
          const isActive = route.id === activeRouteId;
          const indicatorColor = route.primaryColor || '#3498db';

          const totalMinutes = route.timeline.reduce((sum, item) => sum + item.minutes, 0);

          return (
            <div
              key={route.id}
              className={`route-card ${isActive ? 'active' : ''}`}
              onClick={() => onSelect(route.id)}
              style={{
                cursor: 'pointer',
                border: isActive ? `2px solid ${indicatorColor}` : '1px solid #e0e0e0',
                borderRadius: '8px',
                padding: '12px',
                backgroundColor: isActive ? '#f8f9fa' : '#fff',
              }}
            >
              <div className="route-header" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{route.duration} мин</span>
                <span style={{ fontSize: '0.9rem', color: '#666' }}>
                  {route.transfers > 0 ? `${route.transfers} пересад.` : 'Прямой'}
                </span>
              </div>

              <div style={{ display: 'flex', height: '8px', borderRadius: '4px', overflow: 'hidden', backgroundColor: '#f1f2f6' }}>
                {route.timeline.map((time, index) => (
                  <div
                    key={index}
                    style={{
                      width: `${(time.minutes / totalMinutes) * 100}%`,
                      backgroundColor: time.color
                    }}
                    title={`${time.type}: ${time.minutes} мин`}
                  />
                ))}
              </div>

              <div style={{ display: 'flex', marginTop: '8px', fontSize: '0.85rem', color: '#555' }}>
                {route.timeline.map((item, i) => (
                  item.minutes > 0 &&
                  <span key={i}>
                    {item.type === 'wait' && `Ожидание ${item.minutes} мин`}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '16px', marginTop: '8px', fontSize: '0.85rem', color: '#555', flexWrap: 'wrap' }}>
                {route.timeline.map((item, i) => {
                  if (item.type === 'transit') {
                    return (
                      <span key={i} style={{ color: item.color, fontWeight: 600 }}>
                      {item.routeNames ? `№${item.routeNames}` : 'Транспорт'}
                      </span>
                    );
                  }
                  return null;
                })}
              </div>
            </div>

          );


        })}


      </div>
    </div>
  );
};