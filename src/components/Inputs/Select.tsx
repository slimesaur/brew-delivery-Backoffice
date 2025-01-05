import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteProps
} from '@nextui-org/react'

interface Option {
  key: string
  label: string
  image?: string
  description?: string
}

interface Props extends Omit<AutocompleteProps, 'children' | 'defaultItems'> {
  options: Option[]
  defaultItems?: Option[] | undefined
}

export function Select({ options, ...props }: Props) {
  return (
    <Autocomplete autoComplete="off" {...props} items={options}>
      {(item) => (
        <AutocompleteItem key={item.key} textValue={item.label}>
          {item.label}
        </AutocompleteItem>
      )}
    </Autocomplete>
  )
}
