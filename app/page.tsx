import SignIn from "@/components/auth/sign-in";
import { ModeToggle } from "@/components/toogle";
import { VapiButton } from "./components/VapiButton";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <div>
        <ModeToggle/> <h3>Choose Your theme and proceed </h3>
         <h3>System Under development you can try the demo even without authentication</h3>

      </div>
      <div>
        <Link href={"/call-center"} ><Button className="rounded-4xl text-2xl p-8 m-4"   >Get Started</Button></Link>
      </div>
     <SignIn/>
     
    </div>
  );
}
