
"use strict";

export function initializeFlightSearch() {
  const flightForm = document.querySelector("#flight-search-form");
  const departureInput = document.querySelector("#flight-departure");
  const returnInput = document.querySelector("#flight-return");
  const fromInput = document.querySelector("#flight-from");
  const toInput = document.querySelector("#flight-to");
  const passengersInput = document.querySelector("#flight-passengers");
  const classInput = document.querySelector("#flight-class");
  const message = document.querySelector("#flight-message");

  if (!flightForm) return;

  // Set the minimum departure date to today.
  const today = new Date();
  const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  )
    .toISOString()
    .split("T")[0];

  departureInput.min = localToday;
  returnInput.min = localToday;

  // Update the return date minimum when departure changes.
  departureInput.addEventListener("change", () => {
    returnInput.min = departureInput.value;

    if (
      returnInput.value &&
      returnInput.value < departureInput.value
    ) {
      returnInput.value = "";
    }
  });

  // Convert airport codes to uppercase.
  fromInput.addEventListener("input", () => {
    fromInput.value = fromInput.value.toUpperCase();
  });

  toInput.addEventListener("input", () => {
    toInput.value = toInput.value.toUpperCase();
  });

  // Handle flight search.
  flightForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const from = fromInput.value.trim().toUpperCase();
    const to = toInput.value.trim().toUpperCase();
    const departure = departureInput.value;
    const returnDate = returnInput.value;
    const passengers = passengersInput.value;
    const travelClass = classInput.value;

    if (from === to) {
      message.textContent =
        "Departure and destination airports must be different.";
      return;
    }

    if (returnDate && returnDate < departure) {
      message.textContent =
        "Return date cannot be earlier than departure date.";
      return;
    }

    // Build a Google Flights search query.
    let searchQuery = `Flights from ${from} to ${to} on ${departure}`;

    if (returnDate) {
      searchQuery += ` through ${returnDate}`;
    }

    searchQuery += ` ${passengers} passengers ${travelClass}`;

    const googleFlightsURL =
      "https://www.google.com/travel/flights?q=" +
      encodeURIComponent(searchQuery) +
      "&curr=ZAR&hl=en&gl=ZA";

    message.textContent = "Opening flight search...";

    // Open the flight search in a new tab.
    window.open(googleFlightsURL, "_blank", "noopener,noreferrer");
  });
}