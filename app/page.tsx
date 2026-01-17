import { MemeGenerator } from "@/components/meme-generator"
import { Sparkles } from "lucide-react"

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0f172a] relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#0f172a]" />

      {/* Decorative floating elements */}
      <div className="absolute top-20 left-10 w-4 h-4 bg-teal-400/30 rotate-45 animate-float" />
      <div className="absolute top-40 right-20 w-3 h-3 bg-cyan-400/20 rotate-45 animate-float-delayed" />
      <div className="absolute bottom-40 left-20 w-2 h-2 bg-emerald-400/25 rotate-45 animate-float" />
      <div className="absolute top-1/3 right-10 w-5 h-5 bg-teal-500/15 rotate-45 animate-float-delayed" />
      <div className="absolute bottom-20 right-1/4 w-3 h-3 bg-cyan-300/20 rotate-45 animate-float" />

      {/* Glow orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-3xl" />

      <div className="relative z-10 py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center glow-teal">
                <span className="text-xl font-bold text-slate-900">ج</span>
              </div>
              <span className="text-white font-semibold text-lg">Jawi Meme</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full glass-card">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span className="text-teal-300 text-sm font-medium">AI Powered</span>
            </div>
          </div>

          {/* Hero Title */}
          <div className="text-center mb-10">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4">
              Cipta Meme Kreatif
              <br />
              <span className="text-gradient">dengan Jawi</span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Penjana meme pertama dengan sokongan penuh tulisan Jawi. Tukar teks Rumi ke Jawi secara automatik!
            </p>
          </div>

          <MemeGenerator />

          {/* Footer */}
          <div className="text-center mt-12 text-slate-500 text-sm">
            Dibina dengan penuh kasih sayang untuk peminat Jawi
          </div>
        </div>
      </div>
    </main>
  )
}
