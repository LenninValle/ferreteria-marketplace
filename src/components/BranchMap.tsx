// src/components/BranchMap.tsx - CORREGIDO SIN SUPERPOSICIÓN ✅
import { useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { Branch } from '../types'

// Fix para los iconos de Leaflet
import icon from 'leaflet/dist/images/marker-icon.png'
import iconShadow from 'leaflet/dist/images/marker-shadow.png'

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41]
})

L.Marker.prototype.options.icon = DefaultIcon

interface BranchMapProps {
  branches: Branch[]
  selectedBranch?: Branch | null
  onBranchSelect: (branch: Branch) => void
}

function MapController({ center }: { center: [number, number] }) {
  const map = useMap()
  
  useEffect(() => {
    map.setView(center, 13)
  }, [center, map])
  
  return null
}

export default function BranchMap({ branches, selectedBranch, onBranchSelect }: BranchMapProps) {
  const defaultCenter: [number, number] = [-12.0464, -77.0428]
  
  const center: [number, number] = selectedBranch 
    ? [selectedBranch.latitude, selectedBranch.longitude]
    : defaultCenter

  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-md border relative z-0">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%', position: 'relative', zIndex: 0 }}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapController center={center} />
        
        {branches.map(branch => (
          <Marker
            key={branch.id}
            position={[branch.latitude, branch.longitude]}
            eventHandlers={{
              click: () => onBranchSelect(branch)
            }}
          >
            <Popup>
              <div className="text-center">
                <h3 className="font-bold text-sm">{branch.name}</h3>
                <p className="text-xs text-gray-600 mt-1">{branch.address}</p>
                {branch.phone && (
                  <p className="text-xs text-blue-600 mt-1">{branch.phone}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  )
}