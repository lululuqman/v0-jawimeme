"use client"

import type React from "react"

import { useState, useRef, useEffect, useCallback } from "react"
import { Download, Upload, ImageIcon, Type, Palette, Sparkles, GripVertical } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const MEME_TEMPLATES = [
  { id: "drake", name: "Drake", url: "https://i.imgflip.com/30b1gx.jpg" },
  { id: "distracted", name: "Distracted BF", url: "https://i.imgflip.com/1ur9b0.jpg" },
  { id: "buttons", name: "Two Buttons", url: "https://i.imgflip.com/1g8my4.jpg" },
  { id: "change", name: "Change Mind", url: "https://i.imgflip.com/24y43o.jpg" },
]

const JAWI_FONTS = [
  { id: "amiri", name: "Amiri", family: "'Amiri', serif" },
  { id: "scheherazade", name: "Scheherazade New", family: "'Scheherazade New', serif" },
  { id: "noto", name: "Noto Naskh Arabic", family: "'Noto Naskh Arabic', serif" },
]

type TextMode = "jawi" | "rumi"

const RUMI_TO_JAWI: Record<string, string> = {
  a: "ا",
  e: "ي",
  i: "ي",
  o: "و",
  u: "و",
  b: "ب",
  c: "چ",
  d: "د",
  f: "ف",
  g: "ݢ",
  h: "ه",
  j: "ج",
  k: "ک",
  l: "ل",
  m: "م",
  n: "ن",
  p: "ڤ",
  q: "ق",
  r: "ر",
  s: "س",
  t: "ت",
  v: "ۏ",
  w: "و",
  x: "کس",
  y: "ي",
  z: "ز",
  ng: "ڠ",
  ny: "ڽ",
  sy: "ش",
  kh: "خ",
  gh: "غ",
  th: "ث",
  dz: "ذ",
  ts: "ث",
  " ": " ",
  ".": ".",
  ",": "،",
  "!": "!",
  "?": "؟",
}

const DIGRAPHS = ["ng", "ny", "sy", "kh", "gh", "th", "dz", "ts"]

function transliterateToJawi(text: string): string {
  let result = ""
  let i = 0
  const lowerText = text.toLowerCase()

  while (i < lowerText.length) {
    let matched = false
    for (const digraph of DIGRAPHS) {
      if (lowerText.substring(i, i + digraph.length) === digraph) {
        result += RUMI_TO_JAWI[digraph]
        i += digraph.length
        matched = true
        break
      }
    }
    if (!matched) {
      const char = lowerText[i]
      result += RUMI_TO_JAWI[char] || char
      i++
    }
  }
  return result
}

interface TextPosition {
  x: number
  y: number
}

