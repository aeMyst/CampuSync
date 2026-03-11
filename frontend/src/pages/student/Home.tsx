function Home() {
  return (
    <>
      <div className="p-4">
        <h1>Home/Following Page!!</h1>
        
        {/* Test squares for scroll testing - remove later */}
        <div className="mt-4 space-y-4">
          <div className="h-64 w-full bg-blue-500 rounded-lg flex items-center justify-center text-white text-xl font-bold">
            Square 1
          </div>
          <div className="h-64 w-full bg-green-500 rounded-lg flex items-center justify-center text-white text-xl font-bold">
            Square 2
          </div>
          <div className="h-64 w-full bg-yellow-500 rounded-lg flex items-center justify-center text-white text-xl font-bold">
            Square 3
          </div>
          <div className="h-64 w-full bg-red-500 rounded-lg flex items-center justify-center text-white text-xl font-bold">
            Square 4
          </div>
        </div>
      </div>
    </>
  );
}

export default Home;
