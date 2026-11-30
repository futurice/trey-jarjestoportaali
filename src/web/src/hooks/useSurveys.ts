import { useCallback } from "react"
import { useQuery } from "@tanstack/react-query"
import { Survey } from "../models/survey"
import { SurveyService } from "../services/surveyService"

export const useSurveys = (surveyService: SurveyService | null) => {
  const fetchSurveys = useCallback(async () => {
    if (!surveyService) {
      return []
    }
    return await surveyService.getList()
  }, [surveyService])

  return useQuery<Survey[]>({
    queryKey: ["surveys"],
    queryFn: fetchSurveys,
  })
}

export const useGetSurveyById = (surveyService: SurveyService | null, surveyId: string) => {
  const fetchSurvey = useCallback(async () => {
    if (!surveyService) {
      return null
    }
    return await surveyService.get(surveyId)
  }, [surveyService, surveyId])

  return useQuery<Survey | null>({
    queryKey: ["surveys", surveyId],
    queryFn: fetchSurvey,
  })
}
