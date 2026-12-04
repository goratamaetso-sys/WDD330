import { createElement } from "../util.mjs";

export function renderWeather(
  weatherDiv,
  data
) {
  const card =
    document.createElement("article");

  card.className = "weather-card";

  const heading = createElement(
    "h3",
    `${data.name}, ${data.sys.country}`
  );

  const icon =
    document.createElement("img");

  icon.src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

  icon.alt =
    data.weather[0].description;

  card.append(heading, icon);

  weatherDiv.replaceChildren(card);
}