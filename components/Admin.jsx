'use client'
import React, { useEffect, useState } from 'react'
import { Users, TrendingUp, Flame } from 'lucide-react'

const Admin = () => {
  const [data, setData] = useState(null)
  const fetchData = async () => {
    try {
      const response = await fetch('/api/admin')
      const data = await response.json()
      console.log(data)
      setData(data)
    } catch (err) {
      console.log(err)
    }
  }
  useEffect(() => {
    fetchData()
  }, [])
  return (
    <main className="min-h-screen  py-12 px-4">
      <div className="max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-12 text-center">
          Dashboard Overview
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Card 1 */}
          <div className="group relative bg-black/20 rounded-3xl p-8 shadow-2xl hover:shadow-gray-700/50 transition-all duration-300 hover:-translate-y-2 border border-gray-700/50">
            <div className="absolute inset-0 bg-white/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex flex-col items-center space-y-4">
              <div className="bg-gray-700/30 p-4 rounded-2xl backdrop-blur-sm">
                <Users className="w-12 h-12 text-gray-300" />
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">
                  Total Users Joined
                </p>
                <p className="text-6xl font-bold text-white">{data?.users}</p>
              </div>
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>Active Members</span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="group relative bg-black/20  rounded-3xl p-8 shadow-2xl hover:shadow-gray-700/50 transition-all duration-300 hover:-translate-y-2 border border-gray-700/50">
            <div className="absolute inset-0 bg-white/5 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="relative flex flex-col items-center space-y-4">
              <div className="bg-gray-700/30 p-4 rounded-2xl backdrop-blur-sm">
                <Flame className="w-12 h-12 text-gray-300" />
              </div>
              <div className="text-center">
                <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">
                  Total Roasts Generated
                </p>
                <p className="text-6xl font-bold text-white">{data?.roasts}</p>
              </div>
              <div className="flex items-center space-x-2 text-gray-400 text-sm">
                <TrendingUp className="w-4 h-4" />
                <span>Roasts</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Admin
