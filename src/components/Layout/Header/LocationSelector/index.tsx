import { ChevronDownIcon } from '@heroicons/react/24/outline'

import { LocationIcon } from './LocationIcon'
import { LocationInfo } from './LocationInfo'

interface Props {
  name: string
  address: string
  id: string
}

export function LocationSelector({ address, id, name }: Props) {
  return (
    <button className="flex items-center rounded-md px-3 py-2 transition-colors hover:bg-gray-800">
      <LocationIcon />
      <LocationInfo name={name} address={address} id={id} />
      <ChevronDownIcon className="ml-2 size-4 text-gray-400" />
    </button>
  )
}
