
"use strict";

import { COUNTRIES_API_URL, COUNTRIES_API_KEY } from "./config.mjs";
import { createElement } from "./utils.mjs";

export async function getCountryInfo(countryCode, countryDiv) {

    countryDiv.replaceChildren(
        createElement("p", "Loading country information...")
    );

    const fields = [
        "names.common",
        "codes.alpha_2",
        "flag.emoji",
        "capitals",
        "region",
        "population",
        "currencies"
    ].join(",");

    // REST Countries v5 endpoint
    const url =
        `${COUNTRIES_API_URL}/codes.alpha_2/${countryCode}` +
        `?response_fields=${encodeURIComponent(fields)}`;

    try {

        const response = await fetch(url, {
            headers: {
                Authorization: `Bearer ${COUNTRIES_API_KEY}`
            }
        });

        const payload = await response.json();

        if (!response.ok) {
            throw new Error(
                payload.errors?.[0]?.message ||
                `Country information unavailable: ${response.status}`
            );
        }

        // Get the country from the v5 response
        const country = payload.data?.objects?.[0];

        if (!country) {
            throw new Error("Country not found.");
        }

        const countryName =
            country.names?.common || "Unknown Country";

        const flag = country.flag?.emoji || "🌍";

        // Get currency information
        const currencyCodes = Object.keys(
            country.currencies || {}
        );

        const currencyCode = currencyCodes[0] || "N/A";

        const currencyName =
            country.currencies?.[currencyCode]?.name || "Unknown";

        // Get capital information
        const capitalName =
            country.capitals?.map(capital => capital.name).join(", ") ||
            "N/A";

        // Create country card
        const card = document.createElement("article");
        card.className = "country-card";

        const flagElement = createElement(
            "p",
            flag,
            "country-flag"
        );

        const heading = createElement(
            "h3",
            countryName
        );

        const capital = createElement(
            "p",
            `Capital: ${capitalName}`
        );

        const region = createElement(
            "p",
            `Region: ${country.region || "N/A"}`
        );

        const population = createElement(
            "p",
            `Population: ${
                country.population?.toLocaleString() || "N/A"
            }`
        );

        const currency = createElement(
            "p",
            `Currency: ${currencyName} (${currencyCode})`
        );

        card.append(
            flagElement,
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