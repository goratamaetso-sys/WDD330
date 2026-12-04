"use strict";

const WEATHER_API_KEY = "390c8997f982d4aa4e2b733c4ac2024a";

const WEATHER_API_URL =
    "https://api.openweathermap.org/data/2.5/weather";

const COUNTRIES_API_URL =
    "https://restcountries.com/v3.1";
const COUNTRIES_API_KEY = "rc_live_5d18f0f58a1d4326aec3ad76109dc217"

const CURRENCY_API_URL =
    "https://api.frankfurter.dev/v2";


const searchForm = document.getElementById("search-form");

const destinationInput = document.getElementById("destination");
const departureInput = document.getElementById("departure");
const returnInput = document.getElementById("return");

const saveBtn = document.getElementById("saveTrip");
const convertBtn = document.getElementById("convertBtn");

const weatherDiv = document.getElementById("weather");
const countryDiv = document.getElementById("country-info");
const currencyDiv = document.getElementById("currency-result");

const destinationGrid = document.getElementById("destination-grid");
const savedTripsDiv = document.getElementById("saved-trips");
const message = document.getElementById("search-message");
const amountInput = document.getElementById("amount");

let currentDestination = null;
let destinations = [];

function createElement(tag, text, className = "") {

    const element = document.createElement(tag);

    element.textContent = text;

    if (className) {
        element.className = className;
    }

    return element;
}

fetch(
  'https://api.restcountries.com/ip/v1/135.23.185.84',
  { headers: { 'Authorization': 'Bearer rc_live_5d18f0f58a1d4326aec3ad76109dc217' } }
)
  .then(function (response) { return response.json(); })
  .then(function (data) { console.log(data); });

async function fetchDestinations() {
    try {

        const response = await fetch("./data/destinations.json");

        if (!response.ok) {
            throw new Error("Failed to fetch destinations.");
        }

        destinations = await response.json();
    } catch (error) {
        console.error("Error fetching destinations:", error);
    }
}

function displayDestinations(destinationList) {

    destinationGrid.replaceChildren();

    if (destinationList.length === 0) {
        destinationGrid.appendChild(
            createElement("p", "No destinations found.")
        );
        return;
    }

    destinationList.forEach((destination) => {

        const card = document.createElement("article");
        card.className = "destination-card";

        const image = document.createElement("img");

        image.src = destination.image;
        image.alt =
            `${destination.name}, ${destination.country}`;

        image.loading = "lazy";

        const content = document.createElement("div");
        content.className = "card-content";

        const heading = createElement(
            "h3",
            destination.name
        );

        const country = createElement(
            "p",
            destination.country,
            "country"
        );

        const description = createElement(
            "p",
            destination.description
        );

        const button = createElement(
            "button",
            "Explore Destination"
        );

        button.type = "button";

        button.addEventListener("click", () => {

            destinationInput.value = destination.name;

            document.getElementById("trip-search").scrollIntoView({
                behavior: "smooth"
            });

            destinationInput.focus();

            searchForm.requestSubmit();
        });

        content.append(
            heading,
            country,
            description,
            button
        );

        card.append(image, content);

        destinationGrid.appendChild(card);
    });
}



function findDestination(name) {

    return destinations.find((destination) =>
        destination.name.toLowerCase() === name.toLowerCase()
    );
}



async function getWeather(city) {

    weatherDiv.replaceChildren(
        createElement("p", "Loading weather...")
    );

    const url =
        `${WEATHER_API_URL}?q=${encodeURIComponent(city)}&appid=${WEATHER_API_KEY}&units=metric`;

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
            `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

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



async function getCountryInfo(countryCode) {

    countryDiv.replaceChildren(
        createElement("p", "Loading country information...")
    );

    const response = await fetch(
    `${COUNTRIES_API_URL}/alpha/${countryCode}`
    );

    const data = await response.json();

    const country = Array.isArray(data) ? data[0] : data;

    try {

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Country information unavailable.");
        }

        const data = await response.json();

        const currencyCodes = Object.keys(data.currencies || {});

        const currencyCode = currencyCodes[0] || "N/A";

        const currencyName =
            data.currencies?.[currencyCode]?.name || "Unknown";

        const card = document.createElement("article");
        card.className = "country-card";

        const flag = document.createElement("img");
        const country = data[0];

        flag.src = country.flags.png;
        heading.textContent = country.name.common;

        flag.alt = `Flag of ${data.name.common}`;

        const heading = createElement(
            "h3",
            data.name.common
        );

        const capital = createElement(
            "p",
            `Capital: ${data.capital?.join(", ") || "N/A"}`
        );

        const region = createElement(
            "p",
            `Region: ${data.region || "N/A"}`
        );

        const population = createElement(
            "p",
            `Population: ${Number(data.population).toLocaleString()}`
        );

        const currency = createElement(
            "p",
            `Currency: ${currencyName} (${currencyCode})`
        );

        card.append(
            flag,
            heading,
            capital,
            region,
            population,
            currency
        );

        countryDiv.replaceChildren(card);

    } catch (error) {

        countryDiv.replaceChildren(
            createElement("p", error.message, "error")
        );

        console.error("Country API error:", error);
    }
}


async function getExchangeRate(currencyCode) {

    currencyDiv.replaceChildren(
        createElement("p", "Loading exchange rate...")
    );

    try {

        // If the destination currency is ZAR,
        // no API request is needed.
        if (currencyCode === "ZAR") {

            displayCurrency(1, currencyCode);

            return;
        }

        const url =
         `https://api.frankfurter.app/latest?from=ZAR&to=${currencyCode}`;
        

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Exchange rate unavailable.");
        }

        const data = await response.json();

        if (!data.length) {
            throw new Error("No exchange rate was found.");
        }
       

        const rate = data.rates[currencyCode];
        

        displayCurrency(rate, currencyCode);

    } catch (error) {

        currencyDiv.replaceChildren(
            createElement("p", error.message, "error")
        );

        console.error("Currency API error:", error);
    }
}



