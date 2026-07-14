export function Button(text, id = "", type = "primary") {
  const baseClasses = "w-full font-semibold py-3 px-4 rounded-xl transition-colors active:scale-[0.98]";
  const typeClasses = type === "primary" 
    ? "bg-blue-600 active:bg-blue-700 text-white shadow-md"
    : "bg-gray-200 active:bg-gray-300 text-gray-800";
  return `<button ${id ? `id="${id}"` : ""} class="${baseClasses} ${typeClasses}">${text}</button>`;
}
