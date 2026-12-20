import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowRight, FiGlobe, FiKey, FiMoon, FiSun, FiX } from "react-icons/fi";
import { useSchoolFont } from "../../school/shared.jsx";
import { translation } from "../../utility/translation.jsx";
import { isNsecSecretKey } from "../../utils/nostrKeyInput.js";
import { landingCopy } from "./landingCopy.js";
import LandingSections from "./LandingSections.jsx";
import "./welcome.css";

const SchoolBackdrop = lazy(() => import("./SchoolBackdrop.jsx"));

// Phones stack the scene above the sign-in card.
const NARROW = "(max-width: 899px)";
function useNarrow() {
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia?.(NARROW).matches);
  useEffect(() => {
    const query = window.matchMedia?.(NARROW);
    if (!query) return undefined;
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return Boolean(narrow);
}

function SproutMark() {
  return (
    <svg
      className="lp-mark"
      viewBox="0 0 64 70"
      fill="none"
      stroke="#242039"
      strokeWidth="3"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M32 26Q30 18 36 12" />
      <path
        d="M32 23Q21 25 19 15Q30 13 32 23Z"
        fill="#81d949"
        strokeWidth="2.5"
      />
      <path
        d="M35 6C36 -1 45 0 45 7C53 6 55 15 48 17C51 24 42 27 39 21C33 27 26 20 31 15C24 11 29 3 35 6Z"
        fill="#ff70ae"
        strokeWidth="2.5"
      />
      <circle cx="39.5" cy="13" r="4.5" fill="#ffdc46" strokeWidth="2" />
      <rect x="2" y="24" width="60" height="44" rx="13" fill="#fff9e8" />
      <rect
        x="8"
        y="30"
        width="48"
        height="29"
        rx="9"
        fill="#9befbf"
        strokeWidth="2.5"
      />
      <g stroke="none" fill="#242039">
        <ellipse cx="22" cy="43" rx="3" ry="5" />
        <ellipse cx="42" cy="43" rx="3" ry="5" />
        <circle cx="15" cy="63" r="2" fill="#ff699c" />
        <circle cx="21" cy="63" r="2" fill="#f6b21d" />
      </g>
      <path
        d="M28 47Q32 54 36 47M42 63H49"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function WelcomeDialog({ label, close, closeLabel, busy, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    (dialog.querySelector("input") ?? dialog).focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      className="lp-dialog"
      ref={ref}
      aria-label={label}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
    >
      <button
        className="lp-button lp-close"
        type="button"
        aria-label={closeLabel}
        onClick={close}
        disabled={busy}
      >
        <FiX />
      </button>
      {children}
    </dialog>
  );
}

function SignInForm({
  onClose,
  userLanguage,
  copy,
  busy,
  loadingMessage,
  errorMessage,
  secretKey,
  setSecretKey,
  onSignIn,
  onExtensionSignIn,
}) {
  const strings = translation[userLanguage] || translation.en;
  const disabled = busy || !secretKey.trim();
  return (
    <WelcomeDialog label={copy.welcome} closeLabel={copy.close} close={onClose} busy={busy}>
      <SproutMark />
      <h2>{copy.welcome}</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) onSignIn();
        }}
      >
        <label htmlFor="lp-key">{strings["signIn.instructions"]}</label>
        <input
          id="lp-key"
          type="password"
          autoComplete="current-password"
          placeholder={strings["signIn.input.placeholder"]}
          value={secretKey}
          disabled={busy}
          onChange={(event) => setSecretKey(event.target.value)}
        />
        {errorMessage && (
          <p className="lp-form-error" role="alert">
            {errorMessage}
          </p>
        )}
        <button type="submit" className="lp-button lp-primary" disabled={disabled}>
          {busy ? <span role="status">{loadingMessage}</span> : strings["landing.button.signIn"]}
          <FiArrowRight aria-hidden="true" />
        </button>
      </form>
      <button className="lp-button lp-extension" type="button" disabled={busy} onClick={onExtensionSignIn}>
        {strings["signIn.nip07"]}
      </button>
    </WelcomeDialog>
  );
}

// The sign-in flow from the classic landing page: a user name and Create
// Account, or Sign In With Key, and the language switch.
function JoinCard({ cardRef, nameRef, language, userLanguage, onLanguageChange, view, copy, account, onSignIn }) {
  const strings = translation[userLanguage] || translation.en;
  const { userName, setUserName, onCreateAccount, busy, loadingMessage, errorMessage } = account;
  const keyWarning = isNsecSecretKey(userName);
  const disabled = busy || userName.trim().length < 2 || keyWarning;
  return (
    <div className="lp-join" ref={cardRef}>
      <h1 id="lp-title">
        {strings["landing.hero.title"]} <span>{strings["landing.hero.titleAccent"]}</span>
      </h1>
      <p className="lp-join-intro">{strings["landing.hero.subtitle"]}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!disabled) onCreateAccount(userName.trim());
        }}
      >
        <label htmlFor="lp-username">{strings["createAccount.instructions"]}</label>
        <input
          id="lp-username"
          ref={nameRef}
          type="text"
          autoComplete="nickname"
          placeholder={strings["createAccount.input.placeholder"]}
          value={userName}
          disabled={busy}
          onChange={(event) => setUserName(event.target.value)}
          aria-invalid={keyWarning}
          aria-describedby={keyWarning ? "lp-key-warning" : undefined}
        />
        {keyWarning && (
          <p id="lp-key-warning" className="lp-form-error" role="alert">
            {copy.secretWarning}
          </p>
        )}
        <button type="submit" className="lp-button lp-primary" disabled={disabled}>
          {busy && view === "buttons" ? <span role="status">{loadingMessage}</span> : strings["landing.button.telemetry"]}
        </button>
      </form>
      <p className="lp-or">{strings.or}</p>
      <button type="button" className="lp-button lp-signin" onClick={onSignIn} disabled={busy}>
        <FiKey aria-hidden="true" />
        {strings["landing.button.signIn"]}
      </button>
      {errorMessage && view === "buttons" && (
        <p className="lp-form-error" role="alert">
          {errorMessage}
        </p>
      )}
      <div className="lp-switch" role="group" aria-label={language === "es" ? "Idioma" : "Language"}>
        {["en", "es"].map((code) => (
          <button
            key={code}
            type="button"
            aria-pressed={language === code}
            onClick={language === code ? undefined : onLanguageChange}
          >
            {code === "en" ? "English" : "Español"}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Landing({
  brand,
  userLanguage,
  colorMode,
  onToggleTheme,
  onLanguageChange,
  chapters,
  questionsAnswered,
  questionCountUnavailable,
  view,
  onViewChange,
  ...account
}) {
  useSchoolFont();
  const [scrolled, setScrolled] = useState(false);
  const [showStart, setShowStart] = useState(false);
  const [cover, setCover] = useState(0);
  const cardRef = useRef(null);
  const nameRef = useRef(null);
  const narrow = useNarrow();
  const language = userLanguage === "es" ? "es" : "en";
  const copy = landingCopy(language);
  const strings = translation[userLanguage] || translation.en;
  const dark = colorMode === "dark";
  const themeLabel = dark ? copy.light : copy.dark;
  const signIn = () => onViewChange("signIn");
  // Every "start" on the page leads back to the user name field.
  const start = () => {
    if (view !== "buttons") onViewChange("buttons");
    cardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    nameRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const update = () => {
      setScrolled(window.scrollY > 8);
      if (cardRef.current) setShowStart(cardRef.current.getBoundingClientRect().bottom < 72);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // On phones the card overlaps the bottom of the scene; frame the build above it.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card || !narrow) {
      setCover(0);
      return undefined;
    }
    const measure = () => {
      const scene = card.previousElementSibling?.getBoundingClientRect();
      const box = card.getBoundingClientRect();
      setCover(scene ? Math.max(0, Math.round(scene.bottom - box.top)) : 0);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(card);
    return () => observer?.disconnect();
  }, [narrow]);

  return (
    <div className="lp-school" lang={language}>
      <header className={`lp-header${scrolled ? " is-scrolled" : ""}`}>
        <div className="lp-nav">
          <a className="lp-brand" href="#welcome" aria-label={brand}>
            <SproutMark />
            <span>
              {brand === "Robots Building Education" ? (
                <>
                  Robots Building
                  <br />
                  Education
                </>
              ) : (
                brand
              )}
            </span>
          </a>
          <nav aria-label={copy.nav}>
            <a href="#how-to-play">{copy.howToPlay}</a>
            <a href="#course-map">{copy.map}</a>
            <a href="#faq">{copy.faq}</a>
          </nav>
          <div className="lp-controls">
            <button
              className="lp-button lp-language"
              type="button"
              title={copy.changeLanguage}
              aria-label={copy.changeLanguage}
              onClick={onLanguageChange}
            >
              <FiGlobe />
              {language.toUpperCase()}
            </button>
            <button
              className="lp-button lp-theme"
              type="button"
              aria-label={themeLabel}
              title={themeLabel}
              onClick={onToggleTheme}
            >
              {dark ? <FiSun /> : <FiMoon />}
            </button>
            {showStart && (
              <button className="lp-button lp-primary" type="button" onClick={start}>
                {strings["landing.button.telemetry"]}
              </button>
            )}
            <button className="lp-button lp-login" type="button" onClick={signIn}>
              <FiKey aria-hidden="true" />
              {copy.login}
            </button>
          </div>
        </div>
      </header>

      <main>
        <section className="lp-hero" id="welcome" aria-labelledby="lp-title">
          <div className="lp-scene-sky">
            <Suspense fallback={null}>
              <SchoolBackdrop language={language} dark={dark} narrow={narrow} cardRef={cardRef} cover={cover} />
            </Suspense>
          </div>
          <JoinCard
            cardRef={cardRef}
            nameRef={nameRef}
            language={language}
            userLanguage={userLanguage}
            onLanguageChange={onLanguageChange}
            view={view}
            copy={copy}
            account={account}
            onSignIn={signIn}
          />
        </section>

        {view === "signIn" && (
          <SignInForm
            onClose={() => onViewChange("buttons")}
            userLanguage={userLanguage}
            copy={copy}
            busy={account.busy}
            loadingMessage={account.loadingMessage}
            errorMessage={account.errorMessage}
            secretKey={account.secretKey}
            setSecretKey={account.setSecretKey}
            onSignIn={account.onSignIn}
            onExtensionSignIn={account.onExtensionSignIn}
          />
        )}

        <LandingSections
          userLanguage={userLanguage}
          chapters={chapters}
          questionsAnswered={questionsAnswered}
          questionCountUnavailable={questionCountUnavailable}
          onStart={start}
          onSignIn={signIn}
        />
      </main>
    </div>
  );
}
