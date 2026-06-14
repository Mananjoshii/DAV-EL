import { useQuery } from '@tanstack/react-query'
import { getZone } from '@/lib/api'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Zap, MapPin } from 'lucide-react'

interface StationZoneProps {
  source: string
  type?: 'source' | 'destination'
}

export default function StationZone({ source, type = 'source' }: StationZoneProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['zone', source],
    queryFn: () => getZone(source),
    enabled: !!source,
  })

  if (isLoading) {
    return (
      <Card className="p-6">
        <Skeleton className="h-6 w-32 mb-2" />
        <Skeleton className="h-4 w-full" />
      </Card>
    )
  }

  if (!data) {
    return null
  }

  const isSource = type === 'source'
  const bgGradient = isSource 
    ? 'from-green-700 to-emerald-800' 
    : 'from-blue-700 to-indigo-800'
  const borderColor = isSource ? 'border-green-600' : 'border-blue-600'
  const glowGradient = isSource
    ? 'from-green-500 to-emerald-500'
    : 'from-blue-500 to-indigo-500'
  const titleColor = isSource ? 'text-green-100' : 'text-blue-100'
  const badgeColor = isSource 
    ? 'bg-green-500 hover:bg-green-600' 
    : 'bg-blue-500 hover:bg-blue-600'
  const title = isSource ? 'Source Station Zone' : 'Destination Station Zone'
  const description = isSource
    ? 'first mile distance'
    : 'last mile distance'

  return (
    <Card className={`relative overflow-hidden bg-gradient-to-r ${bgGradient} ${borderColor} p-6 group shadow-lg`}>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
      <div className={`absolute -inset-1 bg-gradient-to-r ${glowGradient} rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-1000 group-hover:duration-200`}></div>
      
      <div className="relative">
        <h3 className={`text-sm font-semibold ${titleColor} uppercase tracking-widest mb-2 flex items-center gap-2`}>
          {isSource ? <Zap className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
          {title}
        </h3>
        
        <p className="text-white text-base leading-tight">
          For routes {isSource ? 'from' : 'to'} <span className="font-bold text-white">{source}</span>, metro is optimal when {description} is within{' '}
          <Badge className={`inline-flex items-center justify-center px-3 py-1 ${badgeColor} text-white font-black shadow-lg`}>
            {data.metro_win_zone_km} km
          </Badge>
        </p>
      </div>
    </Card>
  )
}
