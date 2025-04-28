import { useState, useCallback, FormEvent, ChangeEvent, useRef } from 'react'
import { getEmptyValuesFromSchema } from 'utils'
import { z, ZodError, ZodObject, ZodRawShape } from 'zod'

interface FormState<T> {
  values: T
  errors: Partial<Record<keyof T, string>>
}

interface UseFormOptions<
  ISchema extends ZodObject<ZodRawShape>,
  Values extends Record<keyof z.infer<ISchema>, any>
> {
  initialValues: Partial<Values>
  schema: ISchema
}

export function useForm<
  ISchema extends ZodObject<ZodRawShape>,
  Values extends Record<keyof z.infer<ISchema>, any>,
  Parsed extends z.infer<ISchema>
>({ initialValues = {}, schema }: UseFormOptions<ISchema, Values>) {
  const [formState, setFormState] = useState<FormState<Values>>(() => {
    return {
      values: getEmptyValuesFromSchema(schema, initialValues) as Values,
      errors: {}
    }
  })

  const valuesRef = useRef<Values>(initialValues as Values)

  const onChange = useCallback(
    <T extends keyof Values>(
      field: T,
      formatter?: (value: Values[T]) => Values[T]
    ) =>
      (event: ChangeEvent<HTMLInputElement>) => {
        let value: Values[T]

        if (event.target.type === 'file') {
          value = (event.target.files?.[0] as Values[T]) || (null as Values[T])
        } else if (event.target.type === 'checkbox') {
          value = (event.target.checked as Values[T]) || (false as Values[T])
        } else {
          value = event.target.value as Values[T]
        }

        if (formatter) {
          value = formatter(value)
        }

        let fieldError: string | undefined

        try {
          const shape = schema.shape[field as string]
          shape.parse(value)
        } catch (error) {
          if (error instanceof ZodError) {
            fieldError = error.errors[0]?.message
          }
        }

        valuesRef.current[field] = value

        setFormState((prevState) => ({
          ...prevState,
          values: {
            ...prevState.values,
            [field]: value
          },
          errors: {
            ...prevState.errors,
            [field]: fieldError
          }
        }))
      },
    [schema]
  )

  const handleSubmit = useCallback(
    (onSubmit: (values: Parsed) => void | Promise<void>) =>
      (event?: FormEvent<HTMLFormElement>) => {
        if (event?.preventDefault) event.preventDefault()

        const data = valuesRef.current

        try {
          const parsedValues = schema.parse(data) as Parsed

          setFormState({ values: data, errors: {} })

          void onSubmit(parsedValues)
        } catch (error) {
          if (error instanceof ZodError) {
            const fieldErrors = error.errors.reduce(
              (acc, curr) => ({
                ...acc,
                [curr.path[0] as keyof Values]: curr.message
              }),
              {}
            )
            setFormState({
              values: data,
              errors: fieldErrors
            })
          }
        }
      },
    [schema]
  )

  const clearErrors = useCallback(() => {
    setFormState((prevState) => ({
      ...prevState,
      errors: {}
    }))
  }, [])

  const reset = useCallback(
    (customValues?: Partial<Values>) => {
      const custom = getEmptyValuesFromSchema(schema, {
        ...(customValues || initialValues)
      }) as Values

      setFormState({
        values: custom,
        errors: {}
      })
      valuesRef.current = custom
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const setValue = useCallback(
    (
      field: keyof Values,
      value: Values[keyof Values],
      ignoreError?: boolean
    ) => {
      let fieldError: string | undefined

      if (!ignoreError) {
        try {
          const shape = schema.shape[field as string]
          shape.parse(value)
        } catch (error) {
          if (error instanceof ZodError) {
            fieldError = error.errors[0]?.message
          }
        }
      }
      valuesRef.current[field] = value
      setFormState((prevState) => ({
        ...prevState,
        errors: {
          ...prevState.errors,
          [field]: fieldError
        },
        values: {
          ...prevState.values,
          [field]: value
        }
      }))
    },
    [schema.shape]
  )

  const setError = useCallback((field: keyof Values, error: string) => {
    setFormState((prevState) => ({
      ...prevState,
      errors: {
        ...prevState.errors,
        [field]: error
      }
    }))
  }, [])

  const getValues = useCallback(() => valuesRef.current, [])

  return {
    values: formState.values,
    errors: formState.errors,
    onChange,
    handleSubmit,
    clearErrors,
    reset,
    getValues,
    setValue,
    setError
  }
}
