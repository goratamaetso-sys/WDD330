"use strict";

import { CURRENCY_API_URL } from "./config.mjs";
import { createElement } from "./utils.mjs";

export async function getExchangeRate(
    currencyCode,
    currencyDiv,
    amountInput
) {
    currencyDiv.replaceChildren(
        createElement("p", "Loading exchange rate...")
    );

    try {
        if (currencyCode === "ZAR") {
            displayCurrency(1, currencyCode, currencyDiv, amountInput);
            return;
        }

        const url =
            `${CURRENCY_API_URL}/rate/ZAR/${currencyCode}`;

        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Exchange rate unavailable.");
        }

        const data = await response.json();

        const rate = data.rate;

        if (!Number.isFinite(rate)) {
            throw new Error("No exchange rate was found.");
        }

        displayCurrency(
            rate,
            currencyCode,
            currencyDiv,
            amountInput
        );

    } catch (error) {
        currencyDiv.replaceChildren(
            createElement("p", error.message, "error")
        );

        console.error("Currency API error:", error);
    }
}

export function displayCurrency(
    rate,
    currencyCode,
    currencyDiv,
    amountInput
) {
    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount < 0) {
        currencyDiv.replaceChildren(
            createElement("p", "Enter a valid amount.", "error")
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
        `${amount.toFixed(2)} ZAR = ${convertedAmount.toLocaleString(
            undefined,
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        )} ${currencyCode}`,
        "converted-amount"
    );

    card.append(rateText, resultText);

    currencyDiv.replaceChildren(card);
}