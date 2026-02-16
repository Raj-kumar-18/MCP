import { NextRequest, NextResponse } from "next/server";

// Weather data by location
const weatherByLocation: Record<
  string,
  { temp: number; condition: string; humidity: number; windSpeed: number }
> = {
  "new york": { temp: 8, condition: "Cloudy", humidity: 65, windSpeed: 15 },
  london: { temp: 6, condition: "Rainy", humidity: 75, windSpeed: 20 },
  tokyo: { temp: 12, condition: "Sunny", humidity: 55, windSpeed: 10 },
  dubai: { temp: 32, condition: "Sunny", humidity: 35, windSpeed: 8 },
  sydney: { temp: 25, condition: "Sunny", humidity: 60, windSpeed: 12 },
  paris: { temp: 9, condition: "Cloudy", humidity: 70, windSpeed: 18 },
  moscow: { temp: -2, condition: "Snowy", humidity: 80, windSpeed: 22 },
  singapore: { temp: 28, condition: "Rainy", humidity: 80, windSpeed: 10 },
  toronto: { temp: 5, condition: "Cloudy", humidity: 68, windSpeed: 16 },
  bangalore: { temp: 26, condition: "Sunny", humidity: 60, windSpeed: 12 },
};

export async function POST(request: NextRequest) {
  try {
    const { tool, arguments: args } = await request.json();

    switch (tool) {
      case "add_numbers": {
        if (typeof args.a !== "number" || typeof args.b !== "number") {
          return NextResponse.json(
            { error: "Both a and b must be numbers" },
            { status: 400 }
          );
        }
        const result = args.a + args.b;
        return NextResponse.json({
          success: true,
          result: `${args.a} + ${args.b} = ${result}`,
          value: result,
        });
      }

      case "get_weather": {
        if (typeof args.location !== "string") {
          return NextResponse.json(
            { error: "Location must be a string" },
            { status: 400 }
          );
        }

        const locationKey = args.location.toLowerCase();
        const weatherData = weatherByLocation[locationKey];

        const mockWeather = weatherData
          ? {
              location: args.location,
              temperature:
                weatherData.temp + Math.floor(Math.random() * 5) - 2,
              condition: weatherData.condition,
              humidity:
                weatherData.humidity + Math.floor(Math.random() * 10) - 5,
              windSpeed:
                weatherData.windSpeed + Math.floor(Math.random() * 6) - 3,
            }
          : {
              location: args.location,
              temperature: Math.floor(Math.random() * 30) + 5,
              condition: ["Sunny", "Cloudy", "Rainy", "Snowy"][
                Math.floor(Math.random() * 4)
              ],
              humidity: Math.floor(Math.random() * 100),
              windSpeed: Math.floor(Math.random() * 25),
            };

        return NextResponse.json({
          success: true,
          result: mockWeather,
        });
      }

      case "echo": {
        if (typeof args.message !== "string") {
          return NextResponse.json(
            { error: "Message must be a string" },
            { status: 400 }
          );
        }
        return NextResponse.json({
          success: true,
          result: `Echo: ${args.message}`,
        });
      }

      default:
        return NextResponse.json(
          { error: `Unknown tool: ${tool}` },
          { status: 400 }
        );
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
