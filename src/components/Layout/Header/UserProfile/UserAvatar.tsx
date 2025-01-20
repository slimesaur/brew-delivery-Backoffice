import { Avatar, AvatarIcon } from '@heroui/react'

interface UserAvatarProps {
  name: string
  image?: string
  isAdmin?: boolean
}

export function UserAvatar({ name, image, isAdmin }: UserAvatarProps) {
  return (
    <Avatar
      size="sm"
      radius="md"
      src={image}
      name={name}
      icon={<AvatarIcon />}
      className={`text-foreground ${isAdmin ? 'bg-red-500' : 'bg-amber-500'}`}
    />
  )
}
