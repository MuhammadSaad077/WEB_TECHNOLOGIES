const products = [
  "Eiffel Tower", "Millennium Falcon", "Orchid", "Lamborghini Sián",
  "Hogwarts Castle", "Tokyo Skyline", "Bugatti Chiron", "Classic Brick Box",
  "Medieval Castle", "Flower Bouquet"
];

const search = document.querySelector("#search");
const results = document.querySelector("#results");
const summary = document.querySelector("#summary");

function showMatches() {
  const query = search.value.trim().toLowerCase();
  const matches = products.filter(name => name.toLowerCase().includes(query));

  // Clear the previous result before drawing the filtered list.
  results.replaceChildren();
  for (const name of matches) {
    const item = document.createElement("li");
    item.textContent = name;
    results.append(item);
  }

  summary.textContent = matches.length === 0
    ? "No sets found. Try another name."
    : matches.length + " of " + products.length + " sets";
}

search.addEventListener("input", showMatches);
showMatches();
