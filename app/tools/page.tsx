"use client";

import { useState } from "react";

interface ToolResult {
  tool: string;
  input: any;
  output: any;
  error?: string;
}

export default function ToolsPage() {
  const [results, setResults] = useState<ToolResult[]>([]);
  const [loading, setLoading] = useState(false);

  const callTool = async (
    toolName: string,
    toolArgs: Record<string, any>
  ) => {
    setLoading(true);
    try {
      const response = await fetch("/api/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tool: toolName,
          arguments: toolArgs,
        }),
      });

      const data = await response.json();

      setResults((prev) => [
        {
          tool: toolName,
          input: toolArgs,
          output: data.result || data.error,
          error: data.error,
        },
        ...prev,
      ]);
    } catch (error) {
      setResults((prev) => [
        {
          tool: toolName,
          input: toolArgs,
          output: null,
          error: error instanceof Error ? error.message : "Unknown error",
        },
        ...prev,
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8" style={{ background: "linear-gradient(to bottom right, #0f172a, #1e293b, #0f172a)" }} suppressHydrationWarning>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-3" style={{ color: "#ffffff" }}>
            🔧 MCP Tools Dashboard
          </h1>
          <p className="text-slate-400 text-lg" style={{ color: "#cbd5e1" }}>
            Interact with your Model Context Protocol tools
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Tools Section */}
          <div className="space-y-6">
            {/* Tool 1: Add Numbers */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-blue-500 transition-colors" style={{ background: "#1e293b", borderColor: "#334155" }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="text-2xl">🧮</div>
                <h2 className="text-xl font-bold text-white" style={{ color: "#ffffff" }}>Add Numbers</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4" style={{ color: "#cbd5e1" }}>
                Add two numbers together
              </p>
              <div className="space-y-3">
                <AddNumbersForm
                  onSubmit={(a, b) => callTool("add_numbers", { a, b })}
                  disabled={loading}
                />
              </div>
            </div>

            {/* Tool 2: Get Weather */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-blue-500 transition-colors" style={{ background: "#1e293b", borderColor: "#334155" }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="text-2xl">🌤️</div>
                <h2 className="text-xl font-bold text-white" style={{ color: "#ffffff" }}>Get Weather</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4" style={{ color: "#cbd5e1" }}>
                Get weather for a location (10+ cities supported)
              </p>
              <div className="space-y-3">
                <WeatherForm
                  onSubmit={(location) =>
                    callTool("get_weather", { location })
                  }
                  disabled={loading}
                />
              </div>
            </div>

            {/* Tool 3: Echo */}
            <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 hover:border-blue-500 transition-colors">
              <div className="flex items-center gap-3 mb-4">
                <div className="text-2xl">🔊</div>
                <h2 className="text-xl font-bold text-white">Echo</h2>
              </div>
              <p className="text-slate-400 text-sm mb-4">
                Echo back a message
              </p>
              <div className="space-y-3">
                <EchoForm
                  onSubmit={(message) => callTool("echo", { message })}
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div className="bg-slate-800 rounded-lg p-6 border border-slate-700 h-fit">
            <h2 className="text-xl font-bold text-white mb-4">Results</h2>
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {results.length === 0 ? (
                <p className="text-slate-400 text-center py-8">
                  No results yet. Try calling a tool!
                </p>
              ) : (
                results.map((result, idx) => (
                  <div key={idx}>
                    {/* Add Numbers Result */}
                    {result.tool === "add_numbers" && (
                      <div className="bg-gradient-to-br from-blue-900 to-blue-800 rounded-lg p-4 border border-blue-600">
                        <div className="text-sm text-blue-300 mb-2">
                          Addition Result
                        </div>
                        <div className="text-2xl font-bold text-white mb-2">
                          {result.input.a} + {result.input.b} ={" "}
                          <span className="text-blue-300">{result.output.split(" = ")[1]}</span>
                        </div>
                        {!result.error && (
                          <div className="text-xs text-blue-200">
                            ✓ Calculation successful
                          </div>
                        )}
                      </div>
                    )}

                    {/* Weather Result */}
                    {result.tool === "get_weather" && (
                      <div className="bg-gradient-to-br from-cyan-900 to-teal-900 rounded-lg p-4 border border-cyan-600">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <div className="text-sm text-cyan-300 mb-1">
                              Weather for
                            </div>
                            <div className="text-2xl font-bold text-white">
                              {result.output.location}
                            </div>
                          </div>
                          <div className="text-4xl">
                            {result.output.condition === "Sunny"
                              ? "☀️"
                              : result.output.condition === "Cloudy"
                              ? "☁️"
                              : result.output.condition === "Rainy"
                              ? "🌧️"
                              : result.output.condition === "Snowy"
                              ? "❄️"
                              : "🌤️"}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-slate-700 bg-opacity-40 rounded p-3">
                            <div className="text-xs text-cyan-200">Temperature</div>
                            <div className="text-lg font-bold text-white">
                              {result.output.temperature}°C
                            </div>
                          </div>
                          <div className="bg-slate-700 bg-opacity-40 rounded p-3">
                            <div className="text-xs text-cyan-200">Condition</div>
                            <div className="text-lg font-bold text-white">
                              {result.output.condition}
                            </div>
                          </div>
                          <div className="bg-slate-700 bg-opacity-40 rounded p-3">
                            <div className="text-xs text-cyan-200">Humidity</div>
                            <div className="text-lg font-bold text-white">
                              {result.output.humidity}%
                            </div>
                          </div>
                          <div className="bg-slate-700 bg-opacity-40 rounded p-3">
                            <div className="text-xs text-cyan-200">Wind Speed</div>
                            <div className="text-lg font-bold text-white">
                              {result.output.windSpeed} km/h
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Echo Result */}
                    {result.tool === "echo" && (
                      <div className="bg-gradient-to-br from-purple-900 to-pink-900 rounded-lg p-4 border border-purple-600">
                        <div className="text-sm text-purple-300 mb-2">
                          Echo Message
                        </div>
                        <div className="bg-slate-900 rounded p-3 border border-purple-500">
                          <div className="text-white text-center text-lg font-semibold">
                            "{result.output.replace("Echo: ", "")}"
                          </div>
                        </div>
                        <div className="text-xs text-purple-200 mt-2">
                          ✓ Message echoed successfully
                        </div>
                      </div>
                    )}

                    {/* Error State */}
                    {result.error && (
                      <div className="bg-red-900 rounded-lg p-4 border border-red-600">
                        <div className="text-sm text-red-300 mb-2">Error</div>
                        <div className="text-white">{result.error}</div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Sample Cities */}
        <div className="mt-8 bg-slate-800 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-bold text-white mb-3">
            📍 Available Cities for Weather
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
            {[
              "London",
              "Dubai",
              "Tokyo",
              "Sydney",
              "Paris",
              "Moscow",
              "Singapore",
              "Toronto",
              "Bangalore",
              "New York",
            ].map((city) => (
              <button
                key={city}
                onClick={() => callTool("get_weather", { location: city })}
                disabled={loading}
                className="bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-slate-200 px-3 py-2 rounded text-sm transition-colors"
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Form Components
function AddNumbersForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (a: number, b: number) => void;
  disabled: boolean;
}) {
  const [a, setA] = useState(10);
  const [b, setB] = useState(5);

  return (
    <>
      <div className="flex gap-2">
        <input
          type="number"
          value={a}
          onChange={(e) => setA(Number(e.target.value))}
          disabled={disabled}
          className="flex-1 bg-slate-700 text-white rounded px-3 py-2 disabled:opacity-50"
          placeholder="First number"
        />
        <input
          type="number"
          value={b}
          onChange={(e) => setB(Number(e.target.value))}
          disabled={disabled}
          className="flex-1 bg-slate-700 text-white rounded px-3 py-2 disabled:opacity-50"
          placeholder="Second number"
        />
      </div>
      <button
        onClick={() => onSubmit(a, b)}
        disabled={disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 rounded transition-colors"
      >
        {disabled ? "Loading..." : "Calculate"}
      </button>
    </>
  );
}

function WeatherForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (location: string) => void;
  disabled: boolean;
}) {
  const [location, setLocation] = useState("London");

  return (
    <>
      <input
        type="text"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        disabled={disabled}
        className="w-full bg-slate-700 text-white rounded px-3 py-2 disabled:opacity-50"
        placeholder="Enter city name"
      />
      <button
        onClick={() => onSubmit(location)}
        disabled={disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 rounded transition-colors"
      >
        {disabled ? "Loading..." : "Get Weather"}
      </button>
    </>
  );
}

function EchoForm({
  onSubmit,
  disabled,
}: {
  onSubmit: (message: string) => void;
  disabled: boolean;
}) {
  const [message, setMessage] = useState("Hello MCP!");

  return (
    <>
      <input
        type="text"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        disabled={disabled}
        className="w-full bg-slate-700 text-white rounded px-3 py-2 disabled:opacity-50"
        placeholder="Enter message"
      />
      <button
        onClick={() => onSubmit(message)}
        disabled={disabled}
        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-2 rounded transition-colors"
      >
        {disabled ? "Loading..." : "Echo"}
      </button>
    </>
  );
}
