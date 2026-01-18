import { z } from 'zod'
import { right } from 'utils/either'

import { Api } from 'services/api/api'

export const uploadAttachmentSchema = z.object({
  attachmentId: z.string().uuid(),
  file: z.instanceof(File)
})

export interface UploadAttachmentResponse {
  id: string
  url: string
  filename: string
  content_type: string
  size: number
}

type RequestType = Api<
  UploadAttachmentSchema,
  UploadAttachmentResponse
>['request']

export type UploadAttachmentSchema = z.infer<typeof uploadAttachmentSchema>

export class UploadAttachment extends Api<
  UploadAttachmentSchema,
  UploadAttachmentResponse
> {
  protected schema = uploadAttachmentSchema

  protected request: RequestType = async (parsed) => {
    const { attachmentId, file } = parsed

    const formData = new FormData()
    formData.append('file', file)

    const { data } = await this.api.post<UploadAttachmentResponse>(
      `/attachments/${attachmentId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    )

    return right(data)
  }
}
