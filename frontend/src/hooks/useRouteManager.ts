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
    const [activeRouteId, setActiveRouteId] = useState<number | string | null>(null);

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

                    let timeline: { type: 'walk' | 'wait' | 'transit', minutes: number, color: string, routeNames?: string }[] = [];
                    let primaryColor = '#3498db';
                    if (route.movements) {
                        route.movements.forEach(movement => {
                            const isWalkway = movement.type === 'walkway';
                            const isPassage = movement.type === 'passage';

                            let color = '#7f8c8d';
                            let isDashed = isWalkway;
                            let segmentType = movement.type;

                            if (isPassage && movement.routes && movement.routes.length > 0) {
                                const routeInfo = movement.routes[0];
                                color = routeInfo.color || '#3498db';
                                segmentType = routeInfo.subtype || 'bus';
                                if (segments.length === 0 || primaryColor === '#3498db') {
                                    primaryColor = color;
                                }
                            }

                            if (isWalkway) {
                                const walkMins = Math.max(1, Math.round((movement.moving_duration || 0) / 60));
                                timeline.push({ type: 'walk', minutes: walkMins, color: '#bdc3c7' });
                            } else if (isPassage) {
                                const waitMins = Math.round((movement.waiting_duration || 0) / 60);
                                if (waitMins > 0) {
                                    timeline.push({ type: 'wait', minutes: waitMins, color: '#f1c40f' });
                                }
                                const transitMins = Math.max(1, Math.round((movement.moving_duration || 0) / 60));

                                const routeInfo = movement.routes?.[0];
                                const color = routeInfo?.color || '#3498db';

                                const routeNames = routeInfo?.names ? routeInfo.names.join('/') : '';

                                timeline.push({
                                    type: 'transit',
                                    minutes: transitMins,
                                    color: color,
                                    routeNames: routeNames 
                                });
                            }

                            const geometryArray = movement.alternatives?.[0]?.geometry;
                            if (Array.isArray(geometryArray)) {
                                geometryArray.forEach(geo => {
                                    if (geo.selection) {
                                        segments.push({
                                            type: segmentType,
                                            coordinates: parseWKT(geo.selection),
                                            color,
                                            isDashed
                                        });
                                    }
                                });
                            }
                        });
                    }

                    const currentArrivalTime = route.schedules?.[0]?.precise_time || null;
                    let departureTime: string | null = null;
                    if (currentArrivalTime) {
                        const firstWalk = route.movements?.find(m => m.type === 'walkway');
                        const initialWalkMinutes = Math.round((firstWalk?.moving_duration || 0) / 60);
                        departureTime = modifyTime(currentArrivalTime, initialWalkMinutes);
                    }

                    console.log(timeline)

                    return {
                        id: route.id || index.toString(),
                        segments,
                        duration: Math.round(route.total_duration / 60),
                        transfers: route.transfer_count || 0,
                        arrivalTime: currentArrivalTime,
                        departureTime: departureTime,
                        primaryColor,
                        timeline
                    };
                });

                setRoutes(parsedRoutes);
                if (parsedRoutes.length > 0) {
                    setActiveRouteId(parsedRoutes[0].id);
                }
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
            title: `${prompt('Назовите точку начала', startAddress) ?? startAddress} - ${prompt('Назовите точку финиша', finishAddress) ?? finishAddress}`,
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
        state: { startCoords, finishCoords, routes, startAddress, finishAddress, targetTime, favorites, activeRouteId },
        setters: { setStartCoords, setFinishCoords, setStartAddress, setFinishAddress, setTargetTime, setActiveRouteId },
        actions: { handleCalculateRoute, handleSaveFavorite, handleRemoveFavorite, handleSelectFavorite }
    };
};