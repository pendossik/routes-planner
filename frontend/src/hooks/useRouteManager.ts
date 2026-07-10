import { useState, useEffect, useRef } from 'react';
import type { Coords } from "../types/coords";
import type { ParsedRoute, RouteSegment, GisRouteResponse, FavoriteRoute } from "../types/routes";

const parseWKT = (wkt: string): [number, number][] => {
    if (!wkt || !wkt.includes('LINESTRING')) return [];
    const cleanStr = wkt.replace('LINESTRING(', '').replace(')', '');
    return cleanStr.split(', ').map(pair => {
        const [lon, lat] = pair.split(' ');
        return [parseFloat(lon), parseFloat(lat)];
    });
};

const modifyTime = (timeStr: string, minutesOffset: number): string => {
  const [h, m] = timeStr.split(':').map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  date.setMinutes(date.getMinutes() - minutesOffset);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export const useRouteManager = () => {
    const [startCoords, setStartCoords] = useState<Coords>(null);
    const [finishCoords, setFinishCoords] = useState<Coords>(null);
    const [routes, setRoutes] = useState<ParsedRoute[]>([]);
    const [startAddress, setStartAddress] = useState<string>("");
    const [finishAddress, setFinishAddress] = useState<string>("");
    const [targetTime, setTargetTime] = useState<string>("");

    const [favorites, setFavorites] = useState<FavoriteRoute[]>(() => {
        const saved = localStorage.getItem('favoriteRoutes');
        return saved ? JSON.parse(saved) : [];
    });

    const notifiedForTime = useRef<string>("");

    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        if (!targetTime || routes.length === 0) return;

        const activeRoute = routes[0];

        const checkTimeAndNotify = () => {
            const now = new Date();
            const currentHours = now.getHours();
            const currentMinutes = now.getMinutes();

            const [targetHours, targetMinutes] = targetTime.split(':').map(Number);
            const targetInMinutes = targetHours * 60 + targetMinutes;
            const nowInMinutes = currentHours * 60 + currentMinutes;

            const departureInMinutes = targetInMinutes - activeRoute.duration;
            const currentCheckKey = `${targetTime}-${activeRoute.id}`;

            const isTimeToLeave = nowInMinutes >= departureInMinutes && nowInMinutes <= departureInMinutes + 1;

            if (isTimeToLeave && notifiedForTime.current !== currentCheckKey) {
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification('Пора выходить!', {
                        body: `Чтобы успеть к ${targetTime}, вам нужно выйти прямо сейчас. Время в пути: ${activeRoute.duration} мин.`,
                    });

                    notifiedForTime.current = currentCheckKey;
                }
            }
        };

        checkTimeAndNotify();
        const interval = setInterval(checkTimeAndNotify, 10000);

        return () => clearInterval(interval);
    }, [targetTime, routes]);

    const handleCalculateRoute = async (start: Coords, finish: Coords) => {
        if (!start || !finish) return;

        try {
            const response = await fetch('http://localhost:3001/api/route', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ start, finish })
            });

            const data = await response.json();

            if (!response.ok) {
                console.error(data);
                return;
            }

            if (Array.isArray(data) && data.length > 0) {
                const parsedRoutes: ParsedRoute[] = data.map((route: GisRouteResponse, index: number) => {
                    let segments: RouteSegment[] = [];
                    let currentArrivalTime: string | null = null;
                    let currentWaitSeconds = 0;
                    let currentMovingSeconds = 0;
                    let departureTime: string | null = null;

                    const firstTransportIndex = route.movements?.findIndex(movement => movement.type !== 'walkway');
                    if (firstTransportIndex !== -1 && firstTransportIndex !== undefined && route.schedules?.[firstTransportIndex]) {
                        currentArrivalTime = route.schedules[firstTransportIndex].precise_time;
                        currentWaitSeconds = route.movements[firstTransportIndex].waiting_duration || 0;
                        currentMovingSeconds = route.movements[firstTransportIndex].moving_duration || 0;
                        departureTime = modifyTime(currentArrivalTime, Math.round((route.total_duration - currentMovingSeconds - currentWaitSeconds) / 60));
                        console.log(route.total_duration, currentWaitSeconds, currentMovingSeconds, currentArrivalTime, route.total_walkway_distance)
                    }

                    if (route.movements) {
                        route.movements.forEach(movement => {
                            const type = movement.type;

                            let color = '#3498db';
                            let isDashed = false;

                            if (type === 'walkway') {
                                color = '#7f8c8d';
                                isDashed = true;
                            } else if (type === 'tram') {
                                color = '#e74c3c';
                            } else if (type === 'trolleybus') {
                                color = '#2ecc71';
                            } else if (type === 'subway') {
                                color = '#9b59b6';
                            }

                            const geometryArray = movement.alternatives?.[0]?.geometry;

                            if (Array.isArray(geometryArray)) {
                                geometryArray.forEach(geo => {
                                    if (geo.selection) {
                                        const coords = parseWKT(geo.selection);
                                        segments.push({
                                            type,
                                            coordinates: coords,
                                            color,
                                            isDashed
                                        });
                                    }
                                });
                            }
                        });
                    }

                    return {
                        id: route.id || index,
                        segments,
                        duration: Math.round(route.total_duration / 60),
                        transfers: route.transfer_count + route.crossing_count,
                        arrivalTime: currentArrivalTime,
                        waitMinutes: currentWaitSeconds > 0 ? Math.round(currentWaitSeconds / 60) : 0,
                        departureTime: departureTime
                    };
                });

                setRoutes(parsedRoutes);
            } else {
                console.log('Статус 204 или пустой массив: маршрут не может быть построен.');
                setRoutes([]);
            }
        } catch (error) {
            console.error("Критическая ошибка:", error);
        }
    };

    const handleSaveFavorite = () => {
        if (!startCoords || !finishCoords || favorites.length >= 5) return;

        const newFavorite: FavoriteRoute = {
            id: Date.now().toString(),
            startCoords, finishCoords, startAddress, finishAddress,
            title: `${prompt('Назовите точку начала', startAddress) ?? startAddress} -> ${prompt('Назовите точку финиша', finishAddress) ?? finishAddress}`,
            savedRoutes: routes
        };

        const updatedFavorites = [...favorites, newFavorite];
        setFavorites(updatedFavorites);
        localStorage.setItem('favoriteRoutes', JSON.stringify(updatedFavorites));
    };

    const handleRemoveFavorite = (idToRemove: string) => {
        const updatedFavorites = favorites.filter(fav => fav.id !== idToRemove);
        setFavorites(updatedFavorites);
        localStorage.setItem('favoriteRoutes', JSON.stringify(updatedFavorites));
    };

    const handleSelectFavorite = (fav: FavoriteRoute) => {
        setStartCoords(fav.startCoords);
        setFinishCoords(fav.finishCoords);
        setStartAddress(fav.startAddress);
        setFinishAddress(fav.finishAddress);

        if (fav.savedRoutes && fav.savedRoutes.length > 0) {
            setRoutes(fav.savedRoutes);
        } else {
            handleCalculateRoute(fav.startCoords, fav.finishCoords);
        }
    };

    return {
        state: { startCoords, finishCoords, routes, startAddress, finishAddress, targetTime, favorites },
        setters: { setStartCoords, setFinishCoords, setStartAddress, setFinishAddress, setTargetTime },
        actions: { handleCalculateRoute, handleSaveFavorite, handleRemoveFavorite, handleSelectFavorite }
    };
};