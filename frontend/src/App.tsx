import { useState } from "react";
import Landing from "./pages/Landing";
import AuthorityDashboard from "./pages/AuthorityDashboard";
import RouteAnalyzer from "./components/RouteAnalyzer";
import MapView from "./components/MapView";
import MatrixView from "./components/MatrixView";
import StationZone from "./components/StationZone";
import NetworkExplorer from "./components/NetworkExplorer";
import { BarChart3, Route, ArrowLeft, Network } from "lucide-react";
import "./App.css";

function App() {
  const [mode, setMode] = useState<"landing" | "user" | "authority">("landing");
  const [source, setSource] = useState("Majestic");
  const [destination, setDestination] = useState("Banashankari");
  const [lastMile, setLastMile] = useState(2);
  const [activeView, setActiveView] = useState<"analyzer" | "matrix" | "explorer">(
    "analyzer",
  );

  // Show landing page
  if (mode === "landing") {
    return <Landing onSelectMode={setMode} />;
  }

  // Show authority dashboard
  if (mode === "authority") {
    return <AuthorityDashboard onBack={() => setMode("landing")} />;
  }

  // Show user dashboard (existing app)
  return (
    <div className="min-h-screen h-screen bg-gradient-to-br from-blue-50 via-blue-100 to-cyan-50 flex overflow-hidden">
      {/* Left Sidebar Navigation - Fixed, Full Height */}
      <aside className="w-64 bg-white border-r border-blue-200 shadow-lg flex flex-col h-screen flex-shrink-0">
        {/* Logo/Header */}
        <div className="p-6 border-b border-blue-200 flex-shrink-0">
          <h1 className="text-xl font-black tracking-tight text-gray-900">
            TransitCost
          </h1>
          <p className="text-xs text-gray-600 mt-1">Bangalore Metro Analyzer</p>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button
            onClick={() => setActiveView("analyzer")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeView === "analyzer"
                ? "bg-blue-100 text-blue-700 font-semibold shadow-sm"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Route className="w-5 h-5" />
            <span>Route Analyzer</span>
          </button>

          <button
            onClick={() => setActiveView("matrix")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeView === "matrix"
                ? "bg-blue-100 text-blue-700 font-semibold shadow-sm"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>Cost Matrix</span>
          </button>

          <button
            onClick={() => setActiveView("explorer")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              activeView === "explorer"
                ? "bg-blue-100 text-blue-700 font-semibold shadow-sm"
                : "text-gray-700 hover:bg-gray-100"
            }`}
          >
            <Network className="w-5 h-5" />
            <span>Network Explorer</span>
          </button>
        </nav>

        {/* Back to Landing & Footer Status */}
        <div className="p-4 border-t border-blue-200 space-y-3 flex-shrink-0">
          <button
            onClick={() => setMode("landing")}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-all text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-xs font-medium text-emerald-700">
              Backend Connected
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area - Scrollable */}
      <main className="flex-1 overflow-y-auto h-screen">
        {/* Route Analyzer View */}
        {activeView === "analyzer" && (
          <div className="p-8">
            <div className="max-w-7xl mx-auto">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Route Analyzer
                </h2>
                <p className="text-gray-600">
                  Compare metro vs car costs for specific routes
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-6">
                  <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6">
                    <RouteAnalyzer
                      source={source}
                      setSource={setSource}
                      destination={destination}
                      setDestination={setDestination}
                      lastMile={lastMile}
                      setLastMile={setLastMile}
                    />
                  </div>
                  <div className="bg-white rounded-2xl shadow-lg border border-blue-100">
                    <MapView
                      selectedStation={source}
                      destinationStation={destination}
                    />
                  </div>
                </div>
                <div className="space-y-6">
                  <StationZone source={source} type="source" />
                  <StationZone source={destination} type="destination" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cost Matrix View */}
        {activeView === "matrix" && (
          <div className="p-8 h-full">
            <div className="max-w-7xl mx-auto h-full flex flex-col">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Cost Matrix
                </h2>
                <p className="text-gray-600">
                  System-wide cost comparison across all routes
                </p>
              </div>

              <div className="bg-white rounded-2xl shadow-lg border border-blue-100 p-6 flex-1">
                <MatrixView lastMile={lastMile} setLastMile={setLastMile} />
              </div>
            </div>
          </div>
        )}

        {/* Network Explorer View */}
        {activeView === "explorer" && (
          <div className="h-full flex flex-col">
            <div className="flex-1 min-h-0 overflow-y-auto">
              <NetworkExplorer />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
