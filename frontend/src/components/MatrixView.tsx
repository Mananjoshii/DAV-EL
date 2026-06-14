import { useQuery } from '@tanstack/react-query'
import { getMatrix } from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AlertCircle } from 'lucide-react'

interface MatrixViewProps {
  lastMile: number
  setLastMile: (value: number) => void
}

export default function MatrixView({ lastMile, setLastMile }: MatrixViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['matrix', lastMile],
    queryFn: () => getMatrix(lastMile),
  })

  if (isLoading) {
    return (
      <div className="h-full flex flex-col space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="flex-1 w-full" />
      </div>
    )
  }

  if (error || !data?.data || data.data.length === 0) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          Failed to load matrix data. Please ensure backend is running.
        </AlertDescription>
      </Alert>
    )
  }

  const matrix = data.data

  // Get unique stations
  const stations = Array.from(
    new Set([
      ...matrix.map((r) => r.source),
      ...matrix.map((r) => r.destination),
    ])
  ).sort()

  // Build lookup map
  const lookup = new Map<string, 'metro' | 'car'>()
  matrix.forEach((r) => {
    lookup.set(`${r.source}-${r.destination}`, r.winner)
  })

  // Calculate insights
  const total = matrix.length
  const metroWins = matrix.filter((r) => r.winner === 'metro').length
  const carWins = matrix.filter((r) => r.winner === 'car').length
  const metroPct = ((metroWins / total) * 100).toFixed(1)
  const carPct = ((carWins / total) * 100).toFixed(1)

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900">Network Competitiveness</h2>
          <p className="text-xs text-gray-600 mt-1">
            System-wide analysis based on last-mile radius
          </p>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider">
            Last-Mile Distance (km)
          </Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={0}
              max={10}
              step={0.1}
              value={lastMile}
              onChange={(e) => setLastMile(Number(e.target.value))}
              className="w-24 bg-white border-gray-300"
            />
          </div>
        </div>
      </div>

      {/* Insight Badges */}
      <div className="flex gap-4 mb-6">
        <Card className="flex-1 bg-indigo-50 border-indigo-200 p-4 flex flex-col justify-center items-center shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-700 mb-1">Metro Wins</span>
          <span className="text-2xl font-black text-indigo-600">{metroPct}%</span>
          <Badge variant="secondary" className="mt-2 bg-indigo-100 text-indigo-700">{metroWins} routes</Badge>
        </Card>
        <Card className="flex-1 bg-emerald-50 border-emerald-200 p-4 flex flex-col justify-center items-center shadow-sm">
          <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-700 mb-1">Car Wins</span>
          <span className="text-2xl font-black text-emerald-600">{carPct}%</span>
          <Badge variant="secondary" className="mt-2 bg-emerald-100 text-emerald-700">{carWins} routes</Badge>
        </Card>
      </div>

      {/* Heatmap Grid */}
      <div className="flex-1 overflow-auto rounded-2xl border border-gray-200 bg-white shadow-inner">
        <div className="min-w-max p-4">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                <th className="sticky left-0 z-20 bg-white p-2 text-xs font-bold text-gray-900 border-b border-gray-300"></th>
                {stations.map((station) => (
                  <th
                    key={station}
                    className="p-2 text-[11px] font-bold text-gray-900 border-b border-gray-300 min-w-[50px]"
                  >
                    <div className="transform -rotate-45 origin-left whitespace-nowrap">{station}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {stations.map((source) => (
                <tr key={source}>
                  <td className="sticky left-0 z-10 bg-white p-2 text-xs font-bold text-gray-900 border-r border-gray-300">
                    {source}
                  </td>
                  {stations.map((dest) => {
                    const winner = lookup.get(`${source}-${dest}`)
                    if (!winner) {
                      return (
                        <td key={dest} className="p-1">
                          <div className="w-8 h-8 bg-gray-200 rounded"></div>
                        </td>
                      )
                    }
                    return (
                      <td key={dest} className="p-1">
                        <div
                          className={`w-8 h-8 rounded transition-transform hover:scale-110 cursor-pointer ${
                            winner === 'metro'
                              ? 'bg-indigo-500 hover:bg-indigo-600'
                              : 'bg-emerald-500 hover:bg-emerald-600'
                          }`}
                          title={`${source} → ${dest}: ${winner} wins`}
                        ></div>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-indigo-500"></div>
          <span className="text-xs font-medium text-gray-700">Metro is Cheaper</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
          <span className="text-xs font-medium text-gray-700">Car is Cheaper</span>
        </div>
      </div>
    </div>
  )
}
