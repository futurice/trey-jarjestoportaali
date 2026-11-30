import { useCallback } from "react"
import { useMutation, useQuery } from "@tanstack/react-query"
import { SurveyAnswer } from "../models/survey"
import { SurveyAnswerService } from "../services/surveyAnswerService"

export const usePostSurveyResult = (
  surveyAnswerService: SurveyAnswerService | null,
  surveyAnswer: SurveyAnswer,
) => {
  const postSurveyResult = useCallback(async () => {
    if (!surveyAnswerService) {
      throw new Error("SurveyAnswerService is not available")
    }
    return await surveyAnswerService.save(surveyAnswer)
  }, [surveyAnswerService, surveyAnswer])

  return useMutation<SurveyAnswer | null>({
    mutationFn: postSurveyResult,
  })
}

export const useGetSurveyResultById = (
  surveyAnswerService: SurveyAnswerService | null,
  organizationId: string | undefined,
) => {
  const fetchSurveyResults = useCallback(async () => {
    if (!surveyAnswerService) {
      throw new Error("SurveyAnswerService is not available")
    } else if (!organizationId) {
      throw new Error("Organization ID is not provided")
    }
    return await surveyAnswerService.getAnswerById(organizationId)
  }, [surveyAnswerService, organizationId])

  return useQuery<SurveyAnswer | null>({
    queryKey: ["surveyResults", organizationId],
    queryFn: fetchSurveyResults,
    enabled: !!organizationId,
  })
}

export const useGetSurveyResults = (surveyAnswerService: SurveyAnswerService | null) => {
  const fetchSurveyResults = useCallback(async () => {
    if (!surveyAnswerService) {
      throw new Error("SurveyAnswerService is not available")
    }
    return await surveyAnswerService.getAnswersByOrg()
  }, [surveyAnswerService])

  return useQuery<SurveyAnswer[]>({
    queryKey: ["surveyResults"],
    queryFn: fetchSurveyResults,
  })
}
