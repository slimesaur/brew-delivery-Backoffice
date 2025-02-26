import { Key } from 'react'
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection
} from '@heroui/react'
import { ChevronDownIcon, PlusIcon } from '@heroicons/react/24/solid'

import { useAuth } from 'context/auth'

import { UserAvatar } from './UserAvatar'

export function UserProfile() {
  const { user, signOut } = useAuth()

  const onAction = (key: Key) => {
    if (key === 'logout') return signOut()
  }

  return (
    <Dropdown placement="bottom-start">
      <DropdownTrigger>
        <div className="flex items-center space-x-2 rounded-md px-3 py-2 transition-colors hover:bg-gray-800">
          <UserAvatar
            name={user?.name || 'Sem nome'}
            isAdmin={user?.is_admin}
          />
          <span className="text-sm">{user?.name}</span>
          <ChevronDownIcon className="size-4" />
        </div>
      </DropdownTrigger>
      <DropdownMenu
        aria-label="Ações do usuário"
        variant="flat"
        onAction={onAction}
        disabledKeys={[!user?.company_id ? 'settings' : '']}
      >
        <DropdownSection showDivider aria-label="Profile & Actions">
          <DropdownItem key="dashboard" href="/administrar">
            Dashboard
          </DropdownItem>
          <DropdownItem key="profile" href="/perfil">
            Perfil
          </DropdownItem>
          <DropdownItem key="settings" href="/configuracoes">
            Configurações
          </DropdownItem>
          <DropdownItem
            key="new_order"
            endContent={<PlusIcon className="size-4" />}
            href="/?new"
          >
            Novo Pedido
          </DropdownItem>
        </DropdownSection>

        <DropdownSection aria-label="Help & Feedback">
          <DropdownItem key="help_and_feedback">Ajuda & Feedback</DropdownItem>
          <DropdownItem key="logout" color="danger">
            Log Out
          </DropdownItem>
        </DropdownSection>
      </DropdownMenu>
    </Dropdown>
  )
}
