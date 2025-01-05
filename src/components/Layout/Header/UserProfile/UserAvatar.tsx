import { Avatar, AvatarIcon } from '@nextui-org/react'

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
    // <div
    //   className={`flex size-8 items-center justify-center rounded-full ${
    //     !isAdmin ? 'bg-red-500' : 'bg-amber-500'
    //   }`}
    // >
    //   <span className="font-medium text-white">{name[0].toUpperCase()}</span>
    // </div>
  )
}
