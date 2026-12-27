let doublings = 0;

const polygon = (sides, radius) =>
  Array.from({ length: sides }, (_, i) => {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    return `${(radius * Math.cos(angle)).toFixed(3)},${(radius * Math.sin(angle)).toFixed(3)}`;
  }).join(" ");

/** The circle between two polygons: a slider doubles the sides from 6 to 96, as Archimedes did. */
export function archimedes(t, number) {
  const box = document.createElement("div");
  box.className = "archimedes";
  box.innerHTML = `
    <svg viewBox="-118 -118 236 236" aria-hidden="true"><polygon class="outer"/><circle r="100"/><polygon class="inner"/></svg>
    <div>
      <p class="bounds"><span></span> &lt; π &lt; <span></span></p>
      <label for="sides"></label>
      <input id="sides" type="range" min="0" max="4" step="1">
      <output for="sides"></output>
    </div>`;
  const [low, high] = box.querySelectorAll(".bounds span");
  const slider = box.querySelector("input");
  box.querySelector("label").textContent = t.sides;
  slider.value = doublings;
  const decimals = { minimumFractionDigits: 4, maximumFractionDigits: 4 };
  const draw = () => {
    doublings = Number(slider.value);
    const sides = 6 * 2 ** doublings;
    box.querySelector(".inner").setAttribute("points", polygon(sides, 100));
    box.querySelector(".outer").setAttribute("points", polygon(sides, 100 / Math.cos(Math.PI / sides)));
    low.textContent = number(sides * Math.sin(Math.PI / sides) + 1e-12, { ...decimals, roundingMode: "floor" });
    high.textContent = number(sides * Math.tan(Math.PI / sides), { ...decimals, roundingMode: "ceil" });
    const value = t.sidesValue.replace("{n}", sides);
    box.querySelector("output").textContent = value;
    slider.setAttribute("aria-valuetext", value);
  };
  slider.addEventListener("input", draw);
  draw();
  return box;
}
