import SignIn from "@/components/auth/sign-in";
import { ModeToggle } from "@/components/toogle";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-24 gap-16 sm:p-20 relative">
      <header className="w-full">
        <nav className="w-full">
          <div className="flex justify-between m-4 w-full items-center">
            <h1 className="text-4xl font-bold">Logician AI Voice Assistant</h1>
            <ModeToggle />
          </div>
        </nav>
      </header>

      <div>
        <Link href="/call-center">
          <Button className="rounded-full text-2xl px-8 py-4 m-4">Get Started</Button>
        </Link>
      </div>

      <SignIn />

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-4 left-1/2 transform -translate-x-1/2 w-[90%] max-w-md rounded-full border shadow-sm p-3">
        <ul className="flex justify-around items-center text-sm">
          <li>
            <Link href="/" className="flex flex-col items-center gap-1">
              <span>Home</span>
            </Link>
          </li>
          <li>
            <Link href="/call-center" className="flex flex-col items-center gap-1">
              <span>Call Center</span>
            </Link>
          </li>
          <li>
            <Link href="/settings" className="flex flex-col items-center gap-1">
              <span>Settings</span>
            </Link>
          </li>
          <li>
            <Link href="/profile" className="flex flex-col items-center gap-1">
              <span>Profile</span>
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  );
}
