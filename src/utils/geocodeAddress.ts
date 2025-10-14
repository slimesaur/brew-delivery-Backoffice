/// <reference types="google.maps" />

interface GeocodeResult {
  latitude: number
  longitude: number
}

interface GeocodeAddressParams {
  address: string
  number: string
  neighborhood: string
  city: string
  state: string
  postal_code: string
}

export async function geocodeAddress(
  params: GeocodeAddressParams
): Promise<GeocodeResult | null> {
  try {
    // Check if Google Maps API is loaded
    if (!window.google || !window.google.maps) {
      console.warn('Google Maps API not loaded')

      return null
    }

    // Build full address string
    const fullAddress = [
      params.address,
      params.number,
      params.neighborhood,
      params.city,
      params.state,
      params.postal_code
    ]
      .filter(Boolean)
      .join(', ')

    if (!fullAddress.trim()) {
      return null
    }

    // Use Google Geocoding API
    const geocoder = new window.google.maps.Geocoder()

    return new Promise((resolve) => {
      geocoder.geocode(
        { address: fullAddress },
        (
          results: google.maps.GeocoderResult[] | null,
          status: google.maps.GeocoderStatus
        ) => {
          if (status === 'OK' && results && results[0]) {
            const location = results[0].geometry.location

            resolve({
              latitude: location.lat(),
              longitude: location.lng()
            })
          } else {
            console.warn('Geocoding failed:', status)
            resolve(null)
          }
        }
      )
    })
  } catch (error) {
    console.error('Error geocoding address:', error)

    return null
  }
}
