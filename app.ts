import WeatherDashboard from './weather-dashboard';

class WeatherApp {
  private dashboard: WeatherDashboard;
  private apiKey: string = process.env.REACT_APP_WEATHER_API_KEY || '';
  private defaultCities: string[] = [
    'London',
    'New York',
    'Tokyo',
    'Sydney',
    'Paris',
  ];

  constructor() {
    if (!this.apiKey) {
      console.warn('Weather API key not configured');
    }
    this.dashboard = new WeatherDashboard(this.apiKey);
    this.initializeEventListeners();
    this.loadDefaultWeather();
  }

  private initializeEventListeners(): void {
    const searchBtn = document.getElementById('searchBtn');
    const cityInput = document.getElementById('cityInput') as HTMLInputElement;

    searchBtn?.addEventListener('click', () => this.handleSearch());
    cityInput?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.handleSearch();
    });
  }

  private async handleSearch(): Promise<void> {
    const cityInput = document.getElementById('cityInput') as HTMLInputElement;
    const city = cityInput?.value.trim();

    if (!city) {
      this.showError('Please enter a city name');
      return;
    }

    this.clearError();
    await this.loadWeather(city);
    cityInput.value = '';
  }

  private async loadWeather(city: string): Promise<void> {
    try {
      const currentWeather = await this.dashboard.getCurrentWeather(city);
      const forecast = await this.dashboard.getForecast(city);

      this.displayCurrentWeather(currentWeather);
      this.displayForecast(forecast);
    } catch (error) {
      this.showError(`Unable to fetch weather data. Please try again.`);
      console.error(error);
    }
  }

  private async loadDefaultWeather(): Promise<void> {
    try {
      const weatherData = await this.dashboard.getMultipleCities(
        this.defaultCities
      );
      this.displayMultipleCities(weatherData);

      // Load first city as default
      if (weatherData.length > 0) {
        await this.loadWeather(this.defaultCities[0]);
      }
    } catch (error) {
      console.error('Failed to load default weather:', error);
    }
  }

  private displayCurrentWeather(weather: any): void {
    const currentWeatherDiv = document.getElementById('currentWeather');
    if (!currentWeatherDiv) return;

    const iconUrl = this.dashboard.getWeatherIconUrl(weather.icon);

    currentWeatherDiv.innerHTML = `
      <div class="weather-header">
        <div class="weather-title">
          <h2>${weather.city}</h2>
          <p>${weather.description}</p>
        </div>
        <img src="${iconUrl}" alt="${weather.description}" class="weather-icon" />
      </div>

      <div class="weather-main">
        <div class="weather-item">
          <label>Temperature</label>
          <div class="value">${this.dashboard.formatTemperature(weather.temperature)}</div>
        </div>
        <div class="weather-item">
          <label>Feels Like</label>
          <div class="value">${this.dashboard.formatTemperature(weather.feelsLike)}</div>
        </div>
        <div class="weather-item">
          <label>Humidity</label>
          <div class="value">${weather.humidity}%</div>
        </div>
        <div class="weather-item">
          <label>Wind Speed</label>
          <div class="value">${weather.windSpeed} m/s</div>
        </div>
      </div>

      <div class="weather-details">
        <div class="detail-item">
          <label>🌅 Sunrise</label>
          <span class="value">${this.dashboard.formatTime(weather.sunrise)}</span>
        </div>
        <div class="detail-item">
          <label>🌇 Sunset</label>
          <span class="value">${this.dashboard.formatTime(weather.sunset)}</span>
        </div>
      </div>
    `;
  }

  private displayForecast(forecast: any[]): void {
    const forecastDiv = document.getElementById('forecastContainer');
    if (!forecastDiv) return;

    forecastDiv.innerHTML = forecast
      .map((day) => {
        const iconUrl = this.dashboard.getWeatherIconUrl(day.icon);
        return `
          <div class="forecast-card">
            <div class="date">${day.date}</div>
            <img src="${iconUrl}" alt="${day.description}" class="icon" />
            <div class="temp">${this.dashboard.formatTemperature(day.temperature)}</div>
            <div class="description">${day.description}</div>
          </div>
        `;
      })
      .join('');
  }

  private displayMultipleCities(weatherData: any[]): void {
    const citiesGrid = document.getElementById('citiesGrid');
    if (!citiesGrid) return;

    citiesGrid.innerHTML = weatherData
      .map((weather) => {
        const iconUrl = this.dashboard.getWeatherIconUrl(weather.icon);
        return `
          <div class="city-card">
            <div class="city-name">${weather.city}</div>
            <img src="${iconUrl}" alt="${weather.description}" class="icon" />
            <div class="temperature">${this.dashboard.formatTemperature(weather.temperature)}</div>
            <div class="description">${weather.description}</div>
            <div class="humidity">💧 Humidity: ${weather.humidity}%</div>
          </div>
        `;
      })
      .join('');
  }

  private showError(message: string): void {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = 'block';
    }
  }

  private clearError(): void {
    const errorDiv = document.getElementById('errorMessage');
    if (errorDiv) {
      errorDiv.textContent = '';
      errorDiv.style.display = 'none';
    }
  }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new WeatherApp();
});