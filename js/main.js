(function () {
  "use strict";

  var THEME_STORAGE_KEY = "ayuni-theme";

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY);
    } catch (_) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (_) {}
  }

  function copyTextFallback(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (_) {
      copied = false;
    }
    document.body.removeChild(textarea);
    return copied;
  }

  function copyToClipboard(text, onSuccess) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(onSuccess)
        .catch(function () {
          if (copyTextFallback(text)) onSuccess();
        });
    } else if (copyTextFallback(text)) {
      onSuccess();
    }
  }

  function initThemeToggle() {
    var toggleBtn = document.getElementById("theme-toggle-btn");
    var sunIcon = document.getElementById("theme-icon-sun");
    var moonIcon = document.getElementById("theme-icon-moon");
    if (!toggleBtn || !sunIcon || !moonIcon) return;

    function syncThemeUI(isDark) {
      document.documentElement.classList.toggle("dark", isDark);
      sunIcon.classList.toggle("hidden", !isDark);
      moonIcon.classList.toggle("hidden", isDark);
      toggleBtn.setAttribute(
        "aria-label",
        isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"
      );
    }

    syncThemeUI(
      getSavedTheme() === "dark" ||
        document.documentElement.classList.contains("dark")
    );

    toggleBtn.addEventListener("click", function () {
      var nextIsDark = !document.documentElement.classList.contains("dark");
      syncThemeUI(nextIsDark);
      saveTheme(nextIsDark ? "dark" : "light");
    });
  }

  function initMobileMenu() {
    var header = document.getElementById("site-header");
    var menuBtn = document.getElementById("mobile-menu-btn");
    var menuPanel = document.getElementById("mobile-menu-panel");
    var openIcon = document.getElementById("menu-icon-open");
    var closeIcon = document.getElementById("menu-icon-close");
    if (!menuBtn || !menuPanel) return;

    function setMenuOpen(isOpen) {
      menuPanel.classList.toggle("hidden", !isOpen);
      menuBtn.setAttribute("aria-expanded", String(isOpen));
      menuBtn.setAttribute(
        "aria-label",
        isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
      );
      if (openIcon && closeIcon) {
        openIcon.classList.toggle("hidden", isOpen);
        closeIcon.classList.toggle("hidden", !isOpen);
      }
    }

    menuBtn.addEventListener("click", function () {
      var isClosed = menuPanel.classList.contains("hidden");
      setMenuOpen(isClosed);
    });

    menuPanel.querySelectorAll("a[href^='#']").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !menuPanel.classList.contains("hidden")) {
        setMenuOpen(false);
        menuBtn.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        header &&
        !menuPanel.classList.contains("hidden") &&
        !header.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  function initScrollSpy() {
    var desktopLinks = document.querySelectorAll("[data-nav-link]");
    var mobileLinks = document.querySelectorAll("[data-mobile-nav-link]");
    var sections = document.querySelectorAll("main section[id]");
    if (!sections.length || (!desktopLinks.length && !mobileLinks.length)) return;

    var desktopActiveClasses = ["text-light-primary", "dark:text-dark-primary"];
    var desktopInactiveClasses = [
      "text-light-on-surface-variant",
      "dark:text-dark-on-surface-variant",
    ];
    var mobileActiveClasses = [
      "text-light-primary",
      "dark:text-dark-primary",
      "bg-light-secondary-container/35",
      "dark:bg-dark-secondary-container/35",
    ];
    var mobileInactiveClasses = [
      "text-light-on-surface-variant",
      "dark:text-dark-on-surface-variant",
      "hover:bg-light-surface-container-low",
      "dark:hover:bg-dark-surface-container-high",
    ];

    function setActiveSection(activeId) {
      desktopLinks.forEach(function (link) {
        var isActive = link.getAttribute("data-nav-link") === activeId;
        desktopActiveClasses.forEach(function (cls) {
          link.classList.toggle(cls, isActive);
        });
        desktopInactiveClasses.forEach(function (cls) {
          link.classList.toggle(cls, !isActive);
        });
      });

      mobileLinks.forEach(function (link) {
        var isActive = link.getAttribute("data-mobile-nav-link") === activeId;
        mobileActiveClasses.forEach(function (cls) {
          link.classList.toggle(cls, isActive);
        });
        mobileInactiveClasses.forEach(function (cls) {
          link.classList.toggle(cls, !isActive);
        });
      });
    }

    if (typeof IntersectionObserver !== "function") return;

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-25% 0px -45% 0px",
        threshold: 0,
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });

    window.addEventListener(
      "scroll",
      function () {
        if (window.scrollY <= 40) {
          setActiveSection(sections[0].id);
        } else if (
          window.innerHeight + window.scrollY >=
          document.documentElement.scrollHeight - 40
        ) {
          setActiveSection(sections[sections.length - 1].id);
        }
      },
      { passive: true }
    );
  }

  function initCopyEmail() {
    var copyBtn = document.getElementById("copy-email-btn");
    var labelEl = document.getElementById("copy-email-label");
    var defaultIcon = document.getElementById("copy-icon-default");
    var doneIcon = document.getElementById("copy-icon-done");
    if (!copyBtn || !labelEl) return;

    var resetTimer = null;

    function showCopiedState() {
      labelEl.textContent = "Tersalin";
      if (defaultIcon && doneIcon) {
        defaultIcon.classList.add("hidden");
        doneIcon.classList.remove("hidden");
      }
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        labelEl.textContent = "Salin";
        if (defaultIcon && doneIcon) {
          defaultIcon.classList.remove("hidden");
          doneIcon.classList.add("hidden");
        }
      }, 2000);
    }

    copyBtn.addEventListener("click", function () {
      var email = copyBtn.getAttribute("data-email");
      copyToClipboard(email, showCopiedState);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initMobileMenu();
    initScrollSpy();
    initCopyEmail();
  });
})();
