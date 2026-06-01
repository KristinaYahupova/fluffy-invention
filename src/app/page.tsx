"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";

interface Shot {
  title: string;
  scene: string;
  lighting: string;
  angle: string;
  mood: string;
  prompt: string;
}

interface GenerationResult {
  productDescription: string;
  shots: Shot[];
  colorPalette: string[];
  stylingTips: string[];
}

const STYLES = [
  { value: "commercial", label: "Commercial / Clean" },
  { value: "lifestyle", label: "Lifestyle / Warm" },
  { value: "editorial", label: "Editorial / Dramatic" },
  { value: "minimal", label: "Minimal / Studio" },
  { value: "luxury", label: "Luxury / Premium" },
];

export default function Home() {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<string>("image/jpeg");
  const [style, setStyle] = useState("commercial");
  const [context, setContext] = useState("");
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    setMediaType(file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif");
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      const base64 = dataUrl.split(",")[1];
      setImageBase64(base64);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const generate = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64, mediaType, style, context }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const copyPrompt = async (prompt: string, index: number) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(index);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  const reset = () => {
    setImagePreview(null);
    setImageBase64(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Header */}
      <header className="border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-3">
          <div className="w-8 h-8 bg-violet-500 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <div>
            <h1 className="font-semibold text-white">Product Shot Generator</h1>
            <p className="text-xs text-gray-400">AI-powered photography concepts</p>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-8">
          {/* Left panel */}
          <div className="space-y-5">
            {/* Upload */}
            <div
              className={`relative rounded-2xl border-2 border-dashed transition-colors cursor-pointer ${
                dragging
                  ? "border-violet-400 bg-violet-950/30"
                  : imagePreview
                  ? "border-white/20 bg-white/5"
                  : "border-white/20 bg-white/5 hover:border-violet-400/60 hover:bg-white/8"
              }`}
              onClick={() => !imagePreview && fileInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
            >
              {imagePreview ? (
                <div className="relative">
                  <Image
                    src={imagePreview}
                    alt="Product"
                    width={600}
                    height={400}
                    className="rounded-2xl w-full h-64 object-cover"
                  />
                  <button
                    onClick={(e) => { e.stopPropagation(); reset(); }}
                    className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/70 flex items-center justify-center hover:bg-black text-white text-sm"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-sm font-medium text-gray-300">Drop your product image here</p>
                  <p className="text-xs text-gray-500 mt-1">or click to browse — PNG, JPG, WebP</p>
                </div>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onFileChange}
            />

            {/* Style selector */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                Photography Style
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {STYLES.map((s) => (
                  <button
                    key={s.value}
                    onClick={() => setStyle(s.value)}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                      style === s.value
                        ? "bg-violet-600 text-white"
                        : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Context */}
            <div>
              <label className="block text-xs font-medium text-gray-400 mb-2 uppercase tracking-wider">
                Brand / Context (optional)
              </label>
              <textarea
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g. Premium fast food brand, target audience is young adults, warm & energetic vibe..."
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 resize-none focus:outline-none focus:ring-1 focus:ring-violet-500 focus:border-violet-500 transition-colors"
                rows={3}
              />
            </div>

            {/* Generate button */}
            <button
              onClick={generate}
              disabled={!imageBase64 || loading}
              className="w-full py-3 rounded-xl font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-violet-600 hover:bg-violet-500 active:scale-95"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Generating concepts...
                </span>
              ) : (
                "Generate Product Shots"
              )}
            </button>

            {error && (
              <div className="rounded-xl bg-red-950/60 border border-red-800/60 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}
          </div>

          {/* Right panel — results */}
          <div>
            {!result && !loading && (
              <div className="flex flex-col items-center justify-center h-full min-h-64 text-center text-gray-600 py-16">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="text-sm">Upload a product image and click generate</p>
                <p className="text-xs mt-1 text-gray-700">Claude will create 4 professional shot concepts</p>
              </div>
            )}

            {loading && (
              <div className="space-y-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="rounded-2xl bg-white/5 border border-white/10 p-5 animate-pulse">
                    <div className="h-4 bg-white/10 rounded w-1/3 mb-3" />
                    <div className="h-3 bg-white/10 rounded w-full mb-2" />
                    <div className="h-3 bg-white/10 rounded w-4/5 mb-2" />
                    <div className="h-3 bg-white/10 rounded w-3/4" />
                  </div>
                ))}
              </div>
            )}

            {result && (
              <div className="space-y-5">
                {/* Product summary */}
                <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-1">Product</p>
                  <p className="text-sm text-gray-200">{result.productDescription}</p>

                  {result.colorPalette?.length > 0 && (
                    <div className="mt-3 flex items-center gap-2">
                      <span className="text-xs text-gray-500">Palette</span>
                      <div className="flex gap-1.5">
                        {result.colorPalette.map((color, i) => (
                          <div
                            key={i}
                            title={color}
                            className="w-5 h-5 rounded-full border border-white/20"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Shots */}
                {result.shots?.map((shot, i) => (
                  <div key={i} className="rounded-2xl bg-white/5 border border-white/10 p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs text-violet-400 font-medium uppercase tracking-wider">
                          Shot {i + 1}
                        </span>
                        <h3 className="font-semibold text-white">{shot.title}</h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="bg-white/5 rounded-xl p-3">
                        <p className="text-gray-500 mb-1 font-medium">Scene</p>
                        <p className="text-gray-300 leading-relaxed">{shot.scene}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3">
                        <p className="text-gray-500 mb-1 font-medium">Lighting</p>
                        <p className="text-gray-300 leading-relaxed">{shot.lighting}</p>
                      </div>
                      <div className="bg-white/5 rounded-xl p-3">
                        <p className="text-gray-500 mb-1 font-medium">Angle & Mood</p>
                        <p className="text-gray-300 leading-relaxed">{shot.angle} · {shot.mood}</p>
                      </div>
                    </div>

                    {/* Prompt */}
                    <div className="bg-gray-900/60 rounded-xl p-3 border border-white/5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-500 font-medium">AI Image Prompt</span>
                        <button
                          onClick={() => copyPrompt(shot.prompt, i)}
                          className="text-xs text-violet-400 hover:text-violet-300 transition-colors flex items-center gap-1"
                        >
                          {copiedPrompt === i ? (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                              Copied!
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                              </svg>
                              Copy
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-xs text-gray-400 leading-relaxed font-mono">{shot.prompt}</p>
                    </div>
                  </div>
                ))}

                {/* Styling tips */}
                {result.stylingTips?.length > 0 && (
                  <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-medium mb-3">Styling Tips</p>
                    <ul className="space-y-2">
                      {result.stylingTips.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                          <span className="text-violet-400 mt-0.5">·</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
