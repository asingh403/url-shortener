const urlInput = document.getElementById("original-url");
const form = document.getElementById("url-form");

console.log("script.js loaded !!");
console.log(form);

form.addEventListener("submit", (event) => {
  event.preventDefault();
  console.log("Form Submitted!!");
  console.log("user input in textBox :: " + urlInput.value);

  fetch("/api/urls", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      originalUrl: urlInput.value,
    }),
  });
});