function displayCurrency(rate, currencyCode) {

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount < 0) {

        currencyDiv.replaceChildren(
            createElement("p", "Enter a valid amount.")
        );

        return;
    }

    const convertedAmount = amount * rate;

    const card = document.createElement("div");
    card.className = "currency-result-card";

    const rateText = createElement(
        "p",
        `Exchange rate: 1 ZAR = ${rate.toFixed(4)} ${currencyCode}`
    );

    const resultText = createElement(
        "p",
        `${amount.toFixed(2)} ZAR = ${convertedAmount.toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })} ${currencyCode}`,
        "converted-amount"
    );

    card.append(rateText, resultText);

    currencyDiv.replaceChildren(card);
}



searchForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const destinationName = destinationInput.value.trim();

    const departure = departureInput.value;

    const returnDate = returnInput.value;

    const destination = findDestination(destinationName);

    if (!destination) {

        message.textContent =
            "Please select a destination from our available destinations.";

        return;
    }

    const departureDate = new Date(`${departure}T00:00:00`);

    const returnDateValue = new Date(`${returnDate}T00:00:00`);

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    if (departureDate < today) {

        message.textContent =
            "Departure date cannot be in the past.";

        return;
    }

    if (returnDateValue <= departureDate) {

        message.textContent =
            "Return date must be after departure date.";

        return;
    }

    currentDestination = destination;

    message.textContent =
        `Searching for ${destination.name}...`;

    await Promise.all([
        getWeather(destination.name),
        getCountryInfo(destination.countryCode),
        getExchangeRate(destination.currency)
    ]);

    message.textContent =
        `Information loaded for ${destination.name}.`;
});



convertBtn.addEventListener("click", () => {

    if (!currentDestination) {

        currencyDiv.replaceChildren(
            createElement("p", "Please search for a destination first.")
        );

        return;
    }

    getExchangeRate(currentDestination.currency);
});


function getSavedTrips() {

    try {

        return JSON.parse(
            localStorage.getItem("savedTrips")
        ) || [];

    } catch (error) {

        console.error("Unable to read saved trips:", error);

        return [];
    }
}

saveBtn.addEventListener("click", () => {

    const destination = destinationInput.value.trim();

    const departure = departureInput.value;

    const returnDate = returnInput.value;

    if (!findDestination(destination) || !departure || !returnDate) {

        message.textContent =
            "Please enter a valid destination and travel dates.";

        return;
    }

    const trip = {
        destination,
        departure,
        returnDate
    };

    const savedTrips = getSavedTrips();

    const duplicate = savedTrips.some((savedTrip) =>
        savedTrip.destination === trip.destination &&
        savedTrip.departure === trip.departure &&
        savedTrip.returnDate === trip.returnDate
    );

    if (duplicate) {

        message.textContent = "This trip is already saved.";

        return;
    }

    savedTrips.push(trip);

    localStorage.setItem(
        "savedTrips",
        JSON.stringify(savedTrips)
    );

    displaySavedTrips();

    message.textContent = "Trip saved successfully!";
});



function displaySavedTrips() {

    const savedTrips = getSavedTrips();

    savedTripsDiv.replaceChildren();

    if (savedTrips.length === 0) {

        savedTripsDiv.appendChild(
            createElement("p", "You have no saved trips yet.")
        );

        return;
    }

    savedTrips.forEach((trip, index) => {

        const card = document.createElement("article");
        card.className = "saved-trip-card";

        const heading = createElement(
            "h3",
            trip.destination
        );

        const departure = createElement(
            "p",
            `Departure: ${trip.departure}`
        );

        const returnDate = createElement(
            "p",
            `Return: ${trip.returnDate}`
        );

        const removeButton = createElement(
            "button",
            "Remove Trip"
        );

        removeButton.type = "button";

        removeButton.addEventListener("click", () => {

            const updatedTrips = getSavedTrips();

            updatedTrips.splice(index, 1);

            localStorage.setItem(
                "savedTrips",
                JSON.stringify(updatedTrips)
            );

            displaySavedTrips();
        });

        card.append(
            heading,
            departure,
            returnDate,
            removeButton
        );

        savedTripsDiv.appendChild(card);
    });
}


function loadSavedTrips() {

    const savedTrips = getSavedTrips();

    if (savedTrips.length > 0) {

        const latestTrip = savedTrips[savedTrips.length - 1];

        destinationInput.value = latestTrip.destination;

        departureInput.value = latestTrip.departure;

        returnInput.value = latestTrip.returnDate;
    }

    displaySavedTrips();
}



document.getElementById("current-year").textContent =
    new Date().getFullYear();



async function init() {
  await fetchDestinations();
  displayDestinations(destinations);
  loadSavedTrips();
}

init();   
//displayDestinations(destinations);

//loadSavedTrips();