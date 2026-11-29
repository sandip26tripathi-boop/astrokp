'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[VedicWisdom Global Self-Healing] Caught fatal error:', error);
  }, [error]);

  return (
    <html lang="hi">
      <body className="bg-[#FAF6EE] text-[#24180C] min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#FFFDF9] border-[1.5px] border-[#7A5428] rounded-2xl p-6 sm:p-8 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#5C3A16]/10 border border-[#B08942] flex items-center justify-center text-2xl">
            🛡️
          </div>
          <h2 className="text-xl font-bold font-serif text-[#24180C]">
            VedicWisdom Auto-Recovery
          </h2>
          <p className="text-xs text-[#3F2E1D] leading-relaxed">
            वैदिक विज़डम के वैश्विक अभिभावक ने सिस्टम को सुरक्षित बनाए रखा है। कृपया एप्लिकेशन पुनः लोड करें।
          </p>
          <div className="pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => reset()}
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#5C3A16] text-[#FFFDF9] font-bold text-xs sm:text-sm shadow-sm hover:bg-[#472C10] border border-[#B08942] transition"
            >
              रीसेट करें (Reset & Recover)
            </button>
            <button
              type="button"
              onClick={() => {
                window.location.href = '/';
              }}
              className="w-full min-h-[46px] py-2.5 px-4 rounded-xl bg-[#FFFDF9] border-[1.5px] border-[#7A5428] text-[#24180C] font-semibold text-xs sm:text-sm hover:bg-[#F3E9D6] transition"
            >
              मुख्य पृष्ठ पर जाएं (Reload Home)
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
