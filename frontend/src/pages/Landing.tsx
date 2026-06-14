import { Users, Shield, ArrowRight, TrendingUp, Map, AlertTriangle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface LandingProps {
  onSelectMode: (mode: 'user' | 'authority') => void
}

export default function Landing({ onSelectMode }: LandingProps) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="border-b border-blue-200 bg-white/80 backdrop-blur-xl shadow-sm">
        <div className="container mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black tracking-tight text-gray-900">
                Bangalore Metro Analytics Platform
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Intelligent Transit Solutions for Everyone
              </p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-100 border border-emerald-300">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-xs font-medium text-emerald-700">System Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h2 className="text-5xl font-black text-gray-900 mb-4">
              Choose Your Dashboard
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Select the platform that matches your needs - whether you're a commuter or managing metro operations
            </p>
          </div>

          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* User Dashboard Card */}
            <Card className="relative overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 cursor-pointer group"
                  onClick={() => onSelectMode('user')}>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <ArrowRight className="w-6 h-6 text-white/60 group-hover:text-white group-hover:translate-x-2 transition-all" />
                </div>

                <h3 className="text-3xl font-bold text-white mb-3">
                  User Dashboard
                </h3>
                <p className="text-blue-100 mb-6 text-lg">
                  Compare metro vs car costs, analyze routes, and find the most economical travel options
                </p>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-white/90">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-sm">Route Cost Comparison</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-sm">Interactive Metro Map</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-sm">Cost Matrix Analysis</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    <span className="text-sm">Metro Win Zone Visualization</span>
                  </div>
                </div>

                <Button 
                  className="w-full bg-white text-blue-600 hover:bg-blue-50 font-semibold py-6 text-lg shadow-lg"
                  onClick={() => onSelectMode('user')}
                >
                  Launch User Dashboard
                </Button>
              </div>
            </Card>

            {/* Authority Dashboard Card */}
            <Card className="relative overflow-hidden bg-gradient-to-br from-purple-600 to-pink-600 border-0 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-105 cursor-pointer group"
                  onClick={() => onSelectMode('authority')}>
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <ArrowRight className="w-6 h-6 text-white/60 group-hover:text-white group-hover:translate-x-2 transition-all" />
                </div>

                <h3 className="text-3xl font-bold text-white mb-3">
                  Authority Dashboard
                </h3>
                <p className="text-purple-100 mb-6 text-lg">
                  AI-powered congestion prediction, passenger flow analysis, and operational insights
                </p>

                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-white/90">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm">ML-Based Passenger Prediction</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm">Congestion Alerts & Prevention</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <Map className="w-4 h-4" />
                    <span className="text-sm">Real-time Network Heatmaps</span>
                  </div>
                  <div className="flex items-center gap-3 text-white/90">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm">Time & Holiday-based Forecasting</span>
                  </div>
                </div>

                <Button 
                  className="w-full bg-white text-purple-600 hover:bg-purple-50 font-semibold py-6 text-lg shadow-lg"
                  onClick={() => onSelectMode('authority')}
                >
                  Launch Authority Dashboard
                </Button>
              </div>
            </Card>
          </div>

          {/* Info Section */}
          <div className="mt-16 text-center">
            <p className="text-gray-600 text-sm">
              Powered by Machine Learning • Real-time Analytics • Bangalore Metro Rail Corporation
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
