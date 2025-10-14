import React from 'react'

const Navbar = () => {
  return (
    <nav className="flex justify-between items-center px-8 py-2
      backdrop-blur-xl bg-gradient-to-r from-indigo-900/60 via-indigo-800/40 to-indigo-900/60 
      border-b border-indigo-400/30 shadow-[0_0_20px_rgba(99,102,241,0.4)] w-full top-0">
      
      <div className="logo">
        <span className="font-bold md:font-extrabold text-lg md:text-2xl tracking-wider text-indigo-100 drop-shadow-lg">
          My<span className="text-indigo-400">Task</span>
        </span>
      </div>
    </nav>
  )
}

export default Navbar