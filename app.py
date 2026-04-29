from flask import Flask, render_template, jsonify, request
import requests
import os

app = Flask(__name__)

API_KEY = os.getenv('WEATHER_API_KEY', 'fa60909d86c8a58739b930cce98379e2')

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/weather')
def get_weather():
    city = request.args.get('city')
    if not city:
        return jsonify({'error': 'City parameter required'}), 400
    
    url = f'https://api.openweathermap.org/data/2.5/weather?q={city}&appid={API_KEY}&units=metric'
    response = requests.get(url)
    data = response.json()
    
    if response.status_code != 200:
        return jsonify({'error': data.get('message', 'Unknown error')}), 400
    
    return jsonify(data)

@app.route('/forecast')
def get_forecast():
    city = request.args.get('city')
    if not city:
        return jsonify({'error': 'City parameter required'}), 400
    
    url = f'https://api.openweathermap.org/data/2.5/forecast?q={city}&appid={API_KEY}&units=metric'
    response = requests.get(url)
    data = response.json()
    
    if response.status_code != 200:
        return jsonify({'error': data.get('message', 'Unknown error')}), 400
    
    return jsonify(data)

@app.route('/geo')
def get_geo_weather():
    lat = request.args.get('lat')
    lon = request.args.get('lon')
    if not lat or not lon:
        return jsonify({'error': 'lat and lon parameters required'}), 400
    
    url = f'https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={API_KEY}&units=metric'
    response = requests.get(url)
    data = response.json()
    
    if response.status_code != 200:
        return jsonify({'error': data.get('message', 'Unknown error')}), 400
    
    return jsonify(data)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
