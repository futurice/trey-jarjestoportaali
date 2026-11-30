import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useMemo,
  useCallback,
} from "react"
import toast from "react-hot-toast"
import { useTranslation } from "react-i18next"
import { AuthError, Session, User } from "@supabase/supabase-js"
import { authorizeUser, AuthResponseError } from "../services/authService"
import { Roles } from "./Roles"
import { supabase } from "./authClient"

export interface AuthContextType {
  session: Session | null
  setSession: (session: Session | null) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
  logout: () => void
  user: User | null
  setUser: (user: User | null) => void
  treyUser: TreyUser | null
  signIn: ({
    username,
    password,
    callbackFunction,
  }: {
    username: string
    password: string
    callbackFunction: () => void
  }) => Promise<void>
  forgotPasswordRequest: (email: string) => Promise<RequestResponse>
  resetPassword: (newPassword: string, token: string | null) => Promise<RequestResponse>
  changePassword: (newPassword: string) => Promise<RequestResponse>
}

export interface RequestResponse {
  success: boolean
  message?: string
}

interface AuthProviderProps {
  children: ReactNode
}

export interface TreyUser {
  id: string
  role: Roles
  organizationId: string | null
}

// Create the context
const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Custom hook to use the auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

// Auth Provider Component
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const { t } = useTranslation()

  useEffect(() => {
    const refresh = async () => {
      const { data, error } = await supabase.auth.refreshSession()
      const { data: userData, error: userError } = await supabase.auth.getUser()
      if (error || userError) {
        setUser(null)
        setSession(null)
        return
      }
      setSession(data.session)
      setUser(userData.user)
    }
    refresh()
  }, [])

  // Check for existing session on mount
  useEffect(() => {
    let isMounted = true

    const init = async () => {
      setIsLoading(true)
      try {
        const { data, error } = await supabase.auth.getSession()
        if (error || !isMounted || !data.session) {
          setUser(null)
          setSession(null)
          return
        }
        setSession(data.session)
        setUser(data.session?.user ?? null)
      } catch (e) {
        console.error("Error loading session:", e)
        if (!isMounted) return
        setSession(null)
        setUser(null)
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    init()

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      console.debug(event, session)
      // Keep callback fast; Supabase warns events can fire frequently and to avoid heavy work here. :contentReference[oaicite:2]{index=2}
      setSession(session)
      setUser(session?.user ?? null)

      if (event === "SIGNED_OUT") {
        setSession(null)
        setUser(null)
      }
    })

    return () => {
      isMounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(
    async ({
      username,
      password,
      callbackFunction,
    }: {
      username: string
      password: string
      callbackFunction: () => void
    }) => {
      setIsLoading(true)
      try {
        const res = await authorizeUser(username, password)
        if (!res || (res as AuthResponseError).status) {
          throw res
        }
        const supabaseRes = await supabase.auth.setSession({
          access_token: res.access_token,
          refresh_token: res.refresh_token,
        })
        if (supabaseRes.error) {
          toast.error("Error setting session: " + supabaseRes.error.message)
        } else if (supabaseRes.data.session) {
          toast.success("Successfully signed in!")
          setSession(supabaseRes.data.session)
          setUser(supabaseRes.data.user)
          // Execute the callback function after successful sign-in
          callbackFunction()
        }
      } catch (err: unknown) {
        if ((err as AuthResponseError).status === 401) {
          toast.error(t("login.toast.invalid_credentials"))
        } else {
          toast.error(t("login.toast.error"))
        }
      } finally {
        setIsLoading(false)
      }
    },
    [t],
  )

  const forgotPasswordRequest = useCallback(async (email: string): Promise<RequestResponse> => {
    setIsLoading(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${globalThis.location.origin}/reset-password`,
      })
      if (error) {
        toast.error("Error sending reset password email: " + error.message)
        return { success: false, message: error.message }
      } else {
        toast.success("Password reset email sent!")
        return { success: true }
      }
    } catch (err: unknown) {
      toast.error("Error during password reset request: " + (err as AuthError).message)
      return { success: false, message: (err as AuthError).message }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const resetPassword = useCallback(
    async (newPassword: string, token: string | null): Promise<RequestResponse> => {
      if (!token) {
        return { success: false, message: "Invalid token" }
      }
      setIsLoading(true)
      try {
        const { data } = await supabase.auth.verifyOtp({ token_hash: token, type: "recovery" })
        if (!data) {
          return { success: false, message: "Invalid token" }
        }
        setSession(data.session)
        setUser(data.user)
        const { error } = await supabase.auth.updateUser({
          password: newPassword,
        })
        if (error) {
          return { success: false, message: error.message }
        } else {
          return { success: true }
        }
      } catch (err: unknown) {
        return { success: false, message: (err as AuthError).message }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const changePassword = useCallback(async (newPassword: string): Promise<RequestResponse> => {
    setIsLoading(true)
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })
      if (error) {
        return { success: false, message: error.message }
      } else {
        return { success: true }
      }
    } catch (err: unknown) {
      return { success: false, message: (err as AuthError).message }
    } finally {
      setIsLoading(false)
    }
  }, [])

  const treyUser = useMemo((): TreyUser | null => {
    if (!user) {
      return null
    }

    return {
      id: user.id,
      role: (user.user_metadata?.trey_role as Roles) || Roles.NONE,
      organizationId: user.user_metadata?.organization_id || null,
    }
  }, [user])

  const logout = useCallback(async (): Promise<void> => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) {
        toast.error("Error during logout: " + error.message)
        return
      }
    } catch (err: unknown) {
      toast.error("Unexpected error during logout: " + (err as AuthError).message)
    } finally {
      setSession(null)
      setUser(null)
    }
  }, [])

  const value: AuthContextType = useMemo(
    () => ({
      session,
      setSession,
      isLoading,
      setIsLoading,
      logout,
      user,
      setUser,
      treyUser,
      signIn,
      forgotPasswordRequest,
      resetPassword,
      changePassword,
    }),
    [
      session,
      setSession,
      isLoading,
      logout,
      user,
      setUser,
      treyUser,
      signIn,
      forgotPasswordRequest,
      resetPassword,
      changePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
