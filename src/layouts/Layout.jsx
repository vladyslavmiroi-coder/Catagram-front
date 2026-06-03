function Layout({ children }) {
  return (
    <div className="min-h-screen overflow-hidden relative flex items-center justify-center bg-[#f4fbff] px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#7dd3fc33,transparent_35%),radial-gradient(circle_at_bottom_right,#22d3ee33,transparent_35%)]"></div>

      <div className="absolute top-12 left-12 text-6xl opacity-10 rotate-[-20deg]">
        🐾
      </div>

      <div className="absolute bottom-12 right-12 text-7xl opacity-10 rotate-[15deg]">
        🐾
      </div>

      <div className="relative z-10 w-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}

export default Layout;
