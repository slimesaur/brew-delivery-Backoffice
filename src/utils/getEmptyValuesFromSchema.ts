import { z, ZodObject, ZodRawShape } from 'zod'

export function getEmptyValuesFromSchema<
  ISchema extends ZodObject<ZodRawShape>
>(
  schema: ISchema,
  initialValues: Partial<z.infer<ISchema>> = {}
): z.infer<ISchema> {
  const shape = schema.shape

  return Object.keys(shape).reduce(
    (acc, key) => {
      const fieldSchema = shape[key]
      const typedKey = key as keyof z.infer<ISchema>

      let value

      if (initialValues[typedKey] !== undefined) {
        value = initialValues[typedKey]
      } else if (fieldSchema instanceof z.ZodString) {
        value = ''
      } else if (fieldSchema instanceof z.ZodNumber) {
        value = 0
      } else if (fieldSchema instanceof z.ZodBoolean) {
        value = false
      } else if (fieldSchema instanceof z.ZodArray) {
        value = []
      } else if (fieldSchema instanceof z.ZodObject) {
        value = getEmptyValuesFromSchema(fieldSchema)
      } else if (fieldSchema instanceof z.ZodOptional) {
        value = undefined
      } else {
        value = ''
      }

      acc[typedKey] = value as z.infer<ISchema>[typeof typedKey]

      return acc
    },
    {} as unknown as z.infer<ISchema>
  )
}
