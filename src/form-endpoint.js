const endpointMeta = document.querySelector('meta[name="form-endpoint"]');

export function getConfiguredFormEndpoint() {
  const rawEndpoint = endpointMeta ? endpointMeta.content.trim() : "";

  if (!rawEndpoint) {
    return {
      url: "",
      error: "Форма пока не подключена: укажите URL сервиса отправки."
    };
  }

  try {
    const endpoint = new URL(rawEndpoint, window.location.href);
    if (endpoint.protocol !== "http:" && endpoint.protocol !== "https:") {
      return {
        url: "",
        error: "Укажите HTTP- или HTTPS-адрес сервиса отправки."
      };
    }

    if (endpoint.hostname === "github.com" || endpoint.hostname.endsWith(".github.com")) {
      return {
        url: "",
        error: "Ссылка GitHub не принимает формы. Укажите URL API-сервиса."
      };
    }

    return { url: endpoint.href, error: "" };
  } catch (error) {
    console.error("Некорректный URL сервиса формы:", error);
    return {
      url: "",
      error: "Адрес сервиса формы некорректен. Проверьте его в meta form-endpoint."
    };
  }
}
