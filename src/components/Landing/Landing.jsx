import React, { Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowRight, FiKey, FiMoon, FiSun, FiX } from "react-icons/fi";
import { MdTranslate } from "react-icons/md";
import { useSchoolFont } from "../../school/shared.jsx";
import VoiceOrbNext from "../VoiceOrbNext/VoiceOrbNext.jsx";
import { translation } from "../../utility/translation.jsx";
import { useSignupInviteCode } from "../../hooks/useInviteCodeField.js";
import { INVITE_PASSES_ENABLED } from "../../utils/invitePassConfig.js";
import { isNsecSecretKey } from "../../utils/nostrKeyInput.js";
import { landingCopy } from "./landingCopy.js";
import LandingInviteCode from "./LandingInviteCode.jsx";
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

function SproutMark({ size = 48, theme }) {
  return (
    <span className="lp-mark" aria-hidden="true">
      <VoiceOrbNext
        size={size}
        centered={false}
        theme={theme}
        force3D
        excludeThinking
        showShadow={false}
      />
    </span>
  );
}

function WelcomeDialog({ label, close, closeLabel, busy, focusField = true, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    ((focusField && dialog.querySelector("input")) || dialog).focus();
    return () => dialog.close();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when it opens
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

function CreateAccountForm({ id, label, nameRef, nameOptional = false, isCurrent, userLanguage, copy, account }) {
  const strings = translation[userLanguage] || translation.en;
  const { userName, setUserName, onCreateAccount, busy, loadingMessage } = account;
  const name = userName.trim();
  const keyWarning = isNsecSecretKey(userName);
  const nameReady = name.length >= 2 || (nameOptional && !name);
  const disabled = busy || keyWarning || !nameReady;
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!disabled) onCreateAccount(name);
      }}
    >
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        ref={nameRef}
        type="text"
        autoComplete="nickname"
        placeholder={strings["createAccount.input.placeholder"]}
        value={userName}
        disabled={busy}
        onChange={(event) => setUserName(event.target.value)}
        aria-invalid={keyWarning}
        aria-describedby={keyWarning ? `${id}-key-warning` : undefined}
      />
      {keyWarning && (
        <p id={`${id}-key-warning`} className="lp-form-error" role="alert">
          {copy.secretWarning}
        </p>
      )}
      <button type="submit" className="lp-button lp-primary" disabled={disabled}>
        {busy && isCurrent ? <span role="status">{loadingMessage}</span> : strings["landing.button.telemetry"]}
      </button>
    </form>
  );
}

// Opened from the header once the sign-in card has scrolled away. The name can
// be left empty, so joining from here stays quick.
function CreateAccountDialog({ onClose, focusField, userLanguage, copy, account, inviteCode }) {
  return (
    <WelcomeDialog
      label={copy.startTitle}
      closeLabel={copy.close}
      close={onClose}
      busy={account.busy}
      focusField={focusField}
    >
      <SproutMark />
      <h2>{copy.startTitle}</h2>
      <CreateAccountForm
        id="lp-dialog-username"
        label={copy.usernameOptional}
        nameOptional
        isCurrent
        userLanguage={userLanguage}
        copy={copy}
        account={account}
      />
      {account.errorMessage && (
        <p className="lp-form-error" role="alert">
          {account.errorMessage}
        </p>
      )}
      <LandingInviteCode invite={inviteCode} userLanguage={userLanguage} busy={account.busy} />
    </WelcomeDialog>
  );
}

// The sign-in flow from the classic landing page: a user name and Create
// Account, or Sign In With Key, and the language switch.
function JoinCard({ cardRef, nameRef, userLanguage, view, copy, account, inviteCode, onSignIn }) {
  const strings = translation[userLanguage] || translation.en;
  const { busy, errorMessage } = account;
  return (
    <div className="lp-join" ref={cardRef}>
      <h1 id="lp-title">
        {strings["landing.hero.title"]} <span>{strings["landing.hero.titleAccent"]}</span>
      </h1>
      <p className="lp-join-intro">{strings["landing.hero.subtitle"]}</p>
      <CreateAccountForm
        id="lp-username"
        label={strings["createAccount.instructions"]}
        nameRef={nameRef}
        isCurrent={view === "buttons"}
        userLanguage={userLanguage}
        copy={copy}
        account={account}
      />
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
      <LandingInviteCode invite={inviteCode} userLanguage={userLanguage} busy={busy} />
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
  const inviteCode = useSignupInviteCode();
  const language = userLanguage === "es" ? "es" : "en";
  const copy = landingCopy(language);
  const strings = translation[userLanguage] || translation.en;
  const dark = colorMode === "dark";
  const themeLabel = dark ? copy.light : copy.dark;
  // The page stays up while an account is being created; hold what would
  // change it until that finishes.
  const signIn = () => !account.busy && onViewChange("signIn");
  // Friends with an invite code need somewhere to enter it. Until invites are
  // on, the header still creates the account in one click.
  const createFromHeader = () => {
    if (account.busy) return;
    if (INVITE_PASSES_ENABLED) onViewChange("createAccount");
    else account.onCreateAccount("");
  };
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
      <header className={`lp-header${scrolled ? " is-scrolled" : ""}${showStart ? " has-actions" : ""}`}>
        <div className="lp-nav">
          <a className="lp-brand" href="#welcome" aria-label={brand}>
            <SproutMark size={48} theme={dark ? "dark" : "light"} />
            {/* One word per line at every width, so the wordmark never
                rewraps as the header changes size. */}
            <span className="lp-brand-name">
              {brand.split(" ").map((word, i) => (
                <span key={i}>{word}</span>
              ))}
            </span>
          </a>
          <div className="lp-controls">
            {showStart ? (
              <>
                <button
                  className="lp-button lp-primary"
                  type="button"
                  onClick={createFromHeader}
                  disabled={account.busy}
                >
                  {strings["landing.button.telemetry"]}
                </button>
                <button
                  className="lp-button lp-login"
                  type="button"
                  onClick={signIn}
                  disabled={account.busy}
                >
                  <FiKey aria-hidden="true" />
                  {copy.login}
                </button>
              </>
            ) : (
              <>
                <button
                  className="lp-button lp-language"
                  type="button"
                  title={copy.changeLanguage}
                  aria-label={copy.changeLanguage}
                  onClick={onLanguageChange}
                  disabled={account.busy}
                >
                  <MdTranslate />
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
              </>
            )}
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
            userLanguage={userLanguage}
            view={view}
            copy={copy}
            account={account}
            inviteCode={inviteCode}
            onSignIn={signIn}
          />
        </section>

        {view === "createAccount" && (
          <CreateAccountDialog
            onClose={() => onViewChange("buttons")}
            // On a phone the keyboard would hide half of the form.
            focusField={!narrow}
            userLanguage={userLanguage}
            copy={copy}
            account={account}
            inviteCode={inviteCode}
          />
        )}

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
          userName={account.userName}
          setUserName={account.setUserName}
          onCreateAccount={account.onCreateAccount}
          isCreatingAccount={account.busy}
          loadingMessage={account.loadingMessage}
          errorMessage={view === "buttons" ? account.errorMessage : ""}
          inviteCode={inviteCode}
        />
      </main>
    </div>
  );
}
