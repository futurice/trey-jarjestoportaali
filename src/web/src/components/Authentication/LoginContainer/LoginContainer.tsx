import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Language } from "@mui/icons-material"
import { Box, Container, IconButton, ListItemIcon, Menu, MenuItem } from "@mui/material"
import { logger } from "@sentry/react"
import { t } from "i18next"
import i18n from "../../../i18n"
import styles from "./Logincontainer.module.css"

interface ILoginContainer {
  children: React.ReactNode
}

const LngMenu = ({
  lngAnchorEl,
  setLngAnchorEl,
}: {
  lngAnchorEl: null | HTMLElement
  setLngAnchorEl: React.Dispatch<React.SetStateAction<null | HTMLElement>>
}) => {
  const navigate = useNavigate()
  const lngOpen = Boolean(lngAnchorEl)
  const handleLngClose = () => {
    setLngAnchorEl(null)
  }

  return (
    <Menu
      anchorEl={lngAnchorEl}
      id="lng-menu"
      open={lngOpen}
      onClose={handleLngClose}
      onClick={handleLngClose}
      anchorOrigin={{
        vertical: "bottom",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "center",
      }}
      slotProps={{
        paper: {
          elevation: 0,
          sx: {
            overflow: "visible",
            filter: "drop-shadow(0px 2px 8px rgba(0,0,0,0.32))",
            mt: 1,
            "&::before": {
              content: '""',
              display: "block",
              position: "absolute",
              top: 0,
              left: 13,
              width: 10,
              height: 10,
              bgcolor: "background.paper",
              transform: "translateY(-50%) rotate(45deg)",
              zIndex: 0,
            },
          },
        },
      }}
    >
      <MenuItem
        onClick={() => {
          i18n
            .changeLanguage("fi")
            .then(() => {
              navigate(0)
            })
            .catch((error) => {
              logger.error("Error changing language to Finnish:", {
                error,
              })
            })
        }}
        sx={{ fontWeight: i18n.language === "fi" ? "bold" : "regular" }}
      >
        <ListItemIcon>🇫🇮</ListItemIcon>
        {t("language.fi")}
      </MenuItem>
      <MenuItem
        onClick={() => {
          i18n
            .changeLanguage("en")
            .then(() => {
              navigate(0)
            })
            .catch((error) => {
              logger.error("Error changing language to Finnish:", {
                error,
              })
            })
        }}
        sx={{ fontWeight: i18n.language === "en" ? "bold" : "regular" }}
      >
        <ListItemIcon>🇬🇧</ListItemIcon>
        {t("language.en")}
      </MenuItem>
    </Menu>
  )
}

export const LoginContainer: React.FC<ILoginContainer> = ({ children }) => {
  const [lngAnchorEl, setLngAnchorEl] = useState<null | HTMLElement>(null)
  const handleLngClick = (event: React.MouseEvent<HTMLElement>) => {
    setLngAnchorEl(event.currentTarget)
  }

  return (
    <>
      <Box sx={{ top: 10, left: 10, position: "absolute", zIndex: 100 }} className="sentry-mask">
        <IconButton
          className="languageMenuButton"
          aria-label="Change language"
          sx={{ p: 1 }}
          onClick={handleLngClick}
        >
          <Language sx={{ color: "white", fontSize: "2rem" }} />
        </IconButton>
      </Box>
      <LngMenu lngAnchorEl={lngAnchorEl} setLngAnchorEl={setLngAnchorEl} />
      <Container className={styles["login-container"]} maxWidth="sm">
        {children}
      </Container>
    </>
  )
}
