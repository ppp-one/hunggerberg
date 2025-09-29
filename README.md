# Hunggerberg 🍲

A web application that displays daily menus and food options for restaurants and cafeterias at ETH Zurich's Hönggerberg campus.

## Features

- **Today's Menu**: View current day's meals from multiple campus restaurants
- **Tomorrow's Menu**: Preview next day's food options  
- **Restaurant Coverage**: Displays menus from 6 campus dining facilities:
  - Food Market
  - Mendokoro
  - FUSION meal
  - FUSION coffee  
  - Alumni quattro Lounge
  - Rice Up!
- **Allergen Detection**: Automatically highlights common allergens in menu descriptions with color-coded indicators
- **Allergen Statistics**: Shows allergen prevalence counters for each restaurant

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, and JavaScript
- **Styling**: Custom CSS with ETH corporate design elements
- **Data Source**: ETH Zurich's Cookpit API (`idapps.ethz.ch/cookpit-pub-services`)
- **Analytics**: GoatCounter for usage tracking

## Key Files

- `index.html` - Main page showing today's menus
- `tomorrow/index.html` - Tomorrow's menu page  
- `allergens.js` - Allergen detection and highlighting system
- `index.css` - Styling and responsive design
- `index.js` - Core application logic and API integration

## How It Works

The app fetches real-time menu data from ETH's official catering API and dynamically generates restaurant sections with menu items, prices, and allergen information. The allergen detection system scans menu descriptions and highlights potential allergens with visual indicators and statistical summaries.

## Local Development

Simply open `index.html` in a web browser - no build process required. The app runs entirely client-side.

---

*"For when you're at Hönggerberg"* 😮🍲