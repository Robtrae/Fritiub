'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center text-white">
      <div className="text-center space-y-4">
        <h2 className="text-xl font-bold">Something went wrong!</h2>
        <p className="text-gray-400 max-w-md mx-auto">
          We couldn't load the data. This might be due to the Invidious instance being down or rate-limited.
        </p>
        <button
          onClick={() => reset()}
          className="bg-red-600 px-6 py-2 rounded-full hover:bg-red-700 transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
