import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { getStations, compareRoute, getThreshold, getEquilibriumGraph } from '@/lib/api'
import { Zap, Car, Train, AlertCircle, TrendingDown } from 'lucide-react'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ReferenceDot
} from 'recharts'

interface RouteAnalyzerProps {
  source: string
  setSource: (value: string) => void
  destination: string
  setDestination: (value: string) => void
  lastMile: number
  setLastMile: (value: number) => void
}

export default function RouteAnalyzer({ source, setSource, destination, setDestination, lastMile, setLastMile }: RouteAnalyzerProps) {
  const [mileage, setMileage] = useState(15)
  const [fuelPrice, setFuelPrice] = useState(105)
  const [extraCost, setExtraCost] = useState(30)

  // Fetch stations
  const { data: stations = [], isLoading: stationsLoading } = useQuery({
    queryKey: ['stations'],
    queryFn: getStations,
  })

  // Fetch comparison result - DISABLED AUTO-RUN
  const { data: result, isLoading: resultLoading, error, refetch } = useQuery({
    queryKey: ['compare', source, destination, lastMile, mileage, fuelPrice, extraCost],
    queryFn: () => compareRoute({
      source,
      destination,
      last_mile_km: lastMile,
      car_config: {
        mileage,
        fuel_price: fuelPrice,
        extra_cost: extraCost,
      },
    }),
    enabled: false, // Disabled auto-run - user must click button
  })

  // Fetch threshold
  const { data: thresholdData } = useQuery({
    queryKey: ['threshold', source, destination],
    queryFn: () => getThreshold(source, destination),
    enabled: !!source && !!destination && source !== destination,
  })

  // Fetch equilibrium graph data
  const { data: graphData } = useQuery({
    queryKey: ['equilibrium-graph', source, destination],
    queryFn: () => getEquilibriumGraph(source, destination, 0.0, 10.0, 0.2),
    enabled: !!source && !!destination && source !== destination,
  })

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">Route Analyzer</h2>
        <p className="text-sm text-gray-600 mt-1">Compare metro vs car costs for your daily commute</p>
      </div>

      {/* Station Selection */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wider text-gray-700 uppercase">Origin Metro</Label>
          <Select value={source} onValueChange={setSource} disabled={stationsLoading}>
            <SelectTrigger className="bg-white border-gray-300">
              <SelectValue placeholder="Select origin" />
            </SelectTrigger>
            <SelectContent>
              {stations.map((station) => (
                <SelectItem key={station.station_name} value={station.station_name}>
                  {station.station_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label className="text-xs font-semibold tracking-wider text-gray-700 uppercase">Destination Metro</Label>
          <Select value={destination} onValueChange={setDestination} disabled={stationsLoading}>
            <SelectTrigger className="bg-white border-gray-300">
              <SelectValue placeholder="Select destination" />
            </SelectTrigger>
            <SelectContent>
              {stations.map((station) => (
                <SelectItem key={station.station_name} value={station.station_name}>
                  {station.station_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Last Mile Distance */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold tracking-wider text-gray-700 uppercase">
          Last-Mile Distance (km)
        </Label>
        <Input
          type="number"
          min={0}
          max={10}
          step={0.1}
          value={lastMile}
          onChange={(e) => setLastMile(Number(e.target.value))}
          className="bg-white border-gray-300"
        />
        <p className="text-xs text-gray-500">Distance from home to metro + metro to final destination</p>
      </div>

      {/* Car Configuration */}
      <div className="pt-4 border-t border-gray-200">
        <h3 className="text-sm font-semibold text-gray-800 mb-3 flex items-center gap-2">
          <Zap className="w-4 h-4 text-emerald-600" />
          Car Configuration
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-semibold tracking-wider text-gray-600 uppercase">
              Mileage (km/l)
            </Label>
            <Input
              type="number"
              value={mileage}
              onChange={(e) => setMileage(Number(e.target.value))}
              className="bg-white border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-semibold tracking-wider text-gray-600 uppercase">
              Fuel (₹/L)
            </Label>
            <Input
              type="number"
              value={fuelPrice}
              onChange={(e) => setFuelPrice(Number(e.target.value))}
              className="bg-white border-gray-300"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[10px] font-semibold tracking-wider text-gray-600 uppercase">
              Extra (₹)
            </Label>
            <Input
              type="number"
              value={extraCost}
              onChange={(e) => setExtraCost(Number(e.target.value))}
              className="bg-white border-gray-300"
            />
          </div>
        </div>
      </div>

      {/* Compare Button */}
      <button
        onClick={() => refetch()}
        disabled={!source || !destination || source === destination || resultLoading}
        className="w-full py-3 px-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {resultLoading ? 'Analyzing...' : 'Compare Routes'}
      </button>

      {/* Loading State */}
      {resultLoading && (
        <div className="flex justify-center py-4">
          <div className="flex items-center gap-2 text-indigo-600 font-medium">
            <div className="animate-spin w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
            Analyzing Route...
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !resultLoading && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {(error as any)?.response?.data?.error || 'Failed to analyze route. Please check if stations are connected.'}
          </AlertDescription>
        </Alert>
      )}

      {/* Results */}
      {result && !resultLoading && !error && (
        <div className="space-y-4 pt-4 border-t border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className={`p-5 flex flex-col items-center justify-center transition-transform hover:scale-105 ${
              result.winner === 'metro' 
                ? 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-300 shadow-lg' 
                : 'bg-white border-gray-200'
            }`}>
              <Train className="w-6 h-6 mb-2 text-indigo-600" />
              <p className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-1">Metro + Last-Mile</p>
              <p className={`text-3xl font-bold ${result.winner === 'metro' ? 'text-indigo-600' : 'text-gray-800'}`}>
                ₹{result.metro_cost.toFixed(2)}
              </p>
            </Card>

            <Card className={`p-5 flex flex-col items-center justify-center transition-transform hover:scale-105 ${
              result.winner === 'car' 
                ? 'bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-300 shadow-lg' 
                : 'bg-white border-gray-200'
            }`}>
              <Car className="w-6 h-6 mb-2 text-emerald-600" />
              <p className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-1">Personal Car</p>
              <p className={`text-3xl font-bold ${result.winner === 'car' ? 'text-emerald-600' : 'text-gray-800'}`}>
                ₹{result.car_cost.toFixed(2)}
              </p>
            </Card>

            <Card className="p-5 bg-gradient-to-br from-gray-50 to-gray-100 border-gray-300 flex flex-col items-center justify-center relative overflow-hidden group">
              <TrendingDown className="w-6 h-6 mb-2 text-gray-700" />
              <p className="text-xs font-medium text-gray-600 uppercase tracking-widest mb-1">Winner</p>
              <p className="text-2xl font-black text-gray-900">{result.winner.toUpperCase()}</p>
              <Badge className="mt-2 bg-gray-200 text-gray-800 hover:bg-gray-300">
                Saves ₹{Math.abs(result.metro_cost - result.car_cost).toFixed(2)}
              </Badge>
            </Card>
          </div>

          {/* Cost Curves Chart */}
          {graphData && (
            <Card className="p-5 bg-white border border-blue-100 shadow-md">
              <h4 className="text-sm font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-indigo-600" />
                Cost Equilibrium Curve
              </h4>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={graphData.points}
                    margin={{ top: 10, right: 20, left: -10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis 
                      dataKey="last_mile" 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      unit=" km"
                    />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tick={{ fill: '#6b7280', fontSize: 11 }}
                      unit=" ₹"
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      labelFormatter={(value) => `Last Mile: ${value} km`}
                      formatter={(value: any, name: any) => [
                        `₹${Number(value).toFixed(2)}`, 
                        name === 'metro_cost' ? 'Metro + Feeder' : 'Personal Car'
                      ]}
                    />
                    <Legend 
                      verticalAlign="top" 
                      height={36} 
                      iconType="circle"
                      iconSize={8}
                      formatter={(value) => value === 'metro_cost' ? 'Metro + Feeder Cost' : 'Car Cost'}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="metro_cost" 
                      stroke="#4f46e5" 
                      strokeWidth={3} 
                      dot={false}
                      activeDot={{ r: 6 }} 
                    />
                    <Line 
                      type="monotone" 
                      dataKey="car_cost" 
                      stroke="#059669" 
                      strokeWidth={3} 
                      dot={false}
                      activeDot={{ r: 6 }} 
                    />
                    {graphData.equilibrium.distance > 0 && (
                      <ReferenceLine 
                        x={graphData.equilibrium.distance} 
                        stroke="#e11d48" 
                        strokeDasharray="3 3"
                      />
                    )}
                    {graphData.equilibrium.distance > 0 && (
                      <ReferenceDot 
                        x={graphData.equilibrium.distance} 
                        y={graphData.equilibrium.metro_cost} 
                        r={6} 
                        fill="#e11d48" 
                        stroke="#ffffff" 
                        strokeWidth={2} 
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Favored Regions Details */}
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className={`p-3 rounded-lg border ${
                  lastMile <= graphData.equilibrium.distance 
                    ? 'bg-indigo-50/50 border-indigo-200 shadow-sm' 
                    : 'bg-gray-50/50 border-gray-100'
                }`}>
                  <p className="text-xs font-semibold text-indigo-700 uppercase tracking-wider mb-1">
                    Metro Favored Region
                  </p>
                  <p className="text-xs text-gray-700">
                    {graphData.equilibrium.distance > 0 
                      ? `Last-mile up to ${graphData.equilibrium.distance} km.` 
                      : 'None (Car is always cheaper).'}
                  </p>
                </div>

                <div className={`p-3 rounded-lg border ${
                  lastMile > graphData.equilibrium.distance 
                    ? 'bg-emerald-50/50 border-emerald-200 shadow-sm' 
                    : 'bg-gray-50/50 border-gray-100'
                }`}>
                  <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
                    Car Favored Region
                  </p>
                  <p className="text-xs text-gray-700">
                    {graphData.equilibrium.distance > 0 
                      ? `Last-mile beyond ${graphData.equilibrium.distance} km.` 
                      : 'Entire range (0 km onwards).'}
                  </p>
                </div>
              </div>
            </Card>
          )}

          {/* Threshold Info */}
          {thresholdData && (
            <Alert className={`${
              lastMile > thresholdData.threshold_km 
                ? 'bg-amber-50 border-amber-300 text-amber-800' 
                : 'bg-emerald-50 border-emerald-300 text-emerald-800'
            }`}>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {lastMile > thresholdData.threshold_km
                  ? `Distance exceeds optimal metro threshold (${thresholdData.threshold_km}km)`
                  : `Within optimal metro threshold (${thresholdData.threshold_km}km)`}
              </AlertDescription>
            </Alert>
          )}
        </div>
      )}
    </div>
  )
}
