import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import { LatLngExpression } from 'leaflet'
import L from 'leaflet'

import { MapErrorBoundary } from 'components/Maps/MapErrorBoundary'

// Fix for default marker icon in production builds
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png'
})

interface AddressMapProps {
  latitude: number
  longitude: number
  onLocationChange?: (lat: number, lng: number) => void
}

function MapUpdater({ center }: { center: LatLngExpression }) {
  const map = useMap()

  useEffect(() => {
    map.setView(center, map.getZoom())
  }, [center, map])

  return null
}

function DraggableMarker({
  position,
  onDragEnd
}: {
  position: LatLngExpression
  onDragEnd?: (lat: number, lng: number) => void
}) {
  const markerRef = useRef<L.Marker>(null)

  const eventHandlers = {
    dragend() {
      const marker = markerRef.current

      if (marker && onDragEnd) {
        const latLng = marker.getLatLng()
        onDragEnd(latLng.lat, latLng.lng)
      }
    }
  }

  return (
    <Marker
      draggable={!!onDragEnd}
      eventHandlers={eventHandlers}
      position={position}
      ref={markerRef}
    />
  )
}

export function AddressMap({
  latitude,
  longitude,
  onLocationChange
}: AddressMapProps) {
  const center: LatLngExpression = [latitude, longitude]

  return (
    <MapErrorBoundary>
      <div className="h-[400px] w-full overflow-hidden rounded-lg border">
        <MapContainer
          center={center}
          zoom={15}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <DraggableMarker position={center} onDragEnd={onLocationChange} />
          <MapUpdater center={center} />
        </MapContainer>
      </div>
    </MapErrorBoundary>
  )
}
