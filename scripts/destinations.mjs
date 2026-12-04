"use strict";

import { createElement } from "./utils.mjs";

export async function fetchDestinations() {
  try {
      const response = await fetch(
          `${import.meta.env.BASE_URL}data/destinations.json`
      );

      if (!response.ok) {
          throw new Error(
              `Failed to fetch destinations: ${response.status}`
          );
      }

      const data = await response.json();

      return data;

  } catch (error) {
      console.error("Error fetching destinations:", error);
      return [];
  }
}

export function displayDestinations(
    destinationList,
    destinationGrid,
    destinationInput,
    searchForm
) {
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
        image.alt = `${destination.name}, ${destination.country}`;
        image.loading = "lazy";

        const content = document.createElement("div");
        content.className = "card-content";

        const heading = createElement("h3", destination.name);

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

export function findDestination(destinationList, name) {
    return destinationList.find((destination) =>
        destination.name.toLowerCase() === name.toLowerCase()
    );
}