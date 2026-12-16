'use client';

import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();

  return (
    <section className="bg-white min-h-screen flex items-center justify-center px-6 py-12">
      <div className="max-w-xl w-full text-center">
        <h1 className="font-editorial text-7xl sm:text-8xl font-semibold tracking-tight text-[#0f172a] mb-2">
          404
        </h1>

        <div
          className="bg-[url(https://cdn.21st.dev/assets/mirror/35/354f63f88b57aceea4536df0c0cff0c3592aa46fe887ff910751fefc12f3e76c.gif)] h-[220px] sm:h-[290px] bg-center bg-no-repeat bg-contain mx-auto"
          aria-hidden="true"
        />

        <div className="mt-2">
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#0f172a] mb-2">
            Looks like you&apos;re lost
          </h2>
          <p className="text-sm sm:text-base text-slate-500 mb-6">
            The page you are looking for is not available!
          </p>

          <button
            type="button"
            onClick={() => router.push('/')}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-sm font-semibold text-white bg-[#0f172a] hover:bg-slate-800 shadow-md shadow-slate-900/10 transition-all cursor-pointer active:scale-95"
          >
            <ArrowLeft size={16} />
            <span>Go to Home</span>
          </button>
        </div>
      </div>
    </section>
  );
}
