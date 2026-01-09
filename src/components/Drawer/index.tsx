import { useCallback } from 'react'
import {
  Drawer as DrawerLib,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  Button,
  Tooltip
} from '@heroui/react'
import { toast } from 'react-toastify'

import {
  ChevronUpIcon,
  ChevronDownIcon,
  ChevronDoubleRightIcon,
  ClipboardDocumentIcon
} from '@heroicons/react/24/solid'

interface Props {
  title: string
  onClose: () => void
  isOpen: boolean
  onOpenChange: () => void
  onSubmit?: () => void
  hasNext?: boolean
  hasPrevious?: boolean
  url?: string
  onNext?: () => void
  onPrevious?: () => void
  children?: JSX.Element | ((onClose: () => void) => JSX.Element)
  footer?: JSX.Element | ((onSubmit?: () => void) => JSX.Element)
  header?: JSX.Element
}

export function Drawer({
  title,
  isOpen,
  onOpenChange,
  onClose,
  hasPrevious,
  hasNext,
  url,
  onNext,
  onPrevious,
  onSubmit,
  children = <></>,
  footer,
  header
}: Props) {
  const handleCopy = useCallback(() => {
    if (url) {
      navigator.clipboard.writeText(url)
    } else {
      navigator.clipboard.writeText(document.URL)
    }
    toast.info('Link copiado para área de trasnferência!')
  }, [url])

  return (
    <DrawerLib
      size="5xl"
      backdrop="blur"
      classNames={{
        base: 'data-[placement=right]:sm:m-2 data-[placement=left]:sm:m-2  rounded-medium'
      }}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      isDismissable={false}
    >
      <DrawerContent>
        <DrawerHeader className="absolute inset-x-0 top-0 z-50 flex flex-col gap-0 border-b border-default-200/50 bg-content1/50 p-0 backdrop-blur-lg backdrop-saturate-150">
          {header ? (
            <div className="flex w-full flex-col">
              <div className="flex items-center justify-between p-2">
                <Tooltip content="Fechar">
                  <Button
                    isIconOnly
                    className="text-default-400"
                    size="sm"
                    variant="light"
                    onPress={() => onClose()}
                  >
                    <ChevronDoubleRightIcon className="size-4" />
                  </Button>
                </Tooltip>
                <p className="text-sm font-medium">{title}</p>
                <div className="w-8" />
              </div>
              {header}
            </div>
          ) : (
            <div className="flex flex-row justify-between gap-2 p-2">
              <Tooltip content="Fechar">
                <Button
                  isIconOnly
                  className="text-default-400"
                  size="sm"
                  variant="light"
                  onPress={() => onClose()}
                >
                  <ChevronDoubleRightIcon className="size-4" />
                </Button>
              </Tooltip>
              <div className="flex justify-start gap-2">
                <Button
                  className="text-small font-medium text-default-500"
                  size="sm"
                  startContent={<ClipboardDocumentIcon className="size-4" />}
                  variant="flat"
                  onPress={handleCopy}
                >
                  Copiar link
                </Button>
              </div>

              <div className="flex w-full flex-1 justify-center">
                <p>{title}</p>
              </div>
              <div className="flex items-center gap-1">
                <Tooltip content="Anterior" isDisabled={!hasPrevious}>
                  <Button
                    isIconOnly
                    className="text-default-500"
                    size="sm"
                    variant="flat"
                    isDisabled={!hasPrevious}
                    onPress={onPrevious}
                  >
                    <ChevronUpIcon className="size-4" />
                  </Button>
                </Tooltip>
                <Tooltip content="Próximo" isDisabled={!hasNext}>
                  <Button
                    isIconOnly
                    className="text-default-500"
                    size="sm"
                    variant="flat"
                    isDisabled={!hasNext}
                    onPress={onNext}
                  >
                    <ChevronDownIcon className="size-4" />
                  </Button>
                </Tooltip>
              </div>
            </div>
          )}
        </DrawerHeader>
        <DrawerBody className="pt-16">
          {typeof children === 'function' ? children(onClose) : children}
        </DrawerBody>
        <DrawerFooter className="flex flex-col gap-1">
          {footer ? (
            typeof footer === 'function' ? (
              footer(onSubmit)
            ) : (
              footer
            )
          ) : (
            <Button onPress={onSubmit}>Salvar</Button>
          )}
        </DrawerFooter>
      </DrawerContent>
    </DrawerLib>
  )
}
