
"use strict";

import {
    fetchDestinations,
    displayDestinations,
    findDestination
} from "./destinations.mjs";

import { initializeFlightSearch } from "./flights.mjs";
import { getWeather } from "./weather.mjs";

import { getCountryInfo } from "./country.mjs";

import { getExchangeRate } from "./currency.mjs";

import {
    saveTrip,
    displaySavedTrips,
    loadSavedTrips
} from "./trips.mjs";

import { createElement } from "./utils.mjs";

// DOM elements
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

// Application data
let currentDestination = null;
let destinations = [];

// Search form
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const destinationName = destinationInput.value.trim();

    const departure = departureInput.value;
    const returnDate = returnInput.value;

    const destination = findDestination(
        destinations,
        destinationName
    );

    if (!destination) {
        message.textContent =
            "Please select a destination from our available destinations.";

        return;
    }

    if (!departure || !returnDate) {
        message.textContent =
            "Please select your departure and return dates.";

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
        getWeather(destination.name, weatherDiv),
        getCountryInfo(destination.countryCode, countryDiv),
        getExchangeRate(
            destination.currency,
            currencyDiv,
            amountInput
        )
    ]);

    message.textContent =
        `Information loaded for ${destination.name}.`;
});

// Save trip button
saveBtn.addEventListener("click", () => {
    const destination = destinationInput.value.trim();

    const departure = departureInput.value;
    const returnDate = returnInput.value;

    if (!findDestination(destinations, destination)) {
        message.textContent =
            "Please select a valid destination.";

        return;
    }

    if (!departure || !returnDate) {
        message.textContent =
            "Please enter your travel dates.";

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

    const saved = saveTrip(
        destination,
        departure,
        returnDate
    );

    if (!saved) {
        message.textContent = "This trip is already saved.";
        return;
    }

    displaySavedTrips(savedTripsDiv);

    message.textContent = "Trip saved successfully!";
});

// Currency converter button
convertBtn.addEventListener("click", () => {
    if (!currentDestination) {
        currencyDiv.replaceChildren(
            createElement(
                "p",
                "Please search for a destination first."
            )
        );

        return;
    }

    getExchangeRate(
        currentDestination.currency,
        currencyDiv,
        amountInput
    );
});

// Update footer year
document.getElementById("current-year").textContent =
    new Date().getFullYear();

// Initialize application
async function init() {
    destinations = await fetchDestinations();

    displayDestinations(
        destinations,
        destinationGrid,
        destinationInput,
        searchForm
    );

    loadSavedTrips(
        destinationInput,
        departureInput,
        returnInput,
        savedTripsDiv
    );
}

init();
initializeFlightSearch();