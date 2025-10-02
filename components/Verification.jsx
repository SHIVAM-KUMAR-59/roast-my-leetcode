import React from 'react'

const Verification = ({ setEmail, setPassword, submitForm }) => {
  return (
    <main className="min-h-screen  py-12 px-4">
      <div className="max-w-5xl xl:max-w-6xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-12 text-center">
          Dashboard Overview
        </h1>

        <div className="flex justify-center items-center gap-8 ">
          <div className="group relative w-full bg-black/20 rounded-3xl p-8 shadow-2xl  transition-all duration-300  border border-gray-700/50">
            <div className="absolute inset-0 bg-white/5 rounded-3xl opacity-0  transition-opacity duration-300"></div>
            <div className="relative flex flex-col items-center space-y-4">
              <p className="text-3xl font-bold text-white">
                Verify your Identity
              </p>

              <form
                className="flex flex-col gap-3 items-center text-gray-400 text-sm  w-full md:w-[80%] lg:w-[60%] xl:w-[40%]"
                onSubmit={submitForm}
              >
                <input
                  type="text"
                  placeholder="Enter your email"
                  className="w-full bg-transparent border border-gray-700/ rounded-lg py-2 px-4 focus:outline-none focus:border-blue-500"
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Enter your password"
                  className="w-full bg-transparent border border-gray-700/ rounded-lg py-2 px-4 focus:outline-none focus:border-blue-500"
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="submit"
                  className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors duration-300"
                >
                  Verify
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}

export default Verification
