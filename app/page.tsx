export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-8">Anonymous Feedback Collector</h1>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-2xl">
        Collect anonymous feedback from users through a simple, accessible form. 
        Perfect for organizations looking to gather honest opinions and suggestions.
      </p>
      <a 
        href="/feedback" 
        className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
      >
        Submit Feedback
      </a>
    </main>
  );
}
