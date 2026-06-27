'use client';

interface Props {
  error: Error;
  reset: () => void;
}

export default function ErrorPage({ error, reset }: Props) {
  return (
    <div className="h-screen flex flex-col items-center justify-center">

      <h1 className="text-2xl font-bold text-red-600">
        Oops! Error occurred
      </h1>

      <p className="text-gray-500 mt-2">
        {error.message}
      </p>

      <button
        onClick={() => reset()}
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
      >
        Try again
      </button>

    </div>
  );
}