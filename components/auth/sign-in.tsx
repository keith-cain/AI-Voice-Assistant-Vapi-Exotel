
"use client"

import { signIn } from "next-auth/react"
import { Button } from "../ui/button"
 
export default function SignIn() {
  return <Button className="rounded-lg" onClick={() => signIn("google")}>Sign in with Google</Button>
}
