import type { Metadata } from "next"
import LoginForm from "./components/login-form"

export const metadata: Metadata = {
  title: "Login | Digital E-Commerce",
  description: "Sign in to your account to continue shopping",
}

export default function LoginPage() {
  return (
    <div className="w-full px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">Sign In</h1>
          <p className="text-muted-foreground">Welcome back! Sign in to access your account</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
