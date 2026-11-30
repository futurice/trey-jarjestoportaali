import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { Link } from "react-router-dom"
import {
  Container,
  Typography,
  List,
  ListItem,
  ListItemText,
  Paper,
  ListItemButton,
} from "@mui/material"
import { useAuth } from "../authentication/AuthContext"
import { useSurveyService } from "../hooks/useSurveyService"
import { useSurveys } from "../hooks/useSurveys"
import { SurveyLanguage } from "../models/survey"

const Dashboard = () => {
  const { t, i18n } = useTranslation()
  const { session, treyUser } = useAuth()

  const sessionJwt = useMemo(() => session?.access_token, [session])
  const surveyService = useSurveyService(treyUser?.role, sessionJwt)
  const { data: surveys, isLoading, isError } = useSurveys(surveyService)

  // Get the current language code and map it to SurveyLanguage
  const currentLanguage = useMemo(() => {
    return i18n.language === "fi" ? SurveyLanguage.Fi : SurveyLanguage.En
  }, [i18n.language])

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        {t("dashboard.title")}
      </Typography>

      <Paper sx={{ p: 2, mb: 4 }}>
        <Typography variant="h6" gutterBottom>
          {t("dashboard.availableSurveys")}
        </Typography>
        {isLoading ? (
          <Typography>{t("common.loading")}</Typography>
        ) : surveys?.length === 0 || isError ? (
          <Typography>{t("dashboard.noSurveys")}</Typography>
        ) : (
          <List>
            {surveys?.map((survey) => {
              const responsePeriodStart =
                survey.responsePeriod?.start &&
                new Date(survey.responsePeriod?.start).toLocaleDateString("fi-FI")
              const responsePeriodEnd =
                survey.responsePeriod?.end &&
                new Date(survey.responsePeriod?.end).toLocaleDateString("fi-FI")
              return (
                <ListItemButton component={Link} to={`/survey/${survey.id}`} key={survey.id}>
                  <ListItem key={survey.id} divider>
                    <ListItemText
                      primary={survey.name[currentLanguage]}
                      secondary={
                        responsePeriodStart && responsePeriodEnd
                          ? `${responsePeriodStart} - ${responsePeriodEnd}`
                          : ""
                      }
                    />
                  </ListItem>
                </ListItemButton>
              )
            })}
          </List>
        )}
      </Paper>
    </Container>
  )
}

export default Dashboard
