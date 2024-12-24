import { useState, useCallback, FormEvent, ChangeEvent, useRef } from 'react'
import { ZodError, ZodObject, ZodRawShape } from 'zod'

interface FormState<T> {
  values: T
  errors: Partial<Record<keyof T, string>>
}

interface UseFormOptions<T> {
  initialValues: T
  schema: ZodObject<ZodRawShape>
}

export function useForm<T>({ initialValues, schema }: UseFormOptions<T>) {
  const [formState, setFormState] = useState<FormState<T>>({
    values: initialValues,
    errors: {}
  })

  const valuesRef = useRef<T>(initialValues)

  const onChange = useCallback(
    (field: keyof T) => (event: ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value

      let fieldError: string | undefined

      try {
        const shape = schema.shape[field as string]
        shape.parse(value)
      } catch (error) {
        if (error instanceof ZodError) {
          fieldError = error.errors[0]?.message
        }
      }
      valuesRef.current[field] = value as T[keyof T]

      setFormState((prevState) => {
        const updatedValues = {
          ...prevState.values,
          [field]: value
        }
        valuesRef.current = updatedValues

        return {
          ...prevState,
          values: updatedValues,
          errors: {
            ...prevState.errors,
            [field]: fieldError
          }
        }
      })
    },
    [schema]
  )

  const handleSubmit = useCallback(
    (onSubmit: (values: T) => void | Promise<void>) =>
      (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const data = valuesRef.current

        try {
          const parsedValues = schema.parse(data) as T

          setFormState({ values: data, errors: {} })

          void onSubmit(parsedValues)
        } catch (error) {
          if (error instanceof ZodError) {
            const fieldErrors = error.errors.reduce(
              (acc, curr) => ({
                ...acc,
                [curr.path[0] as keyof T]: curr.message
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

  const reset = useCallback(() => {
    setFormState({
      values: initialValues,
      errors: {}
    })
    valuesRef.current = initialValues
  }, [initialValues])

  const setValue = useCallback(
    (field: keyof T, value: T[keyof T], ignoreError?: boolean) => {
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

  const setError = useCallback((field: keyof T, error: string) => {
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
