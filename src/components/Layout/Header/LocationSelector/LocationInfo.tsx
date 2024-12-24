interface LocationInfoProps {
  name: string
  address: string
  id: string
}

export function LocationInfo({ name, address, id }: LocationInfoProps) {
  return (
    <div className="ml-2 text-white">
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">{name}</span>
        <span className="text-xs">ID: {id}</span>
      </div>
      <p className="text-xs">{address}</p>
    </div>
  )
}
