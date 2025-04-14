import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem
} from '@heroui/react'

import { SpeakerWaveIcon, SpeakerXMarkIcon } from '@heroicons/react/24/solid'

import { useNotify } from 'context/notify'
import { useMemo } from 'react'

export function Song() {
  const { songs, changeSound } = useNotify()

  const song = useMemo(() => {
    const selected = songs.find((s) => s.selected)

    return selected || songs[0]
  }, [songs])

  return (
    <Dropdown placement="bottom-start" className="max-h-96">
      <DropdownTrigger>
        <div className="flex items-center rounded-md px-3 py-2 transition-colors hover:bg-gray-800">
          {song.name}

          {song.file ? (
            <SpeakerWaveIcon className="ml-2 size-5" />
          ) : (
            <SpeakerXMarkIcon className="ml-2 size-5" />
          )}
        </div>
      </DropdownTrigger>

      <DropdownMenu
        aria-label="Sons"
        variant="flat"
        className="overflow-auto"
        items={songs}
      >
        {(item) => (
          <DropdownItem
            key={item.file}
            textValue={item.name}
            aria-label={item.name}
            onPress={() => {
              changeSound(item)
            }}
          >
            {item.name}
          </DropdownItem>
        )}
      </DropdownMenu>
    </Dropdown>
  )
}
