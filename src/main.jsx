import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Provider, useDispatch, useSelector } from "react-redux";
import { createBrowserRouter, RouterProvider, useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { createPortal } from "react-dom";
import {
  fieldChanged,
  requestFailed,
  requestFeedbackCleared,
  requestStarted,
  requestSucceeded,
  storageWarningChanged,
  STORAGE_KEY
} from "./contactSlice.js";
import { store } from "./store.js";
import { getConfiguredFormEndpoint } from "./form-endpoint.js";

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(function () {
    return window.matchMedia("(max-width: 760px)").matches;
  });

  useEffect(function () {
    const mediaQuery = window.matchMedia("(max-width: 760px)");
    const updateViewport = function (event) {
      setIsMobile(event.matches);
    };

    mediaQuery.addEventListener("change", updateViewport);
    return function () {
      mediaQuery.removeEventListener("change", updateViewport);
    };
  }, []);

  return isMobile;
}

function MobileNavigation({ onOpenContact }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState("");
  const isMobile = useIsMobile();

  function closeMenu() {
    setMenuOpen(false);
    setExpandedMenu("");
  }

  function handleContactClick(event) {
    closeMenu();
    onOpenContact(event);
  }

  function toggleDropdown(event, menuName) {
    event.preventDefault();
    setExpandedMenu(function (current) {
      return current === menuName ? "" : menuName;
    });
  }

  const navigationVariants = {
    open: { height: "auto", opacity: 1, y: 0, visibility: "visible" },
    closed: { height: 0, opacity: 0, y: -8, visibility: "hidden" }
  };

  return (
    <nav className="navigation" aria-label="Главная навигация">
      <a className="brand" href="#top" aria-label="Drupal-coder — на главную" onClick={closeMenu}>
        <img src="project/img/drupal-coder.svg" alt="Drupal-coder" />
      </a>

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="primary-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span className="sr-only">{menuOpen ? "Закрыть меню" : "Открыть меню"}</span>
        <span></span><span></span><span></span>
      </button>

      <motion.div
        className={`navigation__content${menuOpen ? " is-open" : ""}`}
        id="primary-menu"
        initial={false}
        animate={isMobile && !menuOpen ? "closed" : "open"}
        variants={navigationVariants}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        <ul className="navigation__links">
          <li><a href="#support" onClick={closeMenu}>Поддержка Drupal</a></li>
          <li className={`navigation__dropdown${expandedMenu === "admin" ? " is-open" : ""}`}>
            <button
              className="dropdown-toggle"
              type="button"
              aria-expanded={expandedMenu === "admin"}
              onClick={(event) => toggleDropdown(event, "admin")}
            >
              Администрирование <span aria-hidden="true">⌄</span>
            </button>
            <ul className="dropdown-menu">
              <li><a href="#services" onClick={closeMenu}>Миграция</a></li>
              <li><a href="#services" onClick={closeMenu}>Бэкапы</a></li>
              <li><a href="#services" onClick={closeMenu}>Аудит безопасности</a></li>
              <li><a href="#services" onClick={closeMenu}>Оптимизация скорости</a></li>
              <li><a href="#services" onClick={closeMenu}>Переезд на HTTPS</a></li>
            </ul>
          </li>
          <li className={`navigation__dropdown${expandedMenu === "promotion" ? " is-open" : ""}`}>
            <button
              className="dropdown-toggle"
              type="button"
              aria-expanded={expandedMenu === "promotion"}
              onClick={(event) => toggleDropdown(event, "promotion")}
            >
              Продвижение <span aria-hidden="true">⌄</span>
            </button>
            <ul className="dropdown-menu">
              <li><a href="#services" onClick={closeMenu}>Реклама</a></li>
              <li><a href="#services" onClick={closeMenu}>Поисковое продвижение</a></li>
            </ul>
          </li>
          <li className={`navigation__dropdown${expandedMenu === "about" ? " is-open" : ""}`}>
            <button
              className="dropdown-toggle"
              type="button"
              aria-expanded={expandedMenu === "about"}
              onClick={(event) => toggleDropdown(event, "about")}
            >
              О нас <span aria-hidden="true">⌄</span>
            </button>
            <ul className="dropdown-menu">
              <li><a href="#team" onClick={closeMenu}>Команда</a></li>
              <li><a href="#cases" onClick={closeMenu}>Проекты</a></li>
              <li><a href="#clients" onClick={closeMenu}>Клиенты</a></li>
            </ul>
          </li>
          <li><a href="#contact" onClick={closeMenu}>Контакты</a></li>
        </ul>
        <a className="navigation__phone" href="tel:+78002226735">8 800 222-26-73</a>
        <button className="button button--primary navigation__contact" type="button" onClick={handleContactClick}>
          Связаться с нами
        </button>
      </motion.div>
    </nav>
  );
}

