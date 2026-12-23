// Guest Pass copy, in the site's two languages. Placeholders such as
// {inviteDays} hold a whole phrase ("15 days", "15 días"), so plurals are
// always right; write sentences around the phrase, not around a number.

export const GUEST_PASS_COPY = {
  en: {
    friendBonusTitle: "+{bonusDays} for your friend",
    friendBonusBody:
      "A thank-you for inviting you. They get it once you finish the tutorial.",
    friendPassesTitle: "+{guestPasses} guest passes",
    friendPassesBody:
      "Get them after completing the tutorial. Each friend gets {inviteDays} free, and you get +{bonusDays} when they finish it too.",
    bothAppsTitle: "Works on 2 apps",
    bothAppsBody:
      "Your free days also work on Piyali, our app for learning languages. Just log in using the same secret key.",
    copySecretKey: "Copy secret key",
    secretKeyCopied: "Secret key copied. Keep it private.",
    thanksLabel: "Thanks!",
    welcomeTitle: "{inviteDays} of full access unlocked!",
    starterTitle: "{starterDays} of full access unlocked!",
    activatedTitle: "{guestPasses} Guest Passes unlocked!",
    rewardBody:
      "Give a friend {inviteDays} free. When they finish the tutorial, you get {bonusDays} more.",
    subscriberTitle: "A gift for being a subscriber!",
    subscriberBody:
      "Thank you for your support! Each pass gives a friend {inviteDays} of full access.",
    subscriberBodyBoth:
      "Thank you for your support! Each pass gives a friend {inviteDays} of full access to Robots Building Education and Piyali.",
    savedTitle: "{days} saved for you",
    savedWhen: "They start if your subscription ever ends.",
    savedMore:
      "You get {bonusDays} more for each friend who finishes the tutorial.",
    passesHeading: "{guestPasses} Guest Passes, one for each friend",
    passesNote: "Your passes are saved in Settings, under Subscription.",
    sharePass: "Share a Guest Pass",
    continueLabel: "Continue",
    shareText:
      "I’m learning to code with Robots Building Education. Here’s {inviteDays} free for you:",
    shareTextBoth:
      "I’m learning to code with Robots Building Education. Here’s {inviteDays} free for you. They also work on Piyali, where you can learn languages:",
    passesTitle: "Guest Passes",
    stateAvailable: "Ready to share",
    stateSent: "Sent",
    stateWaiting: "Joined, bonus pending",
    stateJoined: "Joined",
    stateCredited: "You earned {bonusDays}",
    stateExpired: "Expired",
    share: "Share",
    copyLink: "Copy link",
    copyCode: "Copy code",
    linkCopied: "Link copied",
    codeCopied: "Code copied",
    copyFailed: "Couldn’t copy. Try again.",
    earned: "Bonuses earned: {count} of {max}",
    codeToggle: "Have an invite code?",
    codeLabel: "Invite code",
    codeSubmit: "Unlock",
    codeAdd: "Add",
    codeAdded: "Invite code added",
    errorInvalid: "That code doesn’t look right. Check it and try again.",
    errorUsed: "That code was already used. Ask your friend for another one.",
    errorExpired: "That code has expired. Ask your friend for a new one.",
    errorOwn: "That’s your own code. Send it to a friend.",
    errorNotEligible:
      "Invite codes are for new accounts, and this one already had a free pass.",
    errorWrongApp:
      "That code is for Piyali. Use it there with the same secret key.",
    errorNetwork: "We couldn’t check that code. Try again in a moment.",
    redeemedTitle: "Your free pass is unlocked!",
    redeemedBody: "You have {inviteDays} of full access.",
    passActive: "Free pass active",
    daysLeft: "{days} left",
    passUntil: "Full access until {date}.",
    crossApp:
      "It also works on Piyali, our language app, with the same secret key.",
    paywallPassesTitle: "Guest Passes left: {count}",
    paywallPassesBody:
      "Invite a friend. When they finish the tutorial, you get {bonusDays} more.",
  },
  es: {
    friendBonusTitle: "+{bonusDays} para tu amigo",
    friendBonusBody:
      "Un agradecimiento por invitarte. Los recibe cuando termines el tutorial.",
    friendPassesTitle: "+{guestPasses} pases de invitado",
    friendPassesBody:
      "Los recibes al completar el tutorial. Cada amigo recibe {inviteDays} gratis y tú recibes +{bonusDays} cuando también lo termine.",
    bothAppsTitle: "Funciona en 2 apps",
    bothAppsBody:
      "Tus días gratis también sirven en Piyali, nuestra app para aprender idiomas. Solo inicia sesión con la misma clave secreta.",
    copySecretKey: "Copiar clave secreta",
    secretKeyCopied: "Clave secreta copiada. No la compartas.",
    thanksLabel: "¡Gracias!",
    welcomeTitle: "¡Desbloqueaste {inviteDays} de acceso completo!",
    starterTitle: "¡Desbloqueaste {starterDays} de acceso completo!",
    activatedTitle: "¡Desbloqueaste {guestPasses} pases de invitado!",
    rewardBody:
      "Regálale a un amigo {inviteDays} gratis. Cuando termine el tutorial, tú recibes {bonusDays} más.",
    subscriberTitle: "¡Un regalo por tu suscripción!",
    subscriberBody:
      "¡Gracias por tu apoyo! Cada pase le da a un amigo {inviteDays} de acceso completo.",
    subscriberBodyBoth:
      "¡Gracias por tu apoyo! Cada pase le da a un amigo {inviteDays} de acceso completo a Robots Building Education y Piyali.",
    savedTitle: "Guardamos {days} para ti",
    savedWhen: "Empiezan si algún día termina tu suscripción.",
    savedMore:
      "Recibes {bonusDays} más por cada amigo que termine el tutorial.",
    passesHeading: "{guestPasses} pases de invitado, uno para cada amigo",
    passesNote: "Tus pases se guardan en Configuraciones, en Suscripción.",
    sharePass: "Compartir un pase",
    continueLabel: "Continuar",
    shareText:
      "Estoy aprendiendo a programar con Robots Building Education. Aquí tienes {inviteDays} gratis:",
    shareTextBoth:
      "Estoy aprendiendo a programar con Robots Building Education. Aquí tienes {inviteDays} gratis. También sirven en Piyali, para aprender idiomas:",
    passesTitle: "Pases de invitado",
    stateAvailable: "Listo para compartir",
    stateSent: "Enviado",
    stateWaiting: "Se unió, bono pendiente",
    stateJoined: "Se unió",
    stateCredited: "Ganaste {bonusDays}",
    stateExpired: "Vencido",
    share: "Compartir",
    copyLink: "Copiar enlace",
    copyCode: "Copiar código",
    linkCopied: "Enlace copiado",
    codeCopied: "Código copiado",
    copyFailed: "No se pudo copiar. Inténtalo de nuevo.",
    earned: "Bonos ganados: {count} de {max}",
    codeToggle: "¿Tienes un código de invitación?",
    codeLabel: "Código de invitación",
    codeSubmit: "Activar",
    codeAdd: "Agregar",
    codeAdded: "Código de invitación agregado",
    errorInvalid:
      "Ese código no parece correcto. Revísalo e inténtalo de nuevo.",
    errorUsed: "Ese código ya se usó. Pídele otro a tu amigo.",
    errorExpired: "Ese código venció. Pídele uno nuevo a tu amigo.",
    errorOwn: "Ese código es tuyo. Envíaselo a un amigo.",
    errorNotEligible:
      "Los códigos son para cuentas nuevas y esta ya tuvo un pase gratis.",
    errorWrongApp:
      "Ese código es de Piyali. Úsalo allí con la misma clave secreta.",
    errorNetwork: "No pudimos verificar el código. Inténtalo en un momento.",
    redeemedTitle: "¡Tu pase gratis está activo!",
    redeemedBody: "Tienes {inviteDays} de acceso completo.",
    passActive: "Pase gratis activo",
    daysLeft: "Tiempo restante: {days}",
    passUntil: "Acceso completo hasta el {date}.",
    crossApp:
      "También funciona en Piyali, nuestra app de idiomas, con la misma clave secreta.",
    paywallPassesTitle: "Pases de invitado disponibles: {count}",
    paywallPassesBody:
      "Invita a un amigo. Cuando termine el tutorial, recibes {bonusDays} más.",
  },
};

