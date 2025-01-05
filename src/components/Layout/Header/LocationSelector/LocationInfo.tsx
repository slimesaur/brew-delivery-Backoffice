interface LocationInfoProps {
  name: string
  address: string
  cnpj?: string
}

export function LocationInfo({ name, address, cnpj }: LocationInfoProps) {
  return (
    <div className="ml-2">
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium">{name}</span>
        {cnpj && <span className="text-xs">{cnpj}</span>}
      </div>
      <p className="text-xs">{address}</p>
    </div>
  )
}