function ContactModal({ isOpen, onClose, returnFocusRef }) {
  const dispatch = useDispatch();
  const { values, requestStatus, requestError, storageWarning } = useSelector((state) => state.contact);
  const [isVisible, setIsVisible] = useState(isOpen);
  const layerRef = useRef(null);
  const dialogRef = useRef(null);
  const frameRef = useRef(0);
  const progressRef = useRef(0);
  const isSubmitting = requestStatus === "loading";

  useEffect(function () {
    if (isOpen) {
      setIsVisible(true);
      return;
    }

    if (isVisible) {
      animateModal(false, function () {
        setIsVisible(false);
        if (returnFocusRef.current) {
          returnFocusRef.current.focus();
        }
      });
    }
  }, [isOpen, isVisible, returnFocusRef]);

  useEffect(function () {
    if (!isOpen || !isVisible) {
      return undefined;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.querySelector("input[name='name']")?.focus();
    animateModal(true);

    return function () {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, isVisible]);

  useEffect(function () {
    return function () {
      cancelAnimationFrame(frameRef.current);
    };
  }, []);

  function animateModal(open, onComplete) {
    cancelAnimationFrame(frameRef.current);
    const from = progressRef.current;
    const to = open ? 1 : 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reducedMotion ? 0 : Math.max(1, 240 * Math.abs(to - from));
    let startTime = null;

    if (open && returnFocusRef.current && dialogRef.current) {
      const triggerBounds = returnFocusRef.current.getBoundingClientRect();
      const dialogBounds = dialogRef.current.getBoundingClientRect();
      const originX = triggerBounds.left + triggerBounds.width / 2 - dialogBounds.left;
      const originY = triggerBounds.top + triggerBounds.height / 2 - dialogBounds.top;
      dialogRef.current.style.transformOrigin = `${originX}px ${originY}px`;
    }

    function renderFrame(timestamp) {
      if (startTime === null) {
        startTime = timestamp;
      }

      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = from + (to - from) * eased;
      progressRef.current = value;

      if (layerRef.current && dialogRef.current) {
        layerRef.current.style.opacity = String(value);
        dialogRef.current.style.opacity = String(value);
        dialogRef.current.style.transform = `translateY(${(1 - value) * 18}px) scale(${0.94 + value * 0.06})`;
      }

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(renderFrame);
      } else if (onComplete) {
        onComplete();
      }
    }

    if (duration === 0) {
      progressRef.current = to;
      if (layerRef.current && dialogRef.current) {
        layerRef.current.style.opacity = String(to);
        dialogRef.current.style.opacity = String(to);
        dialogRef.current.style.transform = `translateY(${(1 - to) * 18}px) scale(${0.94 + to * 0.06})`;
      }
      if (onComplete) {
        onComplete();
      }
      return;
    }

    frameRef.current = requestAnimationFrame(renderFrame);
  }

  useEffect(function () {
    if (!isOpen) {
      return undefined;
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const focusable = dialogRef.current.querySelectorAll(
        "button:not([disabled]), input:not([disabled]), textarea:not([disabled]), a[href]"
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return function () {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(function () {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
      if (storageWarning) {
        dispatch(storageWarningChanged(""));
      }
    } catch (error) {
      console.error("Не удалось сохранить черновик формы:", error);
      dispatch(storageWarningChanged("Черновик не удалось сохранить в этом браузере."));
    }
  }, [values, storageWarning, dispatch]);

  function updateField(event) {
    const field = event.currentTarget;
    dispatch(fieldChanged({
      name: field.name,
      value: field.type === "checkbox" ? field.checked : field.value
    }));
  }

  async function submitForm(event) {
    event.preventDefault();

    if (!event.currentTarget.reportValidity()) {
      return;
    }

    const endpoint = getConfiguredFormEndpoint();
    if (endpoint.error) {
      dispatch(requestFailed(endpoint.error));
      return;
    }

    dispatch(requestStarted());
    try {
      const response = await fetch(endpoint.url, {
        method: "POST",
        body: new FormData(event.currentTarget),
        headers: {
          Accept: "application/json"
        }
      });

      if (!response.ok) {
        throw new Error("Сервис вернул ошибку " + response.status);
      }

      dispatch(requestSucceeded());
    } catch (error) {
      console.error("Не удалось отправить заявку из диалогового окна:", error);
      dispatch(requestFailed("Не удалось отправить заявку. Проверьте подключение и попробуйте ещё раз."));
    }
  }

  if (!isVisible) {
    return null;
  }

  return createPortal(
    <div
      className="contact-modal"
      ref={layerRef}
      role="presentation"
      aria-hidden={!isOpen}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && isOpen) {
          onClose();
        }
      }}
    >
      <section
        className="contact-modal__dialog"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        aria-describedby="contact-modal-description"
      >
        <button className="contact-modal__close" type="button" aria-label="Закрыть окно" onClick={onClose}>×</button>
        <p className="eyebrow">Drupal-coder</p>
        <h2 id="contact-modal-title">Связаться с нами</h2>
        <p className="contact-modal__description" id="contact-modal-description">
          Оставьте контакты и расскажите о задаче. Мы свяжемся с вами.
        </p>

        <form className="contact-modal__form" onSubmit={submitForm}>
          <label className="form-row">
            <span>Ваше имя</span>
            <input name="name" autoComplete="name" required value={values.name} onChange={updateField} />
          </label>
          <label className="form-row">
            <span>Телефон</span>
            <input name="phone" type="tel" autoComplete="tel" required value={values.phone} onChange={updateField} />
          </label>
          <label className="form-row">
            <span>Электронная почта</span>
            <input name="email" type="email" autoComplete="email" required value={values.email} onChange={updateField} />
          </label>
          <label className="form-row">
            <span>Коротко о задаче</span>
            <textarea name="message" rows="3" required value={values.message} onChange={updateField}></textarea>
          </label>
          <label className="form-consent">
            <input name="consent" type="checkbox" required checked={values.consent} onChange={updateField} />
            <span>Я согласен на обработку персональных данных</span>
          </label>
          <button className="button button--primary contact-modal__submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? <><span className="submit-spinner" aria-hidden="true"></span>Отправка…</> : "Отправить заявку"}
          </button>
          <p className={`contact-modal__status contact-modal__status--${requestStatus}`} role="status" aria-live="polite">
            {requestStatus === "success" ? "Заявка отправлена. Спасибо!" : requestError}
          </p>
          {storageWarning && <p className="contact-modal__storage-warning" role="status">{storageWarning}</p>}
        </form>
      </section>
    </div>,
    document.body
  );
}

function Application() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const returnFocusRef = useRef(null);
  const isModalOpen = new URLSearchParams(location.search).get("contact") === "1";

  const openContactModal = useCallback(function (event) {
    if (event?.preventDefault) {
      event.preventDefault();
    }

    const clickedElement = event?.currentTarget === document
      ? event.target.closest("[data-contact-modal-trigger]")
      : event?.currentTarget;
    returnFocusRef.current = clickedElement instanceof HTMLElement ? clickedElement : null;
    dispatch(requestFeedbackCleared());
    navigate(
      { pathname: location.pathname, search: "?contact=1", hash: "" },
      { state: { contactModal: true } }
    );
  }, [dispatch, location.pathname, navigate]);

  const closeContactModal = useCallback(function () {
    dispatch(requestFeedbackCleared());
    if (location.state?.contactModal) {
      navigate(-1);
    } else {
      navigate(
        { pathname: location.pathname, search: "", hash: location.hash },
        { replace: true }
      );
    }
  }, [dispatch, location.hash, location.pathname, location.state, navigate]);

  useEffect(function () {
    function handleTriggerClick(event) {
      if (!(event.target instanceof Element)) {
        return;
      }

      const trigger = event.target.closest("[data-contact-modal-trigger]");
      if (trigger) {
        openContactModal(event);
      }
    }

    document.addEventListener("click", handleTriggerClick);
    return function () {
      document.removeEventListener("click", handleTriggerClick);
    };
  }, [openContactModal]);

  return (
    <>
      <MobileNavigation onOpenContact={openContactModal} />
      <ContactModal
        isOpen={isModalOpen}
        onClose={closeContactModal}
        returnFocusRef={returnFocusRef}
      />
    </>
  );
}

const router = createBrowserRouter([
  {
    path: "*",
    element: <Application />
  }
]);

createRoot(document.getElementById("navigation-root")).render(
  <Provider store={store}>
    <RouterProvider router={router} />
  </Provider>
);
