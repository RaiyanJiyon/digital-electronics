import type { Metadata } from "next"
import RegisterForm from "./components/register-form"

export const metadata: Metadata = {
  title: "Register | Digital E-Commerce",
  description: "Create a new account to start shopping with us",
}

export default function RegisterPage() {
  return (
    <div className="w-full px-4 py-8 sm:py-12">
      <div className="mx-auto w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold sm:text-3xl">Create an Account</h1>
          <p className="text-muted-foreground">
            Sign up to get access to exclusive deals and personalized recommendations
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  )
}
