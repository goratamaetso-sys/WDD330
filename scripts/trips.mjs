"use strict";

import { createElement } from "./utils.mjs";

export function getSavedTrips() {
    try {
        return JSON.parse(
            localStorage.getItem("savedTrips")
        ) || [];

    } catch (error) {
        console.error("Unable to read saved trips:", error);
        return [];
    }
}

export function saveTrip(destination, departure, returnDate) {
    const savedTrips = getSavedTrips();

    const duplicate = savedTrips.some((trip) =>
        trip.destination === destination &&
        trip.departure === departure &&
        trip.returnDate === returnDate
    );

    if (duplicate) {
        return false;
    }

    const trip = {
        destination,
        departure,
        returnDate
    };

    savedTrips.push(trip);

    localStorage.setItem(
        "savedTrips",
        JSON.stringify(savedTrips)
    );

    return true;
}

export function displaySavedTrips(savedTripsDiv) {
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

            displaySavedTrips(savedTripsDiv);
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

export function loadSavedTrips(
    destinationInput,
    departureInput,
    returnInput,
    savedTripsDiv
) {
    const savedTrips = getSavedTrips();

    if (savedTrips.length > 0) {
        const latestTrip = savedTrips[savedTrips.length - 1];

        destinationInput.value = latestTrip.destination;
        departureInput.value = latestTrip.departure;
        returnInput.value = latestTrip.returnDate;
    }

    displaySavedTrips(savedTripsDiv);
}