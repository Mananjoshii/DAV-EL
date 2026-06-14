import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import mapboxgl from "mapbox-gl";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TrendingUp,
  Users,
  AlertTriangle,
  Clock,
  Calendar,
  ArrowLeft,
  Activity,
  MapPin,
  Sparkles,
  Train,
  Flame,
  Info,
} from "lucide-react";
import {
  getStations,
  getAuthorityStations,
  predictSingle,
  predictBulk,
  type Station,
} from "@/lib/api";
import {
  BANGALORE_CENTER,
  PURPLE_LINE_STATIONS,
  GREEN_LINE_STATIONS,
  YELLOW_LINE_STATIONS,
  LINE_COLORS,
} from "@/lib/constants";

// Set mapbox token
mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_TOKEN;

// Robust mapping from ML codes (station_name.csv) to map coordinates station names (stations.csv)
const CODE_TO_COORDINATE_NAME: Record<string, string> = {
  AGPP: "Attiguppe",
  APRC: "Konanakunte Cross",
  APTS: "Silk Institute",
  BGUC: "Jnanabharathi",
  BMSD: "Bommasandra",
  BNSK: "Banashankari",
  BSNK: "Banashankari",
  BRCS: "City Railway Station",
  BSRD: "Hosa Road",
  BTML: "BTM Layout",
  BYPH: "Baiyappanahalli",
  CBPK: "Cubbon Park",
  CHPK: "Chickpete",
  CKPE: "Chickpete",
  CKBR: "Singasandra",
  CLG: "Challaghatta",
  CLGA: "Challaghatta",
  CLGT: "Challaghatta",
  DJNR: "Deepanjali Nagar",
  DKIA: "Hoodi",
  DSH: "Dasarahalli",
  ECTN: "Infosys Foundation Konappana Agrahara",
  ETCT: "Electronic City",
  GDCP: "Garudacharapalya",
  HBGI: "Hebbagodi",
  HLRU: "Halasuru",
  HSKR: "Huskur Road",
  HSLI: "Hosahalli",
  HSRL: "Bommanahalli",
  IDN: "Indiranagar",
  ITPL: "Pattandur Agrahara",
  JAYN: "Jayanagar",
  JYN: "Jayanagar",
  JDHP: "Jayadeva Hospital",
  JHLI: "Jalahalli",
  JLHL: "Jalahalli",
  JPN: "J P Nagar",
  JTPM: "Benniganahalli",
  KDGD: "Kadugodi Tree Park",
  KDNH: "Kundalahalli",
  KGIT: "Kengeri",
  KGWA: "Majestic",
  KLPK: "Doddakallasandra",
  KRMA: "Krishnarajapuram",
  KRPM: "Krishnarajapuram",
  KRMT: "KR Market",
  KVPR: "Kuvempu Road",
  LAGH: "Lalbagh",
  LBGH: "Lalbagh",
  MAGR: "MG Road",
  MGRD: "MG Road",
  MDVP: "Mahadevapura",
  MIRD: "Magadi Road",
  MLSD: "Kengeri Bus Terminal",
  MSRN: "Kudlu Gate",
  MYRD: "Mysuru Road",
  NGSA: "Nagasandra",
  NLC: "National College",
  NYHM: "Nayandahalli",
  OFDC: "Hongasandra",
  PATC: "Pattanagere",
  PATG: "Pattanagere",
  PEYA: "Peenya",
  PUTH: "Yelachenahalli",
  PYID: "Peenya Industry",
  RJNR: "Rajajinagar",
  RRRN: "Rajarajeshwari Nagar",
  RVR: "RV Road",
  RVRD: "RV Road",
  SBJT: "Central Silk Board",
  SECE: "South End Circle",
  SPGD: "Sampige Road",
  SPRU: "Srirampura",
  SSFY: "Sandal Soap Factory",
  SSHP: "Sri Sathya Sai Hospital",
  SVRD: "Swami Vivekananda Road",
  TGTP: "Talaghattapura",
  TTY: "Trinity",
  UWVL: "Hopefarm Channasandra",
  VDHP: "Nallurhalli",
  VDSA: "Vidhana Soudha",
  VJN: "Vijayanagar",
  VJNR: "Vijayanagar",
  VJRH: "Vajarahalli",
  VSWA: "Central College",
  VWIA: "Sitharama Palya",
  WHTM: "Whitefield (Kadugodi)",
  YPI: "Goraguntepalya",
  YPM: "Yeshwanthpur",
};

const getSuggestions = (count: number) => {
  if (count >= 2000) {
    return [
      {
        title: "Peak Special Frequency",
        desc: "Reduce train headway to 3 minutes immediately to clear overcrowding.",
        icon: Train,
        color: "text-rose-700 bg-rose-50 border-rose-200",
      },
      {
        title: "Crowd Flow Protocols Active",
        desc: "Deploy platform marshals to manage boarding lines; open auxiliary exit gates.",
        icon: AlertTriangle,
        color: "text-rose-700 bg-rose-50 border-rose-200",
      },
      {
        title: "Gate Surge Mitigation",
        desc: "Restrict entry barriers slightly if platform occupancy exceeds limit.",
        icon: Users,
        color: "text-rose-700 bg-rose-50 border-rose-200",
      },
    ];
  } else if (count >= 1000) {
    return [
      {
        title: "Increase Line Headway",
        desc: "Adjust train headway to 4.5 minutes to balance increasing passenger load.",
        icon: Train,
        color: "text-amber-700 bg-amber-50 border-amber-200",
      },
      {
        title: "Staff Ticketing Booths",
        desc: "Deploy standby staff to ticket counters and security queues to avoid bottlenecks.",
        icon: Info,
        color: "text-amber-700 bg-amber-50 border-amber-200",
      },
    ];
  } else if (count >= 400) {
    return [
      {
        title: "Standard Peak Readiness",
        desc: "6-minute headway is sufficient. Continue standard monitoring.",
        icon: Activity,
        color: "text-blue-700 bg-blue-50 border-blue-200",
      },
      {
        title: "PID Timings Check",
        desc: "Ensure platform display timers are synchronized with arrival schedules.",
        icon: Clock,
        color: "text-blue-700 bg-blue-50 border-blue-200",
      },
    ];
  } else {
    return [
      {
        title: "Off-Peak Energy Mode",
        desc: "Standard 8-10 minute headway. Optimize platform lighting and cooling.",
        icon: Sparkles,
        color: "text-emerald-700 bg-emerald-50 border-emerald-200",
      },
      {
        title: "Maintenance Allocation",
        desc: "Safe period for light platform and escalator maintenance tasks.",
        icon: Clock,
        color: "text-emerald-700 bg-emerald-50 border-emerald-200",
      },
    ];
  }
};

const HOURS = Array.from({ length: 19 }, (_, index) => {
  const i = index + 5; // 5 AM (5) to 11 PM (23)
  const ampm = i >= 12 ? "PM" : "AM";
  const hour12 = i % 12 === 0 ? 12 : i % 12;
  return {
    value: i,
    label: `${String(hour12).padStart(2, "0")}:00 ${ampm} (${String(i).padStart(2, "0")}:00)`,
  };
});

interface AuthorityDashboardProps {
  onBack: () => void;
}

