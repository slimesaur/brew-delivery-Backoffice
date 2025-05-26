import logo from 'assets/logo.png'
import './Loading.css'
import { HTMLAttributes } from 'react'

interface Props {
  disableImage?: boolean
  text?: string
  size?: 'full' | 'flex'
  className?: HTMLAttributes<HTMLDivElement>['className']
}

export function Loading({
  disableImage,
  size = 'full',
  text = 'iniciando...',
  className
}: Props) {
  return (
    <div
      className={`flex ${
        size === 'full' ? 'h-screen w-screen' : 'size-full'
      } flex-col items-center justify-center bg-black/75 text-white ${className}`}
    >
      {!disableImage && (
        <img alt="Brew" src={logo} className="mb-4 h-16 w-auto" />
      )}
      <div className="typewriter-text w-[12ch] overflow-hidden whitespace-nowrap border-r-2 border-white font-mono text-lg">
        {text}
      </div>
    </div>
  )
}
