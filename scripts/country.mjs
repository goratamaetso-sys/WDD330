"use strict";

import { COUNTRIES_API_URL } from "./config.mjs";
import { createElement } from "./utils.mjs";

export async function getCountryInfo(countryCode, countryDiv) {
    countryDiv.replaceChildren(
        createElement("p", "Loading country information...")
    );

    const url =
        `${COUNTRIES_API_URL}/alpha/${countryCode}` +
        "?fields=name,flags,capital,region,population,currencies";

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Country information unavailable.");
        }

        const data = await response.json();

        const country = Array.isArray(data) ? data[0] : data;

        if (!country) {
            throw new Error("Country not found.");
        }

        const currencyCodes = Object.keys(
            country.currencies || {}
        );

        const currencyCode = currencyCodes[0] || "N/A";

        const currencyName =
            country.currencies?.[currencyCode]?.name || "Unknown";

        const card = document.createElement("article");
        card.className = "country-card";

        const flag = document.createElement("img");

        flag.src = country.flags.png;
        flag.alt = `Flag of ${country.name.common}`;
        flag.loading = "lazy";

        const heading = createElement(
            "h3",
            country.name.common
        );

        const capital = createElement(
            "p",
            `Capital: ${country.capital?.join(", ") || "N/A"}`
        );

        const region = createElement(
            "p",
            `Region: ${country.region || "N/A"}`
        );

        const population = createElement(
            "p",
            `Population: ${Number(
                country.population
            ).toLocaleString()}`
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