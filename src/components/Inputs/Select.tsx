import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteProps
} from '@nextui-org/react'

interface Props extends Omit<AutocompleteProps, 'children' | 'items'> {
  options: Array<{ key: string; label: string; description?: string }>
}

export function Select({ options, ...props }: Props) {
  return (
    <Autocomplete
      autoComplete="off"
      defaultItems={options}
      items={options}
      {...props}
    >
      {options.map((option) => (
        <AutocompleteItem key={option.key} textValue={option.label}>
          {option.label}
        </AutocompleteItem>
      ))}
    </Autocomplete>
  )
}