const ERROR_KEYS = {
  invalid_code: "errorInvalid",
  code_used: "errorUsed",
  code_expired: "errorExpired",
  own_code: "errorOwn",
  not_eligible: "errorNotEligible",
  wrong_app: "errorWrongApp",
};

export const inviteErrorKey = (code) => ERROR_KEYS[code] || "errorNetwork";

// Every course that is not in Spanish ("py-en", "swift-en"…) reads in English.
export const passLanguage = (userLanguage) =>
  String(userLanguage || "").startsWith("es") ? "es" : "en";

const formatDays = (lang, days) =>
  new Intl.NumberFormat(lang, {
    style: "unit",
    unit: "day",
    unitDisplay: "long",
  }).format(days);

export const formatPassDate = (userLanguage, timestampMs) =>
  new Intl.DateTimeFormat(passLanguage(userLanguage), {
    day: "numeric",
    month: "long",
  }).format(new Date(timestampMs));

// Returns t(key, extraValues) with the current reward sizes already filled in.
export function guestPassCopy(userLanguage, status) {
  const lang = passLanguage(userLanguage);
  const values = {
    starterDays: formatDays(lang, status.starterDays),
    inviteDays: formatDays(lang, status.inviteDays),
    bonusDays: formatDays(lang, status.referralBonusDays),
    guestPasses: status.guestPasses,
  };
  return (key, extra = {}) => {
    const all = { ...values, ...extra };
    if (extra.days !== undefined) all.days = formatDays(lang, extra.days);
    return GUEST_PASS_COPY[lang][key].replace(/\{(\w+)\}/g, (match, name) =>
      all[name] === undefined ? match : String(all[name]),
    );
  };
}
