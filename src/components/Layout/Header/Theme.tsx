import { SunIcon, MoonIcon } from '@heroicons/react/24/solid'

import { Tooltip, useSwitch, VisuallyHidden } from '@heroui/react'
import { useTheme, ThemeProps } from 'context/theme'

export function Theme() {
  const { toggle, theme } = useTheme()

  const {
    Component,
    isSelected,
    getBaseProps,
    getInputProps,
    getWrapperProps
  } = useSwitch({
    defaultSelected: theme === ThemeProps.DARK,
    onChange: toggle
  })

  return (
    <Tooltip content={`Tema do site`}>
      <div className="flex flex-col gap-2">
        <Component {...getBaseProps()}>
          <VisuallyHidden>
            <input {...getInputProps()} />
          </VisuallyHidden>
          <div
            {...getWrapperProps()}
            className="flex size-10 items-center justify-center rounded-md p-2 hover:bg-gray-800"
          >
            {isSelected ? <MoonIcon /> : <SunIcon />}
          </div>
        </Component>
      </div>
    </Tooltip>
  )
}
