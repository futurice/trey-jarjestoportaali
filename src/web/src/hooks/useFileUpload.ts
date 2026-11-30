import { logger } from "@sentry/react"
import { useMutation } from "@tanstack/react-query"
import { FileService } from "../services/fileService.ts"

/**
 * Custom hook to handle file upload logic.
 *
 * @returns {Object} The upload state and the upload function.
 * @returns {boolean} isUploading - Indicates if a file is currently being uploaded.
 * @returns {string|null} uploadError - Error message if the upload fails.
 * @param fileService
 */
export const useUploadFile = (fileService: FileService) => {
  const uploadFile = async (file: File, fileName?: string) => {
    const formData = new FormData()
    formData.append(fileName ?? file.name, file)
    return await fileService.upload(formData)
  }

  return useMutation({
    mutationFn: async ({ file, fileName }: { file: File; fileName?: string }) => {
      return await uploadFile(file, fileName)
    },
    onError: (error: unknown) => {
      logger.error("Error uploading file:", {
        error,
      })
    },
  })
}

export const useUploadFiles = (fileService: FileService) => {
  const uploadFiles = async (files: File[]) => {
    const formData = new FormData()
    for (const file of files) {
      formData.append(file.name, file)
    }
    return await fileService.uploadMany(formData)
  }

  return useMutation({
    mutationFn: (files: File[]) => uploadFiles(files),
    onSuccess: (files) => {
      return files.data
    },
    onError: (error: unknown) => {
      logger.error("Error uploading file:", {
        error,
      })
    },
  })
}
