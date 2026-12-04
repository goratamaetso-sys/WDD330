"use strict";

import { WEATHER_API_URL, WEATHER_API_KEY } from "./config.mjs";
import { createElement } from "./utils.mjs";

export async function getWeather(city, weatherDiv) {
    weatherDiv.replaceChildren(
        createElement("p", "Loading weather...")
    );

    const url =
        `${WEATHER_API_URL}?q=${encodeURIComponent(city)}` +
        `&appid=${WEATHER_API_KEY}&units=metric`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Weather information unavailable.");
        }

        const data = await response.json();

        const card = document.createElement("article");
        card.className = "weather-card";

        const heading = createElement(
            "h3",
            `${data.name}, ${data.sys.country}`
        );

        const icon = document.createElement("img");

        icon.src =
            `https://openweathermap.org/img/wn/` +
            `${data.weather[0].icon}@2x.png`;

        icon.alt = data.weather[0].description;

        const temperature = createElement(
            "p",
            `${data.main.temp.toFixed(1)} °C`,
            "temperature"
        );

        const description = createElement(
            "p",
            data.weather[0].description
        );

        const humidity = createElement(
            "p",
            `Humidity: ${data.main.humidity}%`
        );

        const wind = createElement(
            "p",
            `Wind speed: ${data.wind.speed} m/s`
        );

        card.append(
            heading,
            icon,
            temperature,
            description,
            humidity,
            wind
        );

        weatherDiv.replaceChildren(card);

    } catch (error) {
        weatherDiv.replaceChildren(
            createElement("p", error.message, "error")
        );

        console.error("Weather error:", error);
    }
}