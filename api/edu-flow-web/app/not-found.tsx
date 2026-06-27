export default function NotFound() {
  return (
    <div className="h-screen flex flex-col items-center justify-center">

      <h1 className="text-3xl font-bold">
        404
      </h1>

      <p className="text-gray-500 mt-2">
        Page not found
      </p>

      <a
        href="/dashboard"
        className="mt-4 text-blue-600 underline"
      >
        Go back to dashboard
      </a>

    </div>
  );
}