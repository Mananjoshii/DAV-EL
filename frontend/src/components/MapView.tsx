import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import mapboxgl from "mapbox-gl";
import { getStations, getZone, type Station } from "@/lib/api";
import {
  BANGALORE_CENTER,
  PURPLE_LINE_STATIONS,
  GREEN_LINE_STATIONS,
  YELLOW_LINE_STATIONS,
  LINE_COLORS,
} from "@/lib/constants";
import { Skeleton } from "@/components/ui/skeleton";

// Set token directly
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

interface MapViewProps {
  selectedStation?: string;
  destinationStation?: string;
}

export default function MapView({
  selectedStation,
  destinationStation,
}: MapViewProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [initAttempted, setInitAttempted] = useState(false);

  // Fetch stations
  const { data: stations = [], isLoading: stationsLoading } = useQuery({
    queryKey: ["stations"],
    queryFn: getStations,
  });

  // Fetch zone data for selected station
  const { data: sourceZoneData } = useQuery({
    queryKey: ["zone", selectedStation],
    queryFn: () => getZone(selectedStation!),
    enabled: !!selectedStation && mapLoaded,
  });

  // Fetch zone data for destination station
  const { data: destZoneData } = useQuery({
    queryKey: ["zone", destinationStation],
    queryFn: () => getZone(destinationStation!),
    enabled:
      !!destinationStation &&
      mapLoaded &&
      destinationStation !== selectedStation,
  });

  // Initialize map with retry logic
  useEffect(() => {
    // Add a small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      if (!mapContainer.current) {
        console.log("No map container ref - will retry");
        if (!initAttempted) {
          setInitAttempted(true);
        }
        return;
      }

      if (map.current) {
        console.log("Map already exists, skipping initialization");
        return;
      }

      console.log("Initializing map...");
      console.log("Container:", mapContainer.current);
      console.log(
        "Container dimensions:",
        mapContainer.current.offsetWidth,
        "x",
        mapContainer.current.offsetHeight,
      );

      try {
        map.current = new mapboxgl.Map({
          container: mapContainer.current,
          style: "mapbox://styles/mapbox/streets-v12",
          center: BANGALORE_CENTER,
          zoom: 11,
        });

        console.log("Map instance created");

        map.current.on("load", () => {
          console.log("✅ Map loaded successfully!");
          setMapLoaded(true);
        });

        map.current.on("error", (e) => {
          console.error("❌ Map error:", e);
        });

        // Add navigation controls
        map.current.addControl(new mapboxgl.NavigationControl(), "top-right");
      } catch (error) {
        console.error("❌ Failed to create map:", error);
      }
    }, 100); // Small delay to ensure DOM is ready

    return () => {
      clearTimeout(timer);
      if (map.current) {
        console.log("Cleaning up map");
        map.current.remove();
        map.current = null;
        setMapLoaded(false);
      }
    };
  }, [initAttempted]);

  // Helper to get line coordinates
  const getLineCoords = (lineStations: string[]): [number, number][] => {
    return lineStations
      .map((name) => stations.find((s) => s.station_name === name))
      .filter((s): s is Station => s !== undefined)
      .map((s) => [s.lng, s.lat] as [number, number]);
  };

  // Add metro lines
  useEffect(() => {
    if (!map.current || !mapLoaded || stations.length === 0) return;

    console.log("Adding metro lines with", stations.length, "stations");

    const addLine = (id: string, coords: [number, number][], color: string) => {
      if (coords.length < 2) {
        console.log(`Skipping ${id} - not enough coordinates`);
        return;
      }

      if (map.current!.getSource(id)) {
        (map.current!.getSource(id) as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: {
            type: "LineString",
            coordinates: coords,
          },
        });
      } else {
        map.current!.addSource(id, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: {
              type: "LineString",
              coordinates: coords,
            },
          },
        });

        map.current!.addLayer({
          id: id,
          type: "line",
          source: id,
          layout: {
            "line-join": "round",
            "line-cap": "round",
          },
          paint: {
            "line-color": color,
            "line-width": 4,
            "line-opacity": 0.8,
          },
        });
        console.log(`Added ${id} with ${coords.length} points`);
      }
    };

    const purpleCoords = getLineCoords(PURPLE_LINE_STATIONS);
    const greenCoords = getLineCoords(GREEN_LINE_STATIONS);
    const yellowCoords = getLineCoords(YELLOW_LINE_STATIONS);

    addLine("purple-line", purpleCoords, LINE_COLORS.purple);
    addLine("green-line", greenCoords, LINE_COLORS.green);
    addLine("yellow-line", yellowCoords, LINE_COLORS.yellow);
  }, [mapLoaded, stations]);

  // Add station markers
  useEffect(() => {
    if (!map.current || !mapLoaded || stations.length === 0) return;

    console.log("Adding station markers");

    if (map.current.getSource("stations")) {
      (map.current.getSource("stations") as mapboxgl.GeoJSONSource).setData({
        type: "FeatureCollection",
        features: stations.map((station) => ({
          type: "Feature",
          properties: {
            name: station.station_name,
          },
          geometry: {
            type: "Point",
            coordinates: [station.lng, station.lat],
          },
        })),
      });
    } else {
      map.current.addSource("stations", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: stations.map((station) => ({
            type: "Feature",
            properties: {
              name: station.station_name,
            },
            geometry: {
              type: "Point",
              coordinates: [station.lng, station.lat],
            },
          })),
        },
      });

      map.current.addLayer({
        id: "station-circles",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": 6,
          "circle-color": LINE_COLORS.purple,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });

      map.current.addLayer({
        id: "station-labels",
        type: "symbol",
        source: "stations",
        layout: {
          "text-field": ["get", "name"],
          "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
          "text-size": 10,
          "text-offset": [0, 1.5],
          "text-anchor": "top",
        },
        paint: {
          "text-color": "#1f2937", // Dark gray for visibility
          "text-halo-color": "#ffffff",
          "text-halo-width": 2,
        },
      });

      // Add popups on click
      map.current.on("click", "station-circles", (e) => {
        if (!e.features || e.features.length === 0) return;
        const feature = e.features[0];
        const coordinates = (feature.geometry as any).coordinates.slice();
        const name = feature.properties?.name;

        new mapboxgl.Popup()
          .setLngLat(coordinates)
          .setHTML(`<strong>${name}</strong>`)
          .addTo(map.current!);
      });

      // Change cursor on hover
      map.current.on("mouseenter", "station-circles", () => {
        if (map.current) map.current.getCanvas().style.cursor = "pointer";
      });

      map.current.on("mouseleave", "station-circles", () => {
        if (map.current) map.current.getCanvas().style.cursor = "";
      });

      console.log("Added", stations.length, "station markers");
    }
  }, [mapLoaded, stations]);

  // Add radius circles for source and destination stations
  useEffect(() => {
    if (!map.current || !mapLoaded || stations.length === 0) return;

    // Helper function to create circle coordinates
    const createCircle = (
      center: [number, number],
      radiusKm: number,
      points: number = 64,
    ): [number, number][] => {
      const coords: [number, number][] = [];
      const distanceX =
        radiusKm / (111.32 * Math.cos((center[1] * Math.PI) / 180));
      const distanceY = radiusKm / 110.574;

      for (let i = 0; i < points; i++) {
        const theta = (i / points) * (2 * Math.PI);
        const x = distanceX * Math.cos(theta);
        const y = distanceY * Math.sin(theta);
        coords.push([center[0] + x, center[1] + y]);
      }
      coords.push(coords[0]); // Close the circle
      return coords;
    };

    // Handle source station
    if (selectedStation && sourceZoneData) {
      const station = stations.find((s) => s.station_name === selectedStation);
      if (station) {
        const radiusKm = sourceZoneData.metro_win_zone_km;
        console.log(
          `Adding source radius circle for ${selectedStation}: ${radiusKm} km`,
        );

        const circleCoords = createCircle([station.lng, station.lat], radiusKm);

        if (map.current.getSource("source-radius-circle")) {
          (
            map.current.getSource(
              "source-radius-circle",
            ) as mapboxgl.GeoJSONSource
          ).setData({
            type: "Feature",
            properties: {},
            geometry: {
              type: "Polygon",
              coordinates: [circleCoords],
            },
          });
        } else {
          map.current.addSource("source-radius-circle", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: {
                type: "Polygon",
                coordinates: [circleCoords],
              },
            },
          });

          map.current.addLayer({
            id: "source-radius-fill",
            type: "fill",
            source: "source-radius-circle",
            paint: {
              "fill-color": "#10b981", // Emerald green
              "fill-opacity": 0.15,
            },
          });

          map.current.addLayer({
            id: "source-radius-outline",
            type: "line",
            source: "source-radius-circle",
            paint: {
              "line-color": "#10b981",
              "line-width": 3,
              "line-dasharray": [2, 2],
            },
          });
        }

        // Add source marker
        if (map.current.getSource("source-marker")) {
          (
            map.current.getSource("source-marker") as mapboxgl.GeoJSONSource
          ).setData({
            type: "Feature",
            properties: {
              name: selectedStation,
              radius: radiusKm,
              type: "Source",
            },
            geometry: {
              type: "Point",
              coordinates: [station.lng, station.lat],
            },
          });
        } else {
          map.current.addSource("source-marker", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {
                name: selectedStation,
                radius: radiusKm,
                type: "Source",
              },
              geometry: {
                type: "Point",
                coordinates: [station.lng, station.lat],
              },
            },
          });

          map.current.addLayer({
            id: "source-marker-circle",
            type: "circle",
            source: "source-marker",
            paint: {
              "circle-radius": 10,
              "circle-color": "#10b981",
              "circle-stroke-width": 3,
              "circle-stroke-color": "#ffffff",
            },
          });

          map.current.addLayer({
            id: "source-marker-label",
            type: "symbol",
            source: "source-marker",
            layout: {
              "text-field": [
                "concat",
                ["get", "type"],
                ": ",
                ["get", "name"],
                "\n",
                ["get", "radius"],
                " km zone",
              ],
              "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
              "text-size": 11,
              "text-offset": [0, -2],
              "text-anchor": "bottom",
            },
            paint: {
              "text-color": "#059669", // Darker green for visibility
              "text-halo-color": "#ffffff",
              "text-halo-width": 2.5,
            },
          });
        }
      }
    }

    // Handle destination station
    if (
      destinationStation &&
      destZoneData &&
      destinationStation !== selectedStation
    ) {
      const station = stations.find(
        (s) => s.station_name === destinationStation,
      );
      if (station) {
        const radiusKm = destZoneData.metro_win_zone_km;
        console.log(
          `Adding destination radius circle for ${destinationStation}: ${radiusKm} km`,
        );

        const circleCoords = createCircle([station.lng, station.lat], radiusKm);

        if (map.current.getSource("dest-radius-circle")) {
          (
            map.current.getSource(
              "dest-radius-circle",
            ) as mapboxgl.GeoJSONSource
          ).setData({
            type: "Feature",
            properties: {},
            geometry: {
              type: "Polygon",
              coordinates: [circleCoords],
            },
          });
        } else {
          map.current.addSource("dest-radius-circle", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: {
                type: "Polygon",
                coordinates: [circleCoords],
              },
            },
          });

          map.current.addLayer({
            id: "dest-radius-fill",
            type: "fill",
            source: "dest-radius-circle",
            paint: {
              "fill-color": "#3b82f6", // Blue
              "fill-opacity": 0.15,
            },
          });

          map.current.addLayer({
            id: "dest-radius-outline",
            type: "line",
            source: "dest-radius-circle",
            paint: {
              "line-color": "#3b82f6",
              "line-width": 3,
              "line-dasharray": [2, 2],
            },
          });
        }

        // Add destination marker
        if (map.current.getSource("dest-marker")) {
          (
            map.current.getSource("dest-marker") as mapboxgl.GeoJSONSource
          ).setData({
            type: "Feature",
            properties: {
              name: destinationStation,
              radius: radiusKm,
              type: "Destination",
            },
            geometry: {
              type: "Point",
              coordinates: [station.lng, station.lat],
            },
          });
        } else {
          map.current.addSource("dest-marker", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {
                name: destinationStation,
                radius: radiusKm,
                type: "Destination",
              },
              geometry: {
                type: "Point",
                coordinates: [station.lng, station.lat],
              },
            },
          });

          map.current.addLayer({
            id: "dest-marker-circle",
            type: "circle",
            source: "dest-marker",
            paint: {
              "circle-radius": 10,
              "circle-color": "#3b82f6",
              "circle-stroke-width": 3,
              "circle-stroke-color": "#ffffff",
            },
          });

          map.current.addLayer({
            id: "dest-marker-label",
            type: "symbol",
            source: "dest-marker",
            layout: {
              "text-field": [
                "concat",
                ["get", "type"],
                ": ",
                ["get", "name"],
                "\n",
                ["get", "radius"],
                " km zone",
              ],
              "text-font": ["Open Sans Bold", "Arial Unicode MS Bold"],
              "text-size": 11,
              "text-offset": [0, -2],
              "text-anchor": "bottom",
            },
            paint: {
              "text-color": "#3b82f6",
              "text-halo-color": "#ffffff",
              "text-halo-width": 2,
            },
          });
        }
      }
    }

    // Fit map to show both stations if both are selected
    if (
      selectedStation &&
      destinationStation &&
      destinationStation !== selectedStation
    ) {
      const sourceStation = stations.find(
        (s) => s.station_name === selectedStation,
      );
      const destStation = stations.find(
        (s) => s.station_name === destinationStation,
      );

      if (sourceStation && destStation) {
        const bounds = new mapboxgl.LngLatBounds();
        bounds.extend([sourceStation.lng, sourceStation.lat]);
        bounds.extend([destStation.lng, destStation.lat]);

        map.current.fitBounds(bounds, {
          padding: 100,
          duration: 1500,
        });
      }
    } else if (selectedStation) {
      // Just zoom to source if no destination
      const station = stations.find((s) => s.station_name === selectedStation);
      if (station) {
        map.current.flyTo({
          center: [station.lng, station.lat],
          zoom: 13,
          duration: 1500,
        });
      }
    }
  }, [
    mapLoaded,
    selectedStation,
    destinationStation,
    sourceZoneData,
    destZoneData,
    stations,
  ]);

  if (stationsLoading) {
    return (
      <div className="h-full flex flex-col space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="flex-1 w-full" />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">
            Metro Network Map
          </h2>
          <p className="text-xs text-gray-600 mt-1">
            Zones show optimal last-mile distance for pickup (green) and drop
            (blue) stations ({stations.length} stations loaded)
          </p>
        </div>
      </div>

      <div
        className="w-full rounded-2xl overflow-hidden border border-gray-200 shadow-inner"
        style={{ height: "600px" }}
      >
        <div ref={mapContainer} style={{ width: "100%", height: "100%" }} />
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-200 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: LINE_COLORS.purple }}
          ></div>
          <span className="text-xs font-medium text-gray-700">Purple Line</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: LINE_COLORS.green }}
          ></div>
          <span className="text-xs font-medium text-gray-700">Green Line</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: LINE_COLORS.yellow }}
          ></div>
          <span className="text-xs font-medium text-gray-700">Yellow Line</span>
        </div>
        {(selectedStation || destinationStation) && (
          <>
            <div className="w-px h-4 bg-gray-300"></div>
            {selectedStation && sourceZoneData && (
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-emerald-500 border-2 border-white"></div>
                <span className="text-xs font-medium text-emerald-700">
                  Source Zone: {sourceZoneData.metro_win_zone_km} km
                </span>
              </div>
            )}
            {destinationStation &&
              destZoneData &&
              destinationStation !== selectedStation && (
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500 border-2 border-white"></div>
                  <span className="text-xs font-medium text-blue-700">
                    Destination Zone: {destZoneData.metro_win_zone_km} km
                  </span>
                </div>
              )}
          </>
        )}
      </div>
    </div>
  );
}
