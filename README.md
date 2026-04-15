# Weather Dashboard

A full-stack advanced weather dashboard built with Flask backend and vanilla JavaScript frontend.

## Features
- ✅ Current weather with geolocation
- ✅ 5-day forecast
- ✅ Interactive charts (Temperature & Humidity)
- ✅ Search history (LocalStorage)
- ✅ Dynamic backgrounds
- ✅ Glassmorphism UI
- ✅ Fully responsive
- ✅ Dark/Light mode
- ✅ Error handling

## Tech Stack
- **Backend**: Flask (Python)
- **Frontend**: HTML, CSS, Vanilla JS, Chart.js
- **API**: OpenWeatherMap

## Setup

1. **Get OpenWeatherMap API Key**
   - Sign up at [OpenWeatherMap](https://openweathermap.org/api)
   - Copy your API key

2. **Install Dependencies**
   ```bash
   pip install flask requests
   ```

3. **Set API Key**
   ```bash
   set WEATHER_API_KEY=your_api_key_here
   ```
   Or edit `app.py` directly.

4. **Run the app**
   ```bash
   python app.py
   ```

5. **Open in browser**
   ```
   http://localhost:5000
   ```

## Project Structure
```
├── app.py              # Flask backend
├── templates/
│   └── index.html      # Main page
├── static/
│   ├── css/style.css   # Styles
│   └── js/
│       ├── main.js     # Main logic
│       ├── chart.js    # Chart.js integration
│       └── geo.js      # Geolocation
└── README.md
```

## API Endpoints
- `GET /weather?city=London` - Current weather
- `GET /forecast?city=London` - 5-day forecast
- `GET /geo?lat=51.5&lon=-0.1` - Geolocation weather

## Screenshots
*(Add your screenshots here)*

## Production Deployment
- Deploy Flask to Render/Heroku
- CDN for static files
- Rate limiting for API calls