export default function AuthorityDashboard({
  onBack,
}: AuthorityDashboardProps) {
  // Get initial date and hour in IST/Local
  const getInitialDate = () => {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const getInitialHour = () => {
    const hour = new Date().getHours();
    return Math.max(5, Math.min(23, hour));
  };

  // Ticking Clock State for correct live system time
  const [liveTime, setLiveTime] = useState(new Date().toLocaleTimeString());
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // State for selections
  const [selectedStationCode, setSelectedStationCode] = useState("KGWA"); // Majestic default
  const [selectedDate, setSelectedDate] = useState(getInitialDate());
  const [selectedHour, setSelectedHour] = useState(getInitialHour());

  // Search combobox state
  const [stationSearch, setStationSearch] = useState("");
  const [stationOpen, setStationOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setStationOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Map elements
  const mapContainer = useRef<HTMLDivElement>(null);
  const map = useRef<mapboxgl.Map | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);

  // Fetch coordinates for map marking
  const { data: coordinateStations = [], isLoading: coordsLoading } = useQuery({
    queryKey: ["stations"],
    queryFn: getStations,
  });

  // Fetch model valid stations
  const { data: modelStations = [], isLoading: modelStationsLoading } =
    useQuery({
      queryKey: ["modelStations"],
      queryFn: getAuthorityStations,
    });

  // Fetch single prediction for selected station, date, hour
  const {
    data: prediction,
    isLoading: predictionLoading,
    error: predictionError,
  } = useQuery({
    queryKey: ["prediction", selectedStationCode, selectedDate, selectedHour],
    queryFn: () =>
      predictSingle(selectedStationCode, selectedDate, selectedHour),
    enabled:
      !!selectedStationCode && !!selectedDate && selectedHour !== undefined,
  });

  // Fetch bulk predictions for all stations to show on Map hover
  const { data: bulkPredictions = [], isLoading: bulkPredictionsLoading } =
    useQuery({
      queryKey: ["bulkPredictions", selectedDate, selectedHour],
      queryFn: () => predictBulk(selectedDate, selectedHour),
      enabled: !!selectedDate && selectedHour !== undefined,
    });

  // Find selected station details
  const currentStationName =
    modelStations.find((s) => s.code === selectedStationCode)?.name ||
    selectedStationCode;

  // Filter stations based on search query
  const filteredStations = modelStations.filter(
    (s) =>
      s.name.toLowerCase().includes(stationSearch.toLowerCase()) ||
      s.code.toLowerCase().includes(stationSearch.toLowerCase()),
  );

  // Helpers to get line coordinates for lines drawing on map
  const getLineCoords = (lineStations: string[]): [number, number][] => {
    return lineStations
      .map((name) => coordinateStations.find((s) => s.station_name === name))
      .filter((s): s is Station => s !== undefined)
      .map((s) => [s.lng, s.lat] as [number, number]);
  };

  // Initialize Mapbox map
  useEffect(() => {
    if (!mapContainer.current) return;

    try {
      map.current = new mapboxgl.Map({
        container: mapContainer.current,
        style: "mapbox://styles/mapbox/light-v11", // Beautiful Light theme styling to complement Light Blue UI
        center: BANGALORE_CENTER,
        zoom: 11,
      });

      map.current.on("load", () => {
        setMapLoaded(true);
      });

      map.current.addControl(new mapboxgl.NavigationControl(), "top-right");
    } catch (err) {
      console.error("Map initialization failed:", err);
    }

    return () => {
      if (map.current) {
        map.current.remove();
        map.current = null;
        setMapLoaded(false);
      }
    };
  }, [coordinateStations]);

  // Draw lines and base markers once map and stations are loaded
  useEffect(() => {
    if (!map.current || !mapLoaded || coordinateStations.length === 0) return;

    // Draw lines
    const addLine = (id: string, coords: [number, number][], color: string) => {
      if (coords.length < 2) return;

      if (map.current!.getSource(id)) {
        (map.current!.getSource(id) as mapboxgl.GeoJSONSource).setData({
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: coords },
        });
      } else {
        map.current!.addSource(id, {
          type: "geojson",
          data: {
            type: "Feature",
            properties: {},
            geometry: { type: "LineString", coordinates: coords },
          },
        });

        map.current!.addLayer({
          id: id,
          type: "line",
          source: id,
          layout: { "line-join": "round", "line-cap": "round" },
          paint: {
            "line-color": color,
            "line-width": 4,
            "line-opacity": 0.8,
          },
        });
      }
    };

    addLine(
      "purple-line",
      getLineCoords(PURPLE_LINE_STATIONS),
      LINE_COLORS.purple,
    );
    addLine(
      "green-line",
      getLineCoords(GREEN_LINE_STATIONS),
      LINE_COLORS.green,
    );
    addLine(
      "yellow-line",
      getLineCoords(YELLOW_LINE_STATIONS),
      LINE_COLORS.yellow,
    );

    // Add stations source
    if (!map.current.getSource("stations")) {
      map.current.addSource("stations", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: [],
        },
      });

      // Congestion Heat Circles
      map.current.addLayer({
        id: "station-circles",
        type: "circle",
        source: "stations",
        paint: {
          "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 7, 14, 16],
          "circle-color": [
            "step",
            ["get", "prediction"],
            "#10b981", // green (<400)
            400,
            "#3b82f6", // blue (400 - 1000)
            1000,
            "#f59e0b", // amber (1000 - 2000)
            2000,
            "#ef4444", // red (>2000)
          ],
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
          "circle-opacity": 0.85,
        },
      });

      // Station Labels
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
          "text-color": "#1f2937", // Dark gray labels for light theme map
          "text-halo-color": "#ffffff",
          "text-halo-width": 2.5,
        },
      });

      // Hover Tooltip logic
      const popup = new mapboxgl.Popup({
        closeButton: false,
        closeOnClick: false,
        className: "custom-prediction-popup",
      });

      map.current.on("mouseenter", "station-circles", (e) => {
        if (!map.current || !e.features || e.features.length === 0) return;
        map.current.getCanvas().style.cursor = "pointer";

        const feature = e.features[0];
        const coordinates = (feature.geometry as any).coordinates.slice();
        const name = feature.properties?.name;
        const predictionVal = feature.properties?.prediction || 0;

        const popupHTML = `
          <div class="p-3 bg-white border border-slate-150 rounded-lg shadow-xl font-sans text-slate-800">
            <div class="font-extrabold border-b border-slate-100 pb-1.5 mb-1.5 text-sm text-slate-900">${name}</div>
            <div class="flex items-center justify-between gap-6 text-xs">
              <span class="text-slate-500">Predicted Passengers:</span>
              <span class="font-black text-sm ${
                predictionVal >= 2000
                  ? "text-rose-600"
                  : predictionVal >= 1000
                    ? "text-amber-600"
                    : predictionVal >= 400
                      ? "text-blue-600"
                      : "text-emerald-600"
              }">${predictionVal.toLocaleString()}</span>
            </div>
          </div>
        `;

        popup.setLngLat(coordinates).setHTML(popupHTML).addTo(map.current);
      });

      map.current.on("mouseleave", "station-circles", () => {
        if (!map.current) return;
        map.current.getCanvas().style.cursor = "";
        popup.remove();
      });

      // Marker click selection
      map.current.on("click", "station-circles", (e) => {
        if (!e.features || e.features.length === 0) return;
        const name = e.features[0].properties?.name;

        // Reverse map from coordinate name to model code
        const code = Object.keys(CODE_TO_COORDINATE_NAME).find(
          (k) =>
            CODE_TO_COORDINATE_NAME[k].toLowerCase() === name.toLowerCase(),
        );
        if (code) {
          setSelectedStationCode(code);
        }
      });
    }
  }, [mapLoaded, coordinateStations]);

  // Update map source features when predictions data changes
  useEffect(() => {
    if (!map.current || !mapLoaded || coordinateStations.length === 0) return;

    const predictionMap = new Map<string, number>();
    bulkPredictions.forEach((pred) => {
      const coordName =
        CODE_TO_COORDINATE_NAME[pred.station_code] || pred.station_name;
      predictionMap.set(coordName.toLowerCase(), pred.predicted_passengers);
    });

    const geojson = {
      type: "FeatureCollection" as const,
      features: coordinateStations.map((station) => {
        const predVal =
          predictionMap.get(station.station_name.toLowerCase()) || 0;
        return {
          type: "Feature" as const,
          properties: {
            name: station.station_name,
            prediction: predVal,
          },
          geometry: {
            type: "Point" as const,
            coordinates: [station.lng, station.lat],
          },
        };
      }),
    };

    const source = map.current.getSource("stations") as mapboxgl.GeoJSONSource;
    if (source) {
      source.setData(geojson);
    }
  }, [mapLoaded, coordinateStations, bulkPredictions]);

  // Focus and fly-to selected station
  useEffect(() => {
    if (!map.current || !mapLoaded) return;

    const coordName = CODE_TO_COORDINATE_NAME[selectedStationCode];
    if (coordName) {
      const station = coordinateStations.find(
        (s) => s.station_name.toLowerCase() === coordName.toLowerCase(),
      );
      if (station) {
        map.current.flyTo({
          center: [station.lng, station.lat],
          zoom: 13,
          duration: 1200,
        });
      }
    }
  }, [selectedStationCode, mapLoaded, coordinateStations]);

  // Recommendations based on count
  const suggestions = prediction
    ? getSuggestions(prediction.predicted_passengers)
    : [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-slate-50 to-indigo-50 text-slate-800 flex flex-col font-sans">
      {/* Header */}
      <header className="border-b border-blue-100 bg-white/80 backdrop-blur-xl shadow-sm flex-shrink-0">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                onClick={onBack}
                className="flex items-center gap-2 hover:bg-blue-50 text-slate-600 hover:text-blue-700"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </Button>
              <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-blue-600 animate-pulse" />
                  Metro Operations Control Center
                </h1>
                <p className="text-xs text-slate-500">
                  AI Passenger Load Forecasting & Traffic Dispatch
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className="bg-blue-100 text-blue-800 border border-blue-200 font-medium">
                Live IST Simulation
              </Badge>
              <Badge className="bg-slate-100 text-slate-700 border border-slate-200 font-mono">
                {liveTime}
              </Badge>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Scrollable Area */}
      <main className="flex-1 overflow-y-auto px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Section 1: Selector (Station, Time, Date) */}
          <Card className="p-6 bg-white border border-blue-100 shadow-md space-y-4 hover:shadow-lg transition-shadow duration-300">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <MapPin className="w-5 h-5 text-blue-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Target Simulation Query
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Station Dropdown with Search */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Station Code (Model List)
                </Label>
                {modelStationsLoading ? (
                  <Skeleton className="h-10 bg-slate-100" />
                ) : (
                  <Select
                    value={selectedStationCode}
                    onValueChange={setSelectedStationCode}
                    onOpenChange={(open) => {
                      if (!open) setStationSearch("");
                    }}
                  >
                    <SelectTrigger className="w-full bg-white border border-slate-200 text-slate-800 focus:ring-blue-500 shadow-sm h-10 px-3">
                      <SelectValue placeholder="Select Station" />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      className="bg-white border border-slate-200 text-slate-800 max-h-60 overflow-y-auto"
                    >
                      {/* Search Input inside Dropdown */}
                      <div
                        className="p-2 border-b border-slate-100 bg-slate-50 sticky top-0 z-10"
                        onClick={(e) => e.stopPropagation()}
                        onKeyDown={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={stationSearch}
                          onChange={(e) => setStationSearch(e.target.value)}
                          placeholder="Search station..."
                          className="w-full h-8 px-2 rounded bg-white border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                      {filteredStations.map((station) => (
                        <SelectItem
                          key={station.code}
                          value={station.code}
                          className="focus:bg-blue-50 focus:text-blue-900"
                        >
                          {station.name} ({station.code})
                        </SelectItem>
                      ))}
                      {filteredStations.length === 0 && (
                        <div className="p-3 text-xs text-slate-400 text-center">
                          No matching stations
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Time Dropdown (Hour 0-23) */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Simulation Hour
                </Label>
                <Select
                  value={String(selectedHour)}
                  onValueChange={(val) => setSelectedHour(Number(val))}
                >
                  <SelectTrigger className="w-full bg-white border border-slate-200 text-slate-800 focus:ring-blue-500 shadow-sm h-10 px-3">
                    <SelectValue placeholder="Select hour" />
                  </SelectTrigger>
                  <SelectContent
                    position="popper"
                    className="bg-white border border-slate-200 text-slate-800 max-h-60 overflow-y-auto"
                  >
                    {HOURS.map((h) => (
                      <SelectItem
                        key={h.value}
                        value={String(h.value)}
                        className="focus:bg-blue-50 focus:text-blue-900"
                      >
                        {h.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Date Input */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Simulation Date
                </Label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full h-10 px-3 py-2 rounded-md bg-white border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm font-medium shadow-sm"
                />
              </div>
            </div>
          </Card>

          {/* Section 2: Prediction Display */}
          <Card className="p-6 bg-white border-blue-100/80 shadow-md overflow-hidden relative hover:shadow-lg transition-shadow duration-300">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-3xl pointer-events-none rounded-full"></div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
              {/* Count display */}
              <div className="space-y-2">
                <Badge className="bg-blue-50 text-blue-700 border border-blue-200 font-medium">
                  ML Prediction Result
                </Badge>
                <h3 className="text-3xl font-black tracking-tight text-slate-900">
                  {currentStationName}
                </h3>
                <p className="text-xs text-slate-500 font-mono">
                  Station Code: {selectedStationCode} • Hour: {selectedHour}:00
                  • Date: {selectedDate}
                </p>

                {predictionLoading ? (
                  <div className="pt-4 space-y-2">
                    <Skeleton className="h-14 w-48 bg-slate-100" />
                    <Skeleton className="h-4 w-36 bg-slate-100" />
                  </div>
                ) : predictionError ? (
                  <div className="text-rose-600 text-sm font-medium flex items-center gap-2 pt-2">
                    <AlertTriangle className="w-4 h-4" />
                    Failed to load forecast data
                  </div>
                ) : prediction ? (
                  <div className="pt-2">
                    <div className="flex items-baseline gap-2">
                      <span
                        className={`text-5xl font-black tracking-tight ${
                          prediction.predicted_passengers >= 2000
                            ? "text-rose-600"
                            : prediction.predicted_passengers >= 1000
                              ? "text-amber-600"
                              : prediction.predicted_passengers >= 400
                                ? "text-blue-600"
                                : "text-emerald-600"
                        }`}
                      >
                        {prediction.predicted_passengers.toLocaleString()}
                      </span>
                      <span className="text-slate-500 text-sm font-semibold">
                        predicted passengers
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Suggestions */}
              <div className="flex-1 md:max-w-md space-y-3">
                <h4 className="text-xs font-bold text-slate-500 tracking-wider uppercase flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  Dynamic Operational Dispatch Actions
                </h4>

                {predictionLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-16 w-full bg-slate-100" />
                    <Skeleton className="h-16 w-full bg-slate-100" />
                  </div>
                ) : suggestions.length > 0 ? (
                  <div className="space-y-2">
                    {suggestions.map((s, idx) => {
                      const Icon = s.icon;
                      return (
                        <div
                          key={idx}
                          className={`p-3 rounded-lg border flex items-start gap-3 transition-all ${s.color}`}
                        >
                          <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <h5 className="text-xs font-extrabold uppercase tracking-wide">
                              {s.title}
                            </h5>
                            <p className="text-xs opacity-90 mt-0.5">
                              {s.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-slate-400 text-xs italic">
                    Select a valid station and simulation inputs to load
                    operation recommendations.
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Section 3: Mapbox */}
          <Card className="p-6 bg-white border-blue-100/80 shadow-md space-y-4 hover:shadow-lg transition-shadow duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  Network Flow Congestion Heat Map
                </h3>
                <p className="text-xs text-slate-500">
                  Hover over station nodes to inspect predicted passenger flow
                  at the selected simulation time
                </p>
              </div>
              <div className="flex items-center gap-4 text-[10px] text-slate-500">
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500"></div>
                  <span>&lt;400</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500"></div>
                  <span>400-1K</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-500"></div>
                  <span>1K-2K</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-rose-500"></div>
                  <span>&gt;2K</span>
                </div>
              </div>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-blue-100 shadow-inner bg-slate-50">
              <div
                ref={mapContainer}
                className="w-full"
                style={{ height: "480px" }}
              />
              {bulkPredictionsLoading && (
                <div className="absolute inset-0 bg-slate-55/60 backdrop-blur-sm flex items-center justify-center">
                  <div className="flex items-center gap-2 text-blue-600 font-medium">
                    <div className="animate-spin w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                    Simulating Network Load...
                  </div>
                </div>
              )}
            </div>

            {/* Network map legend */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-4 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-1.5 rounded-full"
                  style={{ backgroundColor: LINE_COLORS.purple }}
                ></div>
                <span className="font-medium text-slate-600">Purple Line</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-1.5 rounded-full"
                  style={{ backgroundColor: LINE_COLORS.green }}
                ></div>
                <span className="font-medium text-slate-600">Green Line</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="w-3 h-1.5 rounded-full"
                  style={{ backgroundColor: LINE_COLORS.yellow }}
                ></div>
                <span className="font-medium text-slate-600">Yellow Line</span>
              </div>
              <div className="text-slate-300">|</div>
              <div className="text-slate-500 italic text-[11px]">
                Click on any station marker node to select it for detail
                analysis.
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
}
