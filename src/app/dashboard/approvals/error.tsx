'use client';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  console.error('APPROVALS ERROR:', error);
  return (
    <div className="p-10 bg-red-50 border border-red-300 rounded-lg m-6">
      <h2 className="text-xl font-bold text-red-800">Approvals Page Error</h2>
      <pre className="mt-4 text-sm text-red-600 overflow-auto whitespace-pre-wrap">
        {error.message}
      </pre>
      {error.digest && (
        <p className="mt-2 text-xs font-mono text-red-700">Error ID: {error.digest}</p>
      )}
      <button
        type="button"
        onClick={reset}
        className="mt-4 px-4 py-2 bg-red-600 text-white rounded cursor-pointer"
      >
        Try Again
      </button>
    </div>
  );
}
