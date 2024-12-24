import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { UserAvatar } from './UserAvatar'
import { useAuth } from 'context/auth'

export function UserProfile() {
  const { user } = useAuth()

  return (
    <button className="flex items-center space-x-2 rounded-md px-3 py-2 transition-colors hover:bg-gray-800">
      <UserAvatar name={user?.name || 'Sem nome'} isAdmin={user?.is_admin} />
      <span className="text-sm text-white">{user?.name}</span>
      <ChevronDownIcon className="size-4 text-gray-400" />
    </button>
  )
}
