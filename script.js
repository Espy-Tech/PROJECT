import { getConfiguredFormEndpoint } from "./src/form-endpoint.js";

const contactForm = document.querySelector("#contact-form");
const formStatus = document.querySelector("#form-status");

document.querySelectorAll(".faq-question").forEach(function (button) {
  button.addEventListener("click", function () {
    const isExpanded = button.getAttribute("aria-expanded") === "true";
    const answer = button.closest(".faq-item").querySelector(".faq-answer");

    button.setAttribute("aria-expanded", String(!isExpanded));
    answer.hidden = isExpanded;
    button.querySelector("span").textContent = isExpanded ? "+" : "−";
  });
});

if (contactForm && formStatus) {
  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (!contactForm.reportValidity()) {
      return;
    }

    const endpoint = getConfiguredFormEndpoint();
    if (endpoint.error) {
      formStatus.classList.remove("is-success");
      formStatus.textContent = endpoint.error;
      return;
    }

    const submitButton = contactForm.querySelector(".form-submit");
    submitButton.disabled = true;
    formStatus.classList.remove("is-success");
    formStatus.textContent = "Отправка заявки…";

    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("Сервис вернул ошибку " + response.status);
      }

      contactForm.reset();
      formStatus.classList.add("is-success");
      formStatus.textContent = "Заявка отправлена. Спасибо!";
    } catch (error) {
      console.error("Не удалось отправить заявку:", error);
      formStatus.textContent = "Не удалось отправить заявку. Проверьте подключение и попробуйте ещё раз.";
    } finally {
      submitButton.disabled = false;
    }
  });
}

const yearElement = document.querySelector("#current-year");
if (yearElement) {
  yearElement.textContent = String(new Date().getFullYear());
}
