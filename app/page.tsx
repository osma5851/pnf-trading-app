import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div>
          <h1 className="text-5xl font-bold text-emerald-400 mb-2">P&amp;F Trading</h1>
          <p className="text-xl text-gray-400">Point &amp; Figure Chart Analysis Engine</p>
          <p className="text-sm text-gray-600 mt-1">Based on Jeremy du Plessis — The Definitive Guide (2nd Ed.)</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-left">
          {[
            { title: "P&F Chart Engine", desc: "3-box reversal, traditional/% box sizing", icon: "📊" },
            { title: "Pattern Detector", desc: "Double/Triple Top, Catapult, High Pole", icon: "🔍" },
            { title: "Signal Scorer", desc: "0–10 score with trend & RS adjustments", icon: "⚡" },
            { title: "Position Sizing", desc: "Fixed fractional risk management", icon: "💰" },
          ].map((f) => (
            <div key={f.title} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
              <div className="text-2xl mb-2">{f.icon}</div>
              <h3 className="font-semibold text-white">{f.title}</h3>
              <p className="text-sm text-gray-400">{f.desc}</p>
            </div>
          ))}
        </div>

        <Link
          href="/dashboard"
          className="inline-block bg-emerald-500 hover:bg-emerald-400 text-black font-bold px-8 py-3 rounded-xl transition-colors text-lg"
        >
          Open Dashboard →
        </Link>
      </div>
    </main>
  );
}
