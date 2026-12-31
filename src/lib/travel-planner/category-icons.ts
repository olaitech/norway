import type { Category } from "./types";

export const categoryLabels: Record<Category, string> = { charging: "EV charging", fuel: "Fuel", food: "Food & drink", groceries: "Groceries", camping: "Camping", stays: "Places to stay", hiking: "Paths & trailheads", viewpoints: "Viewpoints", culture: "Culture & attractions", facilities: "Rest stops & facilities", ferries: "Ferries", places: "Towns & geography", nature: "Nature & landscapes", transport: "Public transport" };
// Original simple line drawings; no downloaded sprites or proprietary icons.
export const categoryPaths: Record<Category, string> = {
  nature: "M2 21L9 7L14 16L18 10L23 21ZM8 3V1M5 4L3 2M11 4L13 2",
  transport: "M5 19V4Q12 1 19 4V19ZM5 12H19M8 7H16M8 16H9M15 16H16M7 19V22M17 19V22",
  places: "M12 22Q3 12 3 8A9 9 0 0 1 21 8Q21 12 12 22ZM15 8A3 3 0 1 1 9 8A3 3 0 1 1 15 8",
  charging: "M14 2L5 13H11L9 22L19 10H13Z",
  fuel: "M5 21V4H14V21M3 21H16M7 7H12V11H7ZM14 8H18L21 12V18Q21 21 18 19V13H16",
  food: "M5 3V9M9 3V9M5 7H9M7 9V21M17 3Q12 10 17 12V21M17 3V12",
  groceries: "M4 8H20L18 21H6ZM8 9L10 3M16 9L14 3M10 12V18M14 12V18",
  camping: "M2 21L12 3L22 21ZM8 21L12 12L16 21M10 3L14 3",
  stays: "M3 21V6H21V21M7 10H10M14 10H17M7 14H10M14 14H17M10 21V18H14V21",
  hiking: "M14 3A2 2 0 1 1 10 3A2 2 0 1 1 14 3M11 7L8 14L4 21M11 7L15 13L13 21M15 13H19M20 9L19 22M7 8L5 13",
  viewpoints: "M2 19L8 9L12 15L16 5L22 19ZM7 4A2 2 0 1 1 3 4A2 2 0 1 1 7 4",
  culture: "M2 8L12 2L22 8ZM4 11V19M9 11V19M15 11V19M20 11V19M2 22H22",
  facilities: "M3 21V3H14Q21 3 21 9Q21 15 14 15H8M8 8H14Q16 8 16 9Q16 10 14 10H8Z",
  ferries: "M4 13L12 10L20 13L17 20H7ZM7 11V5H17V11M11 5V2M2 22Q5 19 8 22Q11 19 14 22Q17 19 22 22",
};
export const categoryColors: Record<Category, string> = { charging: "#3f6851", fuel: "#775b45", food: "#95543b", groceries: "#687239", camping: "#4c6d55", stays: "#5c637e", hiking: "#506b3b", viewpoints: "#306779", culture: "#8b6646", facilities: "#53656d", ferries: "#356382", places: "#375d64", nature: "#48624c", transport: "#4c647c" };
export function iconMarkup(category: Category) {
  return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${categoryPaths[category]}"/></svg>`;
}
export function categoryImage(category: Category) {
  const canvas = document.createElement("canvas"); canvas.width = 64; canvas.height = 64;
  const context = canvas.getContext("2d")!;
  context.fillStyle = categoryColors[category]; context.beginPath(); context.arc(32, 32, 29, 0, Math.PI * 2); context.fill();
  context.strokeStyle = "#fffdf5"; context.lineWidth = 3; context.stroke();
  context.translate(13, 13); context.scale(38 / 24, 38 / 24); context.lineWidth = 1.8; context.lineCap = "round"; context.lineJoin = "round";
  context.stroke(new Path2D(categoryPaths[category]));
  return context.getImageData(0, 0, 64, 64);
}
