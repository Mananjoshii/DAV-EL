import { useState, useEffect, useMemo, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getStations, getNetworkEdges, getReachableStations } from '@/lib/api'
import { PURPLE_LINE_STATIONS, GREEN_LINE_STATIONS, YELLOW_LINE_STATIONS, LINE_COLORS } from '@/lib/constants'
import { Network, Info, Sliders, MapPin, Layers, CheckCircle2 } from 'lucide-react'

export default function NetworkExplorer() {
  const [hopLimit, setHopLimit] = useState(2)
  const [activeStation, setActiveStation] = useState<string | null>(null)
  const [isLocked, setIsLocked] = useState(false)
  const [hoveredNode, setHoveredNode] = useState<string | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })

  // Dimensions of SVG container
  const width = 800
  const height = 650

  // Fetch stations list
  const { data: stations = [], isLoading: stationsLoading } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  })

  // Fetch all edges to draw the base graph
  const { data: edges = [], isLoading: edgesLoading } = useQuery({
    queryKey: ['network-edges'],
    queryFn: getNetworkEdges,
  })

  // Fetch reachable data from backend when a station is selected/hovered
  const { data: reachableData, isLoading: reachableLoading } = useQuery({
    queryKey: ['reachable-network', activeStation, hopLimit],
    queryFn: () => getReachableStations(activeStation!, hopLimit),
    enabled: !!activeStation,
  })

  // Build client-side adjacency list for instant calculations on hover
  const adjList = useMemo(() => {
    const list: Record<string, string[]> = {}
    edges.forEach(e => {
      if (!list[e.from_station]) list[e.from_station] = []
      if (!list[e.to_station]) list[e.to_station] = []
      list[e.from_station].push(e.to_station)
      list[e.to_station].push(e.from_station)
    });
    return list
  }, [edges])

  // Local helper for fast BFS count
  const getReachableCount = (startNode: string, maxHops: number) => {
    if (!adjList[startNode]) return 0
    const visited = new Set<string>([startNode])
    const queue: [string, number][] = [[startNode, 0]]
    
    let head = 0
    while (head < queue.length) {
      const [node, hops] = queue[head]
      head++
      
      if (hops >= maxHops) continue
      
      const neighbors = adjList[node] || []
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor)
          queue.push([neighbor, hops + 1])
        }
      }
    }
    return visited.size - 1 // exclude source station
  }

  // Find line details for a station
  const getStationLineDetails = (name: string) => {
    const lines = []
    if (PURPLE_LINE_STATIONS.includes(name)) lines.push("Purple")
    if (GREEN_LINE_STATIONS.includes(name)) lines.push("Green")
    if (YELLOW_LINE_STATIONS.includes(name)) lines.push("Yellow")
    
    if (lines.length > 1) {
      return { name: `${lines.join(" / ")} Interchange`, color: "#1e1b4b", isInterchange: true }
    } else if (lines.length === 1) {
      const line = lines[0]
      const color = line === "Purple" ? LINE_COLORS.purple : line === "Green" ? LINE_COLORS.green : LINE_COLORS.yellow
      return { name: `${line} Line`, color, isInterchange: false }
    }
    return { name: "Planned Extension", color: "#9ca3af", isInterchange: false }
  }

  // Calculate coordinates bounds
  const bounds = useMemo(() => {
    if (stations.length === 0) return null
    const lats = stations.map(s => s.lat)
    const lngs = stations.map(s => s.lng)
    return {
      minLat: Math.min(...lats),
      maxLat: Math.max(...lats),
      minLng: Math.min(...lngs),
      maxLng: Math.max(...lngs)
    }
  }, [stations])

  // Scale lat/lng to SVG space
  const scale = (lng: number, lat: number) => {
    if (!bounds) return { x: 0, y: 0 }
    const { minLat, maxLat, minLng, maxLng } = bounds
    
    const paddingX = width * 0.08
    const paddingY = height * 0.08
    
    const x = paddingX + ((lng - minLng) / (maxLng - minLng)) * (width - 2 * paddingX)
    const y = height - paddingY - ((lat - minLat) / (maxLat - minLat)) * (height - 2 * paddingY)
    
    return { x, y }
  }

  // Format edge coordinates
  const edgeCoords = useMemo(() => {
    return edges.map(edge => {
      const fromNode = stations.find(s => s.station_name === edge.from_station)
      const toNode = stations.find(s => s.station_name === edge.to_station)
      if (!fromNode || !toNode) return null
      
      const fromPos = scale(fromNode.lng, fromNode.lat)
      const toPos = scale(toNode.lng, toNode.lat)
      
      // Compute color
      let color = "#cbd5e1" // default slate-300
      const fromLines = [
        PURPLE_LINE_STATIONS.includes(fromNode.station_name) ? "purple" : null,
        GREEN_LINE_STATIONS.includes(fromNode.station_name) ? "green" : null,
        YELLOW_LINE_STATIONS.includes(fromNode.station_name) ? "yellow" : null
      ].filter(Boolean)
      
      const toLines = [
        PURPLE_LINE_STATIONS.includes(toNode.station_name) ? "purple" : null,
        GREEN_LINE_STATIONS.includes(toNode.station_name) ? "green" : null,
        YELLOW_LINE_STATIONS.includes(toNode.station_name) ? "yellow" : null
      ].filter(Boolean)
      
      const commonLine = fromLines.find(l => toLines.includes(l))
      if (commonLine) {
        color = commonLine === "purple" ? LINE_COLORS.purple : commonLine === "green" ? LINE_COLORS.green : LINE_COLORS.yellow
      }
      
      return {
        key: `${edge.from_station}-${edge.to_station}`,
        from: edge.from_station,
        to: edge.to_station,
        x1: fromPos.x,
        y1: fromPos.y,
        x2: toPos.x,
        y2: toPos.y,
        color
      }
    }).filter(Boolean)
  }, [edges, stations, bounds])

  // Sets for highlighting/dimming
  const activeReachableSet = useMemo(() => {
    const set = new Set<string>()
    if (activeStation) {
      set.add(activeStation)
      if (reachableData?.reachable_stations) {
        reachableData.reachable_stations.forEach(s => set.add(s.station_name))
      }
    }
    return set
  }, [activeStation, reachableData])

  const activeEdgesSet = useMemo(() => {
    const set = new Set<string>()
    if (reachableData?.edges) {
      reachableData.edges.forEach(e => {
        set.add([e.from_station, e.to_station].sort().join('-'))
      })
    }
    return set
  }, [reachableData])

  // Manage cursor move for custom tooltip
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    })
  }

  const handleNodeClick = (name: string) => {
    setActiveStation(name)
    setIsLocked(true)
  }

  const handleNodeMouseEnter = (name: string) => {
    setHoveredNode(name)
    if (!isLocked) {
      setActiveStation(name)
    }
  }

  const handleNodeMouseLeave = () => {
    setHoveredNode(null)
    if (!isLocked) {
      setActiveStation(null)
    }
  }

  const clearSelection = () => {
    setIsLocked(false)
    setActiveStation(null)
    setHoveredNode(null)
  }

  const isLoading = stationsLoading || edgesLoading

  if (isLoading) {
    return (
      <div className="p-8 space-y-6">
        <Skeleton className="h-10 w-1/3" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-[600px] rounded-2xl" />
          <Skeleton className="h-[600px] rounded-2xl" />
        </div>
      </div>
    )
  }

  // Active station details
  const activeLine = activeStation ? getStationLineDetails(activeStation) : null
  const reachableCount = activeStation ? getReachableCount(activeStation, hopLimit) : 0

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
              <Network className="w-6 h-6 text-indigo-600 animate-pulse" />
              Interactive Metro Network Explorer
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Hover over or click stations to explore direct connectivity paths and analyze accessibility zones.
            </p>
          </div>
        </div>

        {/* Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Visualizer Panel */}
          <Card className="lg:col-span-2 p-6 bg-white border border-blue-100 shadow-xl overflow-hidden flex flex-col relative select-none">
            {/* SVG controls overlay */}
            <div className="absolute top-6 left-6 z-10 bg-white/95 backdrop-blur-md p-3 border border-slate-100 rounded-xl shadow-md space-y-2 max-w-xs">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-indigo-500" />
                Connectivity Depth
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3].map((h) => (
                  <button
                    key={h}
                    onClick={() => setHopLimit(h)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-all ${
                      hopLimit === h
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {h} {h === 1 ? 'Hop' : 'Hops'}
                  </button>
                ))}
                <button
                  onClick={() => setHopLimit(4)}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md border transition-all ${
                    ![1, 2, 3].includes(hopLimit)
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  Custom
                </button>
              </div>
              
              {![1, 2, 3].includes(hopLimit) && (
                <div className="space-y-1 pt-1.5">
                  <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                    <span>Limit: {hopLimit} hops</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={hopLimit}
                    onChange={(e) => setHopLimit(Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                </div>
              )}
            </div>

            {isLocked && (
              <div className="absolute top-6 right-6 z-10 bg-amber-50/95 backdrop-blur-md px-3 py-1.5 border border-amber-200 rounded-xl shadow-md flex items-center gap-2 text-xs font-semibold text-amber-800">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                Locked: {activeStation}
                <button
                  onClick={clearSelection}
                  className="ml-1.5 bg-amber-200/50 hover:bg-amber-200 px-1 rounded text-amber-900 transition-colors"
                >
                  Clear
                </button>
              </div>
            )}

            {/* SVG Graph Canvas */}
            <div className="w-full flex justify-center bg-slate-50 rounded-xl border border-slate-100 relative overflow-hidden">
              <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                className="w-full h-auto cursor-crosshair"
                onMouseMove={handleMouseMove}
              >
                {/* 1. Draw all edges */}
                {edgeCoords.map((edge) => {
                  if (!edge) return null
                  const edgeKey = [edge.from, edge.to].sort().join('-')
                  const isHighlighted = activeStation ? activeEdgesSet.has(edgeKey) : false
                  const isDimmed = activeStation && !isHighlighted
                  
                  return (
                    <line
                      key={edge.key}
                      x1={edge.x1}
                      y1={edge.y1}
                      x2={edge.x2}
                      y2={edge.y2}
                      stroke={isHighlighted ? '#3b82f6' : edge.color}
                      strokeWidth={isHighlighted ? 4.5 : 2.5}
                      strokeLinecap="round"
                      opacity={isHighlighted ? 1.0 : isDimmed ? 0.08 : 0.65}
                      className="transition-all duration-300"
                    />
                  )}
                )}

                {/* 2. Draw all nodes */}
                {stations.map((station) => {
                  const pos = scale(station.lng, station.lat)
                  const isHovered = hoveredNode === station.station_name
                  const isActive = activeStation === station.station_name
                  const isReachable = activeStation ? activeReachableSet.has(station.station_name) : false
                  
                  const isDimmed = activeStation && !isReachable
                  const lineDetails = getStationLineDetails(station.station_name)
                  
                  let radius = 6.5
                  let fill = lineDetails.color
                  let stroke = '#ffffff'
                  let strokeWidth = 2
                  
                  if (isActive) {
                    radius = 11
                    fill = '#ef4444' // Crimson for source
                    stroke = '#ffffff'
                    strokeWidth = 3
                  } else if (isReachable) {
                    radius = 9
                    fill = '#3b82f6' // Blue for reachable
                    stroke = '#ffffff'
                    strokeWidth = 2.5
                  } else if (isHovered) {
                    radius = 9
                    fill = lineDetails.color
                    stroke = '#ffffff'
                    strokeWidth = 2
                  }

                  const shouldShowLabel = 
                    isHovered || 
                    isActive || 
                    (isReachable && activeReachableSet.size <= 25) // Prevent clutter if too many reachable

                  return (
                    <g key={station.station_name} className="transition-all duration-300">
                      <circle
                        cx={pos.x}
                        cy={pos.y}
                        r={radius}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={strokeWidth}
                        opacity={isDimmed ? 0.15 : 1.0}
                        onMouseEnter={() => handleNodeMouseEnter(station.station_name)}
                        onMouseLeave={handleNodeMouseLeave}
                        onClick={() => handleNodeClick(station.station_name)}
                        className={`transition-all duration-300 hover:scale-125 cursor-pointer filter drop-shadow-sm ${
                          isActive ? 'ring-4 ring-red-500/20' : ''
                        }`}
                      />
                      {shouldShowLabel && (
                        <g transform={`translate(${pos.x}, ${pos.y - 12})`}>
                          <rect
                            x={-((station.station_name.length * 6) / 2) - 4}
                            y={-12}
                            width={station.station_name.length * 6 + 8}
                            height={16}
                            rx={4}
                            fill="#ffffff"
                            stroke={isActive ? '#ef4444' : isReachable ? '#3b82f6' : '#cbd5e1'}
                            strokeWidth={1}
                            className="filter drop-shadow-md"
                          />
                          <text
                            x={0}
                            y={0}
                            textAnchor="middle"
                            fill="#1e293b"
                            fontSize={9}
                            fontWeight="bold"
                          >
                            {station.station_name}
                          </text>
                        </g>
                      )}
                    </g>
                  )
                })}
              </svg>

              {/* Floating Tooltip */}
              {hoveredNode && (
                <div
                  className="absolute pointer-events-none bg-white/95 border border-slate-200 p-3 rounded-lg shadow-xl text-xs space-y-1 z-20 backdrop-blur-md"
                  style={{ left: mousePos.x + 15, top: mousePos.y + 15 }}
                >
                  <p className="font-bold text-slate-800">{hoveredNode}</p>
                  <p className="text-[10px] text-slate-500 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getStationLineDetails(hoveredNode).color }}></span>
                    {getStationLineDetails(hoveredNode).name}
                  </p>
                  <p className="text-slate-600 font-medium pt-0.5">
                    Reachable within {hopLimit} {hopLimit === 1 ? 'hop' : 'hops'}:{' '}
                    <span className="font-bold text-indigo-600">
                      {getReachableCount(hoveredNode, hopLimit)}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Map Legend */}
            <div className="flex flex-wrap items-center justify-center gap-5 mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LINE_COLORS.purple }}></span>
                Purple Line
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LINE_COLORS.green }}></span>
                Green Line
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: LINE_COLORS.yellow }}></span>
                Yellow Line
              </div>
              <div className="w-px h-3.5 bg-slate-200"></div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                Active Source
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
                Reachable (≤ {hopLimit} hops)
              </div>
            </div>
          </Card>

          {/* Details & Reachable List Panel */}
          <Card className="p-6 bg-white border border-blue-100 shadow-xl flex flex-col h-[716px] overflow-hidden">
            {!activeStation ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-2">
                <Info className="w-10 h-10 text-slate-300" />
                <h3 className="font-semibold text-slate-700 text-sm">No Station Selected</h3>
                <p className="text-xs text-slate-500">
                  Hover over any node in the graph map to see instant metrics, or click to lock details and view the list of reachable stations.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col overflow-hidden space-y-5">
                {/* Station card header */}
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold uppercase tracking-wider">
                    <MapPin className="w-3.5 h-3.5" />
                    Selected Station
                  </div>
                  <h3 className="text-xl font-black text-slate-900">{activeStation}</h3>
                  <div className="flex items-center gap-2">
                    <Badge style={{ backgroundColor: activeLine?.color }} className="text-white hover:opacity-95">
                      {activeLine?.name}
                    </Badge>
                  </div>
                </div>

                {/* Reachable summary */}
                <div className="bg-indigo-50/70 border border-indigo-100 p-4 rounded-xl space-y-1 shadow-sm flex-shrink-0">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-indigo-700">Reachable Network</p>
                  <p className="text-3xl font-black text-indigo-950">
                    {reachableCount}{' '}
                    <span className="text-xs font-semibold text-indigo-600 normal-case">
                      stations within {hopLimit} {hopLimit === 1 ? 'hop' : 'hops'}
                    </span>
                  </p>
                </div>

                {/* Reachable Station List */}
                <div className="flex-1 flex flex-col overflow-hidden min-h-0">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5 flex-shrink-0">
                    <Layers className="w-3.5 h-3.5 text-slate-400" />
                    Reachable Stations Map
                  </h4>
                  
                  {reachableLoading ? (
                    <div className="flex-1 flex items-center justify-center py-6">
                      <div className="flex items-center gap-2 text-indigo-600 font-medium">
                        <div className="animate-spin w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
                        Fetching reachable list...
                      </div>
                    </div>
                  ) : reachableData?.reachable_stations && reachableData.reachable_stations.length > 0 ? (
                    <div className="flex-1 overflow-y-auto pr-1 space-y-4">
                      {/* Group stations by hop count */}
                      {Array.from({ length: hopLimit }).map((_, idx) => {
                        const h = idx + 1
                        const stationsInHop = reachableData.reachable_stations.filter(s => s.hop_count === h)
                        if (stationsInHop.length === 0) return null
                        
                        return (
                          <div key={h} className="space-y-1.5">
                            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-blue-500" />
                              {h} {h === 1 ? 'Hop' : 'Hops'} Away ({stationsInHop.length})
                            </h5>
                            <div className="grid grid-cols-1 gap-1.5 pl-4">
                              {stationsInHop.map(st => {
                                const stLine = getStationLineDetails(st.station_name)
                                return (
                                  <div
                                    key={st.station_name}
                                    className="flex items-center justify-between p-2 rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 transition-colors text-xs"
                                  >
                                    <span className="font-semibold text-slate-700">{st.station_name}</span>
                                    <span
                                      className="w-2 h-2 rounded-full filter drop-shadow-sm"
                                      style={{ backgroundColor: stLine.color }}
                                      title={stLine.name}
                                    />
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
                      No reachable stations found.
                    </div>
                  )}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}
