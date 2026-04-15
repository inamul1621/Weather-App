import { getCurrentLocation } from './geo.js';
import { createCharts, updateCharts } from './chart.js';

const API_BASE = '/';

let searchHistory = JSON.parse(localStorage.getItem('weatherHistory')) || [];
let currentUnit = 'metric';
let isDarkMode = false;

// DOM Elements
const citySearch = document.getElementById('citySearch');
const searchBtn = document.getElementById('searchBtn');
const geoBtn = document.getElementById('geoBtn');
const toggleMode = document.getElementById('toggleMode');
const weatherMain = document.getElementById('weatherMain');
const loading = document.getElementById('loading');
const errorDiv = document.getElementById('error');
const currentTemp = document.getElementById('currentTemp');
const tempUnit = document.getElementById('tempUnit');
const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const weatherIcon = document.getElementById('weatherIcon');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const forecastCards = document.getElementById('forecastCards');
const historyList = document.getElementById('historyList');

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Show loading
function showLoading() {
    loading.classList.remove('hidden');
    weatherMain.classList.add('hidden');
    errorDiv.classList.add('hidden');
}

// Show error
function showError(message) {
    errorDiv.textContent = message;
    errorDiv.classList.remove('hidden');
    loading.classList.add('hidden');
    weatherMain.classList.add('hidden');
}

// Hide loading and show main
function showMain() {
    loading.classList.add('hidden');
    weatherMain.classList.remove('hidden');
}

// Fetch weather data
async function fetchWeather(city) {
    try {
        showLoading();

        // Fetch current weather
        const weatherRes = await fetch(`${API_BASE}weather?city=${encodeURIComponent(city)}`);
        const weatherData = await weatherRes.json();

        if (weatherRes.status !== 200) {
            throw new Error(weatherData.error || 'Weather data unavailable');
        }

        // Fetch forecast
        const forecastRes = await fetch(`${API_BASE}forecast?city=${encodeURIComponent(city)}`);
        const forecastData = await forecastRes.json();

        if (forecastRes.status !== 200) {
            throw new Error(forecastData.error || 'Forecast unavailable');
        }

        updateUI(weatherData, forecastData);
        updateHistory(city);
        updateBackground(weatherData.weather[0].main);
        
    } catch (error) {
        showError(error.message);
    }
}

// Update UI
function updateUI(weatherData, forecastData) {
    showMain();
    
    // Current weather
    cityName.textContent = weatherData.name;
    country.textContent = weatherData.sys.country;
    currentTemp.textContent = Math.round(weatherData.main.temp);
    tempUnit.textContent = '°C';
    weatherIcon.src = `https://openweathermap.org/img/wn/${weatherData.weather[0].icon}@4x.png`;
    weatherIcon.alt = weatherData.weather[0].description;
    feelsLike.textContent = Math.round(weatherData.main.feels_like);
    humidity.textContent = weatherData.main.humidity;
    windSpeed.textContent = weatherData.wind.speed;

    // Update charts
    updateCharts(forecastData);

    // Update forecast cards
    updateForecastCards(forecastData);
}

// Update forecast cards (daily)
function updateForecastCards(forecastData) {
    const dailyData = {};
    
    forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString().split(' ')[0]; // Mon, Tue, etc.
        if (!dailyData[date]) {
            dailyData[date] = { temps: [], icons: [] };
        }
        dailyData[date].temps.push(item.main.temp);
        dailyData[date].icons.push(item.weather[0].icon);
    });

    const cardsHtml = Object.entries(dailyData).slice(0, 5).map(([date, data]) => {
        const avgTemp = Math.round(data.temps.reduce((a, b) => a + b) / data.temps.length);
        const icon = data.icons[0];
        
        return `
            <div class="forecast-card">
                <h4>${date}</h4>
                <img src="https://openweathermap.org/img/wn/${icon}@2x.png" alt="Weather">
                <p>${avgTemp}°C</p>
            </div>
        `;
    }).join('');

    forecastCards.innerHTML = cardsHtml;
}

// Update history
function updateHistory(city) {
    if (!searchHistory.includes(city)) {
        searchHistory.unshift(city);
        searchHistory = searchHistory.slice(0, 5);
        localStorage.setItem('weatherHistory', JSON.stringify(searchHistory));
        renderHistory();
    }
}

// Render history
function renderHistory() {
    const html = searchHistory.map(city => 
        `<li onclick="searchCity('${city}')">${city}</li>`
    ).join('');
    historyList.innerHTML = html;
}

// Search city
window.searchCity = function(city) {
    citySearch.value = city;
    fetchWeather(city);
};

// Update background
function updateBackground(condition) {
    document.body.className = '';
    if (condition === 'Clear') {
        document.body.classList.add('sunny');
    } else if (condition === 'Rain' || condition === 'Drizzle') {
        document.body.classList.add('rainy');
    } else if (condition === 'Clouds') {
        document.body.classList.add('cloudy');
    }
}

// Event listeners
searchBtn.addEventListener('click', () => {
    const city = citySearch.value.trim();
    if (city) {
        fetchWeather(city);
    }
});

geoBtn.addEventListener('click', async () => {
    try {
        const location = await getCurrentLocation();
        const weatherRes = await fetch(`${API_BASE}geo?lat=${location.lat}&lon=${location.lon}`);
        const weatherData = await weatherRes.json();
        
        if (weatherRes.status === 200) {
            cityName.textContent = weatherData.name;
            country.textContent = weatherData.sys.country;
            // Update full UI
            fetchWeather(weatherData.name);
        } else {
            showError('Unable to fetch geolocation weather');
        }
    } catch (error) {
        showError(error.message);
    }
});

toggleMode.addEventListener('click', () => {
    isDarkMode = !isDarkMode;
    document.body.classList.toggle('dark-mode');
    toggleMode.textContent = isDarkMode ? '☀️' : '🌙';
});

// Debounced search on Enter
citySearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = citySearch.value.trim();
        if (city) fetchWeather(city);
    }
});

// Init
document.addEventListener('DOMContentLoaded', () => {
    createCharts();
    renderHistory();
    
    // Load last searched city if available
    if (searchHistory.length > 0) {
        fetchWeather(searchHistory[0]);
    }
});
