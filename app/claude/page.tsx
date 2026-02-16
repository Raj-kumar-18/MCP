"use client";

import { useState } from "react";

interface ToolUsage {
  name: string;
  input: Record<string, unknown>;
  result: string;
}

interface Response {
  response: string;
  toolsUsed: ToolUsage[];
  mode?: string;
}

export default function ClaudePage() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Response | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/claude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });

      let data;
      const responseText = await res.text();

      try {
        data = JSON.parse(responseText);
      } catch (e) {
        throw new Error(`Failed to parse response: ${responseText.slice(0, 100)}...`);
      }

      if (!res.ok) {
        setError(data.error || "Failed to process request");
        return;
      }

      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "An error occurred"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!loading && input.trim()) {
        handleSubmit(e as unknown as React.FormEvent);
      }
    }
  };

  const getToolIcon = (toolName: string) => {
    switch (toolName) {
      case "add_numbers":
        return "🧮";
      case "get_weather":
        return "🌤️";
      case "echo":
        return "🔊";
      default:
        return "🔧";
    }
  };

  const parseToolResult = (resultStr: string) => {
    try {
      return JSON.parse(resultStr);
    } catch {
      return { error: resultStr };
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-purple-950 to-slate-950 p-6 md:p-12" style={{ background: "linear-gradient(to bottom right, #020617, #3b0764, #020617)" }} suppressHydrationWarning>
      <div className="max-w-5xl mx-auto">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl" style={{ background: "rgba(168, 85, 247, 0.1)" }}></div>
          <div className="absolute bottom-20 right-10 w-72 h-72 bg-pink-500/10 rounded-full blur-3xl" style={{ background: "rgba(236, 72, 153, 0.1)" }}></div>
        </div>

        {/* Header Section */}
        <div className="text-center mb-12 relative z-10">
          <div className="inline-block mb-6">
            <span className="text-6xl md:text-7xl drop-shadow-lg">🤖</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-4" style={{ backgroundImage: "linear-gradient(to right, #a78bfa, #f472b6, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Open AI Tools
          </h1>
          <p className="text-purple-200 text-lg md:text-xl max-w-2xl mx-auto font-light" style={{ color: "#e9d5ff" }}>
            Experience AI-powered tool execution in real-time. Ask Open AI to calculate, fetch weather, and echo messages.
          </p>
          <div className="mt-4 inline-block px-4 py-2 bg-green-500/20 border border-green-500/40 rounded-full" style={{ background: "rgba(34, 197, 94, 0.2)", borderColor: "rgba(34, 197, 94, 0.4)" }}>
            <p className="text-green-300 text-sm font-semibold" style={{ color: "#86efac" }}>✨ Demo Mode Active</p>
          </div>
        </div>

        {/* Input Form */}
        <div className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl border border-purple-500/20 rounded-3xl p-8 md:p-10 mb-8 relative z-10 shadow-2xl">
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label className="block text-purple-200 text-lg font-bold mb-3">
                What would you like Open AI to do?
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder='Try: "What is 25 plus 17?" or "Get weather in Paris and London"'
                className="w-full px-6 py-4 bg-slate-900/50 border border-purple-400/30 rounded-2xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-500/30 transition text-lg resize-none h-24 md:h-32"
                disabled={loading}
              />

            </div>

            {/* Quick Examples */}
            <div className="mb-8">
              <p className="text-gray-400 text-sm font-semibold mb-3">Quick examples:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {[
                  "What is 15 plus 25?",
                  "Weather in Tokyo",
                  "Echo hello world",
                  "Get weather in Paris and London",
                ].map((example) => (
                  <button
                    key={example}
                    type="button"
                    onClick={() => setInput(example)}
                    className="px-4 py-3 bg-gradient-to-r from-purple-600/30 to-pink-600/30 border border-purple-400/40 text-purple-200 rounded-xl hover:from-purple-600/50 hover:to-pink-600/50 hover:border-purple-400/60 transition transform hover:scale-105 text-sm font-medium"
                    disabled={loading}
                  >
                    {example}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-4 rounded-2xl transition transform hover:scale-105 shadow-lg shadow-purple-500/50 text-lg"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <span className="animate-spin text-xl">⚡</span> Open AI is thinking...
                </span>
              ) : (
                "Ask Open AI"
              )}
            </button>
          </form>
        </div>

        {/* Error Display */}
        {error && (
          <div className="bg-gradient-to-br from-red-900/30 to-red-900/10 border border-red-500/50 rounded-2xl p-6 mb-8 relative z-10 backdrop-blur-xl">
            <p className="text-red-200 font-bold flex items-center gap-2">
              <span className="text-2xl">⚠️</span> Error
            </p>
            <p className="text-red-100 mt-3">{error}</p>
          </div>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-8 relative z-10">
            {/* Tools Used Section */}
            {result.toolsUsed.length > 0 && (
              <div>
                <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                  <span className="text-3xl">🔧</span> Tools Executed ({result.toolsUsed.length})
                </h2>
                <div className="grid gap-4">
                  {result.toolsUsed.map((tool, idx) => {
                    const parsedResult = parseToolResult(tool.result);
                    return (
                      <div
                        key={idx}
                        className="bg-gradient-to-br from-slate-800/40 to-slate-900/40 backdrop-blur-xl border border-purple-500/20 rounded-2xl p-6 hover:border-purple-500/40 transition shadow-lg hover:shadow-purple-500/20"
                      >
                        {/* Tool Header */}
                        <div className="flex items-center gap-4 mb-5">
                          <span className="text-4xl">{getToolIcon(tool.name)}</span>
                          <div>
                            <h3 className="text-xl font-bold text-purple-200">
                              {tool.name.replace(/_/g, " ").toUpperCase()}
                            </h3>
                            <p className="text-gray-400 text-sm">Step {idx + 1}</p>
                          </div>
                        </div>

                        {/* Input/Output Grid */}
                        <div className="grid md:grid-cols-2 gap-4">
                          {/* Input */}
                          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                            <p className="text-gray-400 text-sm font-bold mb-2">INPUT:</p>
                            <pre className="text-purple-300 text-sm overflow-auto font-mono whitespace-pre-wrap">
                              {JSON.stringify(tool.input, null, 2)}
                            </pre>

                          </div>

                          {/* Result */}
                          <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-700/50">
                            <p className="text-gray-400 text-sm font-bold mb-2">OUTPUT:</p>
                            {parsedResult.success ? (
                              <div className="text-green-300">
                                {typeof parsedResult.result === "object" ? (
                                  <div className="space-y-2">
                                    {Object.entries(
                                      parsedResult.result as Record<string, unknown>
                                    ).map(([key, value]) => (
                                      <div key={key} className="flex justify-between text-sm">
                                        <span className="text-gray-400">{key}:</span>
                                        <span className="font-semibold text-green-300">
                                          {String(value)}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                ) : (
                                  <p className="font-semibold text-green-300 text-sm">
                                    {String(parsedResult.result)}
                                  </p>
                                )}
                              </div>
                            ) : (
                              <p className="text-red-300 text-sm">
                                {parsedResult.error || "Unknown error"}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Claude Response Section */}
            <div>
              <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                <span className="text-3xl">💬</span> Open AI's Response
              </h2>
              <div className="bg-gradient-to-br from-purple-600/20 via-pink-600/10 to-purple-600/20 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-8 shadow-lg shadow-purple-500/10">
                <pre className="text-white text-lg font-mono whitespace-pre-wrap break-words">
                  {result.response}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!result && !error && !loading && (
          <div className="text-center py-20 relative z-10">
            <div className="text-7xl mb-6 animate-bounce">💭</div>
            <p className="text-gray-300 text-xl font-light">
              Start by asking Open AI a question above
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
