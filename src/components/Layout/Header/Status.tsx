import { Tooltip } from '@nextui-org/react'

interface StatusIndicatorProps {
  isOnline: boolean
}

export function StatusIndicator({ isOnline }: StatusIndicatorProps) {
  return (
    <Tooltip content="Status da loja">
      <button className="flex items-center space-x-2 border-none bg-none">
        <div className="flex items-center space-x-2 rounded-md px-3 py-2 hover:bg-gray-800">
          <span className="text-sm text-white">
            {isOnline ? 'Aberta' : 'Fechada'}
          </span>
          <div
            className={`size-2.5 rounded-full ${
              isOnline ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </div>
      </button>
    </Tooltip>
  )
}