export function MemeGenerator() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [topText, setTopText] = useState("")
  const [bottomText, setBottomText] = useState("")
  const [topTextMode, setTopTextMode] = useState<TextMode>("rumi")
  const [bottomTextMode, setBottomTextMode] = useState<TextMode>("rumi")
  const [fontSize, setFontSize] = useState(48)
  const [jawiFont, setJawiFont] = useState("amiri")
  const [textColor, setTextColor] = useState("#ffffff")
  const [strokeColor, setStrokeColor] = useState("#000000")
  const [enableStroke, setEnableStroke] = useState(true)
  const [fontsLoaded, setFontsLoaded] = useState(false)

  const [topTextPos, setTopTextPos] = useState<TextPosition>({ x: 0.5, y: 0.1 })
  const [bottomTextPos, setBottomTextPos] = useState<TextPosition>({ x: 0.5, y: 0.9 })
  const [dragging, setDragging] = useState<"top" | "bottom" | null>(null)

  const [topTextRumi, setTopTextRumi] = useState("")
  const [bottomTextRumi, setBottomTextRumi] = useState("")

  useEffect(() => {
    const link = document.createElement("link")
    link.href =
      "https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Scheherazade+New:wght@400;700&family=Noto+Naskh+Arabic:wght@400;700&family=Inter:wght@400;500;600;700&display=swap"
    link.rel = "stylesheet"
    document.head.appendChild(link)

    document.fonts.ready.then(() => {
      setFontsLoaded(true)
    })

    return () => {
      document.head.removeChild(link)
    }
  }, [])

  useEffect(() => {
    loadImageFromUrl(MEME_TEMPLATES[0].url)
  }, [])

  const loadImageFromUrl = (url: string) => {
    const img = new Image()
    img.crossOrigin = "anonymous"
    img.onload = () => setImage(img)
    img.onerror = () => console.error("Failed to load image")
    img.src = url
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const img = new Image()
        img.onload = () => setImage(img)
        img.src = event.target?.result as string
      }
      reader.readAsDataURL(file)
    }
  }

  const getFont = useCallback(
    (mode: TextMode) => {
      if (mode === "jawi") {
        const font = JAWI_FONTS.find((f) => f.id === jawiFont)
        return font?.family || JAWI_FONTS[0].family
      }
      return "'Impact', 'Arial Black', sans-serif"
    },
    [jawiFont],
  )

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !image) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = image.width
    canvas.height = image.height

    ctx.drawImage(image, 0, 0)

    const drawText = (text: string, pos: TextPosition, mode: TextMode) => {
      if (!text) return

      const displayText = mode === "rumi" ? text.toUpperCase() : text
      const font = getFont(mode)

      ctx.font = `bold ${fontSize}px ${font}`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.direction = mode === "jawi" ? "rtl" : "ltr"

      const x = pos.x * canvas.width
      const y = pos.y * canvas.height

      if (enableStroke) {
        ctx.strokeStyle = strokeColor
        ctx.lineWidth = fontSize / 12
        ctx.lineJoin = "round"
        ctx.miterLimit = 2
        ctx.strokeText(displayText, x, y)
      }

      ctx.fillStyle = textColor
      ctx.fillText(displayText, x, y)
    }

    drawText(topText, topTextPos, topTextMode)
    drawText(bottomText, bottomTextPos, bottomTextMode)
  }, [
    image,
    topText,
    bottomText,
    topTextMode,
    bottomTextMode,
    fontSize,
    jawiFont,
    textColor,
    strokeColor,
    enableStroke,
    getFont,
    topTextPos,
    bottomTextPos,
  ])

  useEffect(() => {
    if (fontsLoaded) {
      drawCanvas()
    }
  }, [drawCanvas, fontsLoaded])

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null

    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height

    return {
      x: ((e.clientX - rect.left) * scaleX) / canvas.width,
      y: ((e.clientY - rect.top) * scaleY) / canvas.height,
    }
  }

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e)
    if (!coords) return

    const canvas = canvasRef.current
    if (!canvas) return

    const threshold = 50 / canvas.height

    const topDist = Math.abs(coords.y - topTextPos.y)
    const bottomDist = Math.abs(coords.y - bottomTextPos.y)

    if (topText && topDist < threshold && topDist < bottomDist) {
      setDragging("top")
    } else if (bottomText && bottomDist < threshold) {
      setDragging("bottom")
    }
  }

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!dragging) return

    const coords = getCanvasCoords(e)
    if (!coords) return

    const clampedX = Math.max(0.05, Math.min(0.95, coords.x))
    const clampedY = Math.max(0.05, Math.min(0.95, coords.y))

    if (dragging === "top") {
      setTopTextPos({ x: clampedX, y: clampedY })
    } else {
      setBottomTextPos({ x: clampedX, y: clampedY })
    }
  }

  const handleMouseUp = () => {
    setDragging(null)
  }

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const link = document.createElement("a")
    link.download = "meme-jawi.png"
    link.href = canvas.toDataURL("image/png")
    link.click()
  }

  const handleTopTextModeChange = (newMode: TextMode) => {
    if (newMode === "jawi" && topTextMode === "rumi") {
      setTopTextRumi(topText)
      setTopText(transliterateToJawi(topText))
    } else if (newMode === "rumi" && topTextMode === "jawi") {
      setTopText(topTextRumi)
    }
    setTopTextMode(newMode)
  }

  const handleBottomTextModeChange = (newMode: TextMode) => {
    if (newMode === "jawi" && bottomTextMode === "rumi") {
      setBottomTextRumi(bottomText)
      setBottomText(transliterateToJawi(bottomText))
    } else if (newMode === "rumi" && bottomTextMode === "jawi") {
      setBottomText(bottomTextRumi)
    }
    setBottomTextMode(newMode)
  }

  const TextModeToggle = ({
    mode,
    onChange,
    label,
  }: {
    mode: TextMode
    onChange: (mode: TextMode) => void
    label: string
  }) => (
    <div className="flex items-center justify-between">
      <Label className="text-sm font-medium text-slate-300">{label}</Label>
      <div className="flex rounded-lg overflow-hidden border border-slate-600/50 bg-slate-800/50">
        <button
          type="button"
          onClick={() => onChange("jawi")}
          className={`px-4 py-2 text-sm font-medium transition-all duration-300 ${
            mode === "jawi"
              ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-900"
              : "text-slate-400 hover:text-teal-300 hover:bg-slate-700/50"
          }`}
        >
          جاوي
        </button>
        <button
          type="button"
          onClick={() => onChange("rumi")}
          className={`px-4 py-2 text-sm font-medium transition-all duration-300 ${
            mode === "rumi"
              ? "bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-900"
              : "text-slate-400 hover:text-teal-300 hover:bg-slate-700/50"
          }`}
        >
          Rumi
        </button>
      </div>
    </div>
  )

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Canvas Preview Card */}
      <div className="glass-card rounded-2xl p-6 glow-teal">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
            <ImageIcon className="w-4 h-4 text-slate-900" />
          </div>
          <h2 className="text-lg font-semibold text-white">Pratonton</h2>
        </div>

        <div className="flex items-center gap-2 text-sm text-teal-300 bg-teal-500/10 p-3 rounded-xl mb-4 border border-teal-500/20">
          <GripVertical className="w-4 h-4" />
          <span>Seret teks untuk mengubah kedudukan</span>
        </div>

        <div className="relative bg-slate-900/50 rounded-xl overflow-hidden flex items-center justify-center min-h-[300px] border border-slate-700/50">
          <canvas
            ref={canvasRef}
            className={`max-w-full max-h-[500px] object-contain transition-transform ${
              dragging ? "cursor-grabbing scale-[1.01]" : "cursor-grab"
            }`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          />
          {!image && (
            <div className="absolute inset-0 flex items-center justify-center text-slate-500">
              <p>Tiada gambar dipilih</p>
            </div>
          )}
        </div>

        <button
          onClick={handleDownload}
          disabled={!image}
          className="w-full mt-4 btn-primary text-white font-semibold py-3 px-6 rounded-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          Muat Turun Meme
        </button>
      </div>

      {/* Controls Card */}
      <div className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-slate-900" />
          </div>
          <h2 className="text-lg font-semibold text-white">Panel Kawalan</h2>
        </div>

        <div className="space-y-6">
          {/* Image Upload Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-slate-300 flex items-center gap-2">
              <Upload className="w-4 h-4" />
              Pilih Imej
            </Label>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full btn-secondary text-slate-900 font-medium py-3 px-4 rounded-xl flex items-center justify-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Muat Naik Gambar
            </button>

            <div className="grid grid-cols-2 gap-2">
              {MEME_TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  onClick={() => loadImageFromUrl(template.url)}
                  className="text-xs py-2.5 px-3 rounded-lg bg-slate-800/80 text-slate-300 border border-slate-700/50 hover:border-teal-500/50 hover:text-teal-300 hover:bg-slate-700/50 transition-all duration-300"
                >
                  {template.name}
                </button>
              ))}
            </div>
          </div>

          {/* Text Controls */}
          <div className="space-y-4 pt-4 border-t border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-300">
              <Type className="w-4 h-4" />
              <span className="text-sm font-medium">Tetapan Teks</span>
            </div>

            {/* Top Text */}
            <div className="space-y-2">
              <TextModeToggle mode={topTextMode} onChange={handleTopTextModeChange} label="Teks Atas" />
              <Input
                value={topText}
                onChange={(e) => {
                  setTopText(e.target.value)
                  if (topTextMode === "rumi") setTopTextRumi(e.target.value)
                }}
                dir={topTextMode === "jawi" ? "rtl" : "ltr"}
                placeholder={topTextMode === "jawi" ? "تولیس تيکس اتس..." : "Tulis teks atas..."}
                className="bg-slate-800/50 border-slate-700/50 text-white placeholder:text-slate-500 focus:border-teal-500/50 focus:ring-teal-500/20"
                style={{
                  fontFamily: topTextMode === "jawi" ? JAWI_FONTS.find((f) => f.id === jawiFont)?.family : "inherit",
                }}
              />
            </div>

            {/* Bottom Text */}
            <div className="space-y-2">
              <TextModeToggle mode={bottomTextMode} onChange={handleBottomTextModeChange} label="Teks Bawah" />
              <Input
                value={bottomText}
                onChange={(e) => {
                  setBottomText(e.target.value)
                  if (bottomTextMode === "rumi") setBottomTextRumi(e.target.value)
                }}
                dir={bottomTextMode === "jawi" ? "rtl" : "ltr"}
                placeholder={bottomTextMode === "jawi" ? "تولیس تيکس باوه..." : "Tulis teks bawah..."}
                className="bg-slate-800/50 border-slate-700/50 text-white placeholder:text-slate-500 focus:border-teal-500/50 focus:ring-teal-500/20"
                style={{
                  fontFamily: bottomTextMode === "jawi" ? JAWI_FONTS.find((f) => f.id === jawiFont)?.family : "inherit",
                }}
              />
            </div>
          </div>

          {/* Styling Controls */}
          <div className="space-y-4 pt-4 border-t border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-300">
              <Palette className="w-4 h-4" />
              <span className="text-sm font-medium">Gaya & Warna</span>
            </div>

            {/* Jawi Font */}
            <div className="space-y-2">
              <Label className="text-sm text-slate-400">Fon Jawi</Label>
              <Select value={jawiFont} onValueChange={setJawiFont}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700/50 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  {JAWI_FONTS.map((font) => (
                    <SelectItem key={font.id} value={font.id} className="text-white hover:bg-slate-700">
                      <span style={{ fontFamily: font.family }}>{font.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Font Size */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="text-sm text-slate-400">Saiz Fon</Label>
                <span className="text-sm text-teal-400 font-medium">{fontSize}px</span>
              </div>
              <Slider
                value={[fontSize]}
                onValueChange={(value) => setFontSize(value[0])}
                min={20}
                max={100}
                step={1}
                className="py-2"
              />
            </div>

            {/* Colors */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm text-slate-400">Warna Teks</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-10 h-10 rounded-lg cursor-pointer border-2 border-slate-600 bg-transparent"
                  />
                  <Input
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="flex-1 bg-slate-800/50 border-slate-700/50 text-white text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="stroke"
                    checked={enableStroke}
                    onCheckedChange={(checked) => setEnableStroke(checked as boolean)}
                    className="border-slate-600 data-[state=checked]:bg-teal-500 data-[state=checked]:border-teal-500"
                  />
                  <Label htmlFor="stroke" className="text-sm text-slate-400 cursor-pointer">
                    Garisan
                  </Label>
                </div>
                {enableStroke && (
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={strokeColor}
                      onChange={(e) => setStrokeColor(e.target.value)}
                      className="w-10 h-10 rounded-lg cursor-pointer border-2 border-slate-600 bg-transparent"
                    />
                    <Input
                      value={strokeColor}
                      onChange={(e) => setStrokeColor(e.target.value)}
                      className="flex-1 bg-slate-800/50 border-slate-700/50 text-white text-xs"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
