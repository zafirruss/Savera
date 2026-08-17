export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 rounded-3xl bg-gradient-to-br from-[#6F93A1] to-[#4A7B8C] flex items-center justify-center mx-auto animate-pulse-slow">
          <span className="text-white font-bold text-lg">S</span>
        </div>
        <p className="text-xs text-[#9ca3af]">Memuat SAVERA...</p>
      </div>
    </div>
  );
}
