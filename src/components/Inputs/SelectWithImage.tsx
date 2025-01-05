import {
  Autocomplete,
  AutocompleteItem,
  AutocompleteProps,
  Avatar
} from '@nextui-org/react'

interface Option {
  key: string
  label: string
  image: string
  description?: string
}

interface Props extends Omit<AutocompleteProps, 'children' | 'defaultItems'> {
  options: Option[]
  defaultItems: Option[] | undefined
}

export function SelectWithImage({ options, ...props }: Props) {
  return (
    <Autocomplete autoComplete="off" {...props} items={options}>
      {(option) => (
        <AutocompleteItem key={option.key} textValue={option.key}>
          <div className="flex items-center gap-2">
            <Avatar
              alt={option.label}
              className="shrink-0"
              size="sm"
              src={option.image}
            />
            <div className="flex flex-col">
              <span className="text-small">{option.label}</span>
              <span className="text-tiny text-default-400">
                {option.description}
              </span>
            </div>
          </div>
        </AutocompleteItem>
      )}
    </Autocomplete>
  )
}
