import { useCallback, useMemo, useRef, useState } from 'react'
import { Button, Spinner } from '@heroui/react'
import { generateImageUrl } from 'utils'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg']
const MAX_SIZE_MB = 2
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024

interface ImageUploadProps {
  label: string
  description?: string
  currentUrl?: string | null
  onFileSelect: (file: File | null) => void
  isLoading?: boolean
}

export function ImageUpload({
  label,
  description,
  currentUrl,
  onFileSelect,
  isLoading = false
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const displayUrl = useMemo(() => {
    if (previewUrl) return previewUrl

    if (currentUrl) return generateImageUrl(currentUrl)

    return null
  }, [previewUrl || currentUrl])

  console.log(displayUrl)

  const validateFile = useCallback((file: File): string | null => {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return 'Formato inválido. Use PNG, JPG ou JPEG.'
    }

    if (file.size > MAX_SIZE_BYTES) {
      return `Arquivo muito grande. Máximo ${MAX_SIZE_MB}MB.`
    }

    return null
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]

      if (!file) {
        return
      }

      const validationError = validateFile(file)

      if (validationError) {
        setError(validationError)
        e.target.value = ''

        return
      }

      setError(null)

      const objectUrl = URL.createObjectURL(file)
      setPreviewUrl(objectUrl)

      onFileSelect(file)
    },
    [onFileSelect, validateFile]
  )

  const handleRemove = useCallback(() => {
    setPreviewUrl(null)
    setError(null)
    onFileSelect(null)

    if (inputRef.current) {
      inputRef.current.value = ''
    }
  }, [onFileSelect])

  const handleClick = useCallback(() => {
    inputRef.current?.click()
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-default-700">{label}</label>
      {description && <p className="text-xs text-default-400">{description}</p>}

      <div className="relative flex size-32 items-center justify-center overflow-hidden rounded-lg border-2 border-dashed border-default-200 bg-default-50">
        {isLoading ? (
          <Spinner size="sm" />
        ) : displayUrl ? (
          <img
            src={displayUrl}
            alt={label}
            className="size-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center gap-1 text-default-400">
            <svg
              className="size-8"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs">Nenhuma imagem</span>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(',')}
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="flex gap-2">
        <Button
          size="sm"
          variant="flat"
          onPress={handleClick}
          isDisabled={isLoading}
        >
          {displayUrl ? 'Alterar' : 'Selecionar'}
        </Button>

        {displayUrl && (
          <Button
            size="sm"
            variant="flat"
            color="danger"
            onPress={handleRemove}
            isDisabled={isLoading}
          >
            Remover
          </Button>
        )}
      </div>
    </div>
  )
}
