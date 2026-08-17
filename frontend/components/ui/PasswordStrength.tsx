"use client";

function getStrength(pw: string) {
  if (!pw) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pw.length >= 8)  score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score, label: "Sangat Lemah", color: "bg-[#FF1717]" };
  if (score === 2) return { score, label: "Lemah",       color: "bg-orange-500" };
  if (score === 3) return { score, label: "Cukup",       color: "bg-amber-500" };
  if (score === 4) return { score, label: "Kuat",        color: "bg-[#6F93A1]" };
  return { score, label: "Sangat Kuat", color: "bg-emerald-500" };
}

export default function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const { score, label, color } = getStrength(password);
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${i < score ? color : "bg-[#e2ecf0]"}`} />
        ))}
      </div>
      <p className={`text-xs font-medium ${
        score <= 1 ? "text-[#FF1717]" : score === 2 ? "text-orange-500" : score === 3 ? "text-amber-500" : "text-emerald-600"
      }`}>
        {label}
        {score < 3 && password && <span className="text-[#9ca3af] font-normal ml-1">— tambahkan huruf besar, angka, atau simbol</span>}
      </p>
    </div>
  );
}
