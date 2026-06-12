import axios from 'axios';

interface WeatherData {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  sunrise: number;
  sunset: number;
}

interface ForecastData extends WeatherData {
  date: string;
}

class WeatherDashboard {
  private apiKey: string;
  private baseUrl: string = 'https://api.openweathermap.org/data/2.5';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Fetch current weather for a specific city
   */
  async getCurrentWeather(city: string): Promise<WeatherData> {
    try {
      const response = await axios.get(`${this.baseUrl}/weather`, {
        params: {
          q: city,
          appid: this.apiKey,
          units: 'metric',
        },
      });

      const data = response.data;
      return {
        city: data.name,
        temperature: data.main.temp,
        feelsLike: data.main.feels_like,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        sunrise: data.sys.sunrise,
        sunset: data.sys.sunset,
      };
    } catch (error) {
      throw new Error(`Failed to fetch weather for ${city}: ${error}`);
    }
  }

  /**
   * Fetch 5-day forecast for a specific city
   */
  async getForecast(city: string): Promise<ForecastData[]> {
    try {
      // First, get coordinates from city name
      const geoResponse = await axios.get(
        `${this.baseUrl}/../geo/1.0/direct`,
        {
          params: {
            q: city,
            appid: this.apiKey,
          },
        }
      );

      if (!geoResponse.data.length) {
        throw new Error(`City not found: ${city}`);
      }

      const { lat, lon } = geoResponse.data[0];

      // Fetch forecast using coordinates
      const forecastResponse = await axios.get(
        `${this.baseUrl}/forecast`,
        {
          params: {
            lat,
            lon,
            appid: this.apiKey,
            units: 'metric',
          },
        }
      );

      return forecastResponse.data.list
        .filter((_: any, index: number) => index % 8 === 0) // Get one forecast per day
        .map((item: any) => ({
          city: forecastResponse.data.city.name,
          date: new Date(item.dt * 1000).toLocaleDateString(),
          temperature: item.main.temp,
          feelsLike: item.main.feels_like,
          humidity: item.main.humidity,
          windSpeed: item.wind.speed,
          description: item.weather[0].description,
          icon: item.weather[0].icon,
          sunrise: forecastResponse.data.city.sunrise,
          sunset: forecastResponse.data.city.sunset,
        }));
    } catch (error) {
      throw new Error(`Failed to fetch forecast for ${city}: ${error}`);
    }
  }

  /**
   * Get weather for multiple cities
   */
  async getMultipleCities(cities: string[]): Promise<WeatherData[]> {
    try {
      const weatherPromises = cities.map((city) =>
        this.getCurrentWeather(city)
      );
      return await Promise.all(weatherPromises);
    } catch (error) {
      throw new Error(`Failed to fetch weather for multiple cities: ${error}`);
    }
  }

  /**
   * Format temperature based on preference
   */
  formatTemperature(temp: number, unit: 'C' | 'F' = 'C'): string {
    if (unit === 'F') {
      const fahrenheit = (temp * 9) / 5 + 32;
      return `${fahrenheit.toFixed(1)}°F`;
    }
    return `${temp.toFixed(1)}°C`;
  }

  /**
   * Get weather icon URL
   */
  getWeatherIconUrl(icon: string): string {
    return `https://openweathermap.org/img/wn/${icon}@4x.png`;
  }

  /**
   * Format time from Unix timestamp
   */
  formatTime(timestamp: number): string {
    return new Date(timestamp * 1000).toLocaleTimeString();
  }
}

export default WeatherDashboard;