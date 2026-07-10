import React from 'react';
import type { ParsedRoute } from '../../types/routes';

export const RouteList: React.FC<{ routes: ParsedRoute[] }> = ({ routes }) => {
  if (routes.length === 0) return null;

  return (
    <div className="routes-wrapper">
      <h3 className="section-title">Варианты проезда:</h3>
      {routes.map((route) => {
        const indicatorColor = route.segments[0]?.color || '#3498db';

        return (
          <div key={route.id} className="route-card" style={{ borderLeft: `4px solid ${indicatorColor}` }}>
            
            {/* Шапка: Итоги маршрута */}
            <div className="route-header">
              <span className="route-duration">{route.duration} мин</span>
              <span className="route-transfers">
                {route.transfers > 0 ? `${route.transfers} пересад.` : 'Прямой'}
              </span>
            </div>

            {/* Таймлайн: Хронология действий */}
            {(route.departureTime || route.arrivalTime) && (
              <div className="route-timeline">
                
                {route.departureTime && (
                  <div className="timeline-step">
                    <span className="time">{route.departureTime}</span>
                    <span className="label">Выход</span>
                  </div>
                )}

                {/* Линия между точками с ожиданием */}
                <div className="timeline-line">
                  {route.waitMinutes > 0 && (
                    <span className="wait-time" title="Время на остановке">
                      Ожидание: {route.waitMinutes} мин.
                    </span>
                  )}
                </div>

                {route.arrivalTime && (
                  <div className="timeline-step">
                    <span className="time">{route.arrivalTime}</span>
                    <span className="label">Посадка</span>
                  </div>
                )}
                
              </div>
            )}

          </div>
        );
      })}
    </div>
  );
};