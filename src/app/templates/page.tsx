import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function Page() {
  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      <nav className="border-b border-[#EAEAEA] bg-white">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-xl font-semibold tracking-tight text-[#171717]">IdentityOS</Link>
          <Link href="/signup">
            <button className="bg-[#171717] text-white px-4 py-2 rounded-lg text-sm">Get started</button>
          </Link>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-6 py-24 text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#777777] hover:text-[#171717] mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to home
        </Link>
        <h1 className="text-5xl font-bold tracking-tight text-[#171717]">TEMPLATES</h1>
        <p className="text-lg text-[#777777] mt-6 max-w-2xl mx-auto">
          This page is under construction. It will be built in the next phase.
        </p>
      </div>
    </div>
  );
}