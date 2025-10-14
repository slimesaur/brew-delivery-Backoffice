import { SVGProps } from 'react'

export type IconSvgProps = SVGProps<SVGSVGElement> & {
  size?: number
}

// Google Maps API types
declare global {
  interface Window {
    google: typeof google
  }
}
