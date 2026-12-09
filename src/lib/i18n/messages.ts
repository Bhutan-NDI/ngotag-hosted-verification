/**
 * UI copy (Figma: "Current direction — Bhutan NDI hosted page"). Placeholders in
 * {braces} are filled by <Fmt>:
 *   {brand}    "Bhutan NDI" in the accent colour   {host} the relying party's return host (DL-009)
 *   {scan}     the wallet's scan-button image       {download} the "Download Now!" link
 *
 * The page shows NDI branding and the return host only — never an organisation name (DL-009).
 * NOTE: Dzongkha copy must be reviewed by a native speaker / DDC before launch (DL-010).
 */

export const LANGS = ["en", "dz"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "en";
export const LANG_COOKIE = "ndi_lang";

export const isLang = (v: unknown): v is Lang => LANGS.includes(v as Lang);

export interface Messages {
  languageLabel: string;
  langShort: Record<Lang, string>;
  themeToDark: string;
  themeToLight: string;
  logoAlt: string;
  returnLine: string;

  // Phone: "Continue" opens the wallet, QR code available (HVP-SD §5.6)
  continueTitle: string;
  continue: string;
  opening: string;
  walletDidNotOpen: string;
  tryAgain: string;
  useQr: string;
  hideQr: string;

  // Desktop: QR code first (HVP-SD §5.6)
  scanTitle: string;
  stepOpenWallet: string;
  stepTapScan: string;
  scanButtonAlt: string;
  qrTitle: string;

  // Web view (Figma "Self Hosted Final"): left panel, "open on this device", footer
  howToScan: string;
  step1Title: string;
  step1Body: string;
  step2Title: string;
  step2Body: string;
  step3Title: string;
  step3Body: string;
  notSureHow: string;
  heroLine1: string;
  heroLine2: string;
  heroBody: string;
  haveAppOnDevice: string;
  openNdiApp: string;
  copyright: string;

  // Scanned (DL-016) — never "Verifying your details": nothing is approved yet
  scanned: string;
  scannedBody: string;

  noApp: string;
  downloadNow: string;
  getItOnGooglePlay: string;
  downloadOnAppStore: string;
  support: string;
  watchGuide: string;

  loadingTitle: string;
  loadingBody: string;

  // After the deep link (DL-007)
  waitingTitle: string;
  waitingBody: string;
  returnedTitle: string;
  returnedBody: string;
  closeTab: string;

  // Completed (cross-device)
  doneTitle: string;
  returningBody: string;
  returnTo: string;

  declinedTitle: string;
  declinedBody: string;
  failedTitle: string;
  failedBody: string;
  expiredTitle: string;
  expiredBody: string;
  startAgainAt: string;
  timedOutTitle: string;
  timedOutBody: string;
  notFoundTitle: string;
  notFoundBody: string;
  goneBody: string;
  reconnectingTitle: string;
  reconnectingBody: string;

  errorTitle: string;
  errorBody: string;

  /** The bare address (/), opened with no request. */
  homeTitle: string;
  homeBody: string;

  /** Any other unknown address (not /, /v/…): the site's 404. */
  pageNotFoundTitle: string;
  pageNotFoundBody: string;
  reload: string;
}

const en: Messages = {
  languageLabel: "Language",
  langShort: { en: "EN", dz: "རྫོང་ཁ" },
  themeToDark: "Switch to dark theme",
  themeToLight: "Switch to light theme",
  logoAlt: "Bhutan NDI app",
  returnLine: "You'll return to {host}",

  continueTitle: "Continue with the {brand} app",
  continue: "Continue",
  opening: "Opening the Bhutan NDI app…",
  walletDidNotOpen: "The app didn't open.",
  tryAgain: "Try again",
  useQr: "Use QR code instead",
  hideQr: "Hide QR code",

  scanTitle: "Scan with the {brand} app",
  stepOpenWallet: "Open the Bhutan NDI app on your phone",
  stepTapScan: "Tap the scan button {scan} and scan this QR code",
  scanButtonAlt: "scan",
  qrTitle: "Scan with the Bhutan NDI app",

  howToScan: "How to scan",
  step1Title: "Open the Bhutan NDI app",
  step1Body: "On the phone where your Bhutan NDI app is set up.",
  step2Title: "Tap the scan button {scan}",
  step2Body: "In the middle of the bar at the bottom of the app.",
  step3Title: "Scan this QR code",
  step3Body: "Then accept or decline the request in the app.",
  notSureHow: "Not sure how?",
  heroLine1: "Your identity,",
  heroLine2: "in your hands.",
  heroBody: "One Bhutan NDI app for every service. You choose what to share, and nothing is shared without your consent.",
  haveAppOnDevice: "Have the Bhutan NDI app on this device? {open}",
  openNdiApp: "Open Bhutan NDI app",
  copyright: "© Bhutan National Digital Identity Ltd.",

  scanned: "Scanned",
  scannedBody: "Accept or decline in your Bhutan NDI app.",

  noApp: "Don't have the Bhutan NDI app? {download}",
  downloadNow: "Download Now!",
  getItOnGooglePlay: "Get it on Google Play",
  downloadOnAppStore: "Download on the App Store",
  support: "Get Support",
  watchGuide: "Watch video guide",

  loadingTitle: "Just a moment",
  loadingBody: "Preparing your request.",

  waitingTitle: "Accept or decline in the {brand} app",
  waitingBody: "The app didn't open or didn't bring you back? To try again, start from {host}.",
  returnedTitle: "All done here",
  returnedBody: "Your service should have opened in another tab. If it didn't, return to {host}.",
  closeTab: "You can close this tab.",

  doneTitle: "Done",
  returningBody: "Returning you to {host}…",
  returnTo: "Return to {host}",

  declinedTitle: "You declined the request",
  declinedBody: "Nothing was shared. To try again, start from {host}.",
  failedTitle: "We could not complete the check",
  failedBody: "The check did not finish. To try again, start from {host}.",
  expiredTitle: "This request has expired",
  expiredBody: "Requests are only valid for a short time. To try again, start from {host}.",
  startAgainAt: "Start again at {host}",
  timedOutTitle: "You did not approve in time",
  timedOutBody: "Requests are only valid for a short time. To try again, start from {host}.",
  notFoundTitle: "This request is no longer available",
  notFoundBody: "This link has already been used, or it is too old. To try again, start from the service you were using.",
  goneBody: "If you approved it in the app, continue at {host}. If not, start again from there.",
  reconnectingTitle: "Reconnecting…",
  reconnectingBody: "We have lost connection to Bhutan NDI. Your request is still valid and this page will keep trying.",

  errorTitle: "Something went wrong",
  errorBody: "Please try again. If the problem continues, contact support.",
  reload: "Try again",

  // Draft, pending Kezang's final copy (ndi-docs#62).
  homeTitle: "Bhutan NDI verification",
  homeBody: "To verify, start from the website or app you are signing in to.",
  pageNotFoundTitle: "Page not found",
  pageNotFoundBody: "This address doesn't exist. To verify, start from the website or app you are signing in to.",
};

const dz: Messages = {
  languageLabel: "སྐད་ཡིག",
  langShort: en.langShort,
  themeToDark: "ནག་པོའི་བརྗོད་དོན་ལུ་ སོར།",
  themeToLight: "དཀར་པོའི་བརྗོད་དོན་ལུ་ སོར།",
  logoAlt: "Bhutan NDI གློག་རིམ།",
  returnLine: "ཁྱོད་ {host} ལུ་ ལོག་འོང་།",

  continueTitle: "{brand} གློག་རིམ་ཐོག་ལས་ འཕྲོ་མཐུད།",
  continue: "འཕྲོ་མཐུད།",
  opening: "Bhutan NDI གློག་རིམ་ ཁ་ཕྱེ་དོ།",
  walletDidNotOpen: "གློག་རིམ་ ཁ་མ་ཕྱེ།",
  tryAgain: "ལོག་འབད་རྩོལ་བསྐྱེད།",
  useQr: "དེ་འབདཝ་ད་ QR ཨང་རྟགས་ ལག་ལེན་འཐབ།",
  hideQr: "QR ཨང་རྟགས་ སྦ།",

  scanTitle: "{brand} གློག་རིམ་གྱིས་ སྐེན་འབད།",
  stepOpenWallet: "ཁྱོད་ཀྱི་ བརྒྱུད་འཕྲིན་ཐོག་ Bhutan NDI གློག་རིམ་ ཁ་ཕྱེ།",
  stepTapScan: "སྐེན་གྱི་ཨེབ་རྟ {scan} ལུ་ ཨེབ་སྟེ་ QR ཨང་རྟགས་འདི་ སྐེན་འབད།",
  scanButtonAlt: "སྐེན།",
  qrTitle: "Bhutan NDI གློག་རིམ་གྱིས་ སྐེན་འབད།",

  howToScan: "སྐེན་འབད་ཐངས།",
  step1Title: "Bhutan NDI གློག་རིམ་ ཁ་ཕྱེ།",
  step1Body: "Bhutan NDI གློག་རིམ་ གཞི་སྒྲིག་འབད་ཡོད་པའི་ བརྒྱུད་འཕྲིན་ཐོག་ལུ།",
  step2Title: "སྐེན་གྱི་ཨེབ་རྟ {scan} ལུ་ ཨེབ།",
  step2Body: "གློག་རིམ་གྱི་ མཇུག་གི་ཕྲ་རིང་གི་ བར་ན་ཡོད།",
  step3Title: "QR ཨང་རྟགས་འདི་ སྐེན་འབད།",
  step3Body: "དེ་ལས་ གློག་རིམ་ནང་ ཞུ་བ་ ཁས་ལེན་ ཡང་ན་ ཁས་མ་ལེན་འབད།",
  notSureHow: "ག་དེ་སྦེ་འབད་ནི་ཨིན་ན་ མ་ཤེས་ག?",
  heroLine1: "ཁྱོད་ཀྱི་ ངོ་རྟགས་",
  heroLine2: "ཁྱོད་རའི་ལག་པར།",
  heroBody: "ཞབས་ཏོག་ག་ར་གི་དོན་ལུ་ Bhutan NDI གློག་རིམ་ གཅིག་ཨིན། ག་ཅི་བརྗེ་སོར་འབད་ནི་ཨིན་ན་ ཁྱོད་ཀྱིས་ གདམ་ཁ་རྐྱབ་ཨིནམ་དང་ ཁྱོད་ཀྱི་ ཆོག་མཆན་མེད་པར་ ག་ནི་ཡང་ བརྗེ་སོར་མི་འབད།",
  haveAppOnDevice: "བརྒྱུད་འཕྲིན་འདི་ཐོག་ Bhutan NDI གློག་རིམ་ ཡོད་ག? {open}",
  openNdiApp: "Bhutan NDI གློག་རིམ་ ཁ་ཕྱེ།",
  copyright: en.copyright,

  scanned: "སྐེན་འབད་ཡི།",
  scannedBody: "ཁྱོད་ཀྱི་ Bhutan NDI གློག་རིམ་ནང་ ཁས་ལེན་ ཡང་ན་ ཁས་མ་ལེན་འབད།",

  noApp: "Bhutan NDI གློག་རིམ་ མེད་ག? {download}",
  downloadNow: "ད་ལྟོ་ ཕབ་ལེན་འབད།",
  getItOnGooglePlay: en.getItOnGooglePlay,
  downloadOnAppStore: en.downloadOnAppStore,
  support: "རྒྱབ་སྐྱོར་",
  watchGuide: "བརྙན་འཁོར་ལམ་སྟོན་ བལྟ།",

  loadingTitle: "སྐར་མ་ཅིག་ བསྒུག",
  loadingBody: "ཁྱོད་ཀྱི་ཞུ་བ་ གྲ་སྒྲིག་འབད་དོ།",

  waitingTitle: "{brand} གློག་རིམ་ནང་ ཁས་ལེན་ ཡང་ན་ ཁས་མ་ལེན་འབད།",
  waitingBody: "གློག་རིམ་ ཁ་མ་ཕྱེ་ ཡང་ན་ ཁྱོད་ ལོག་མ་གཏང་ཡི་ག? ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ {host} ལས་ འགོ་བཙུགས།",
  returnedTitle: "ནཱ་ལུ་ ཚར་ཡི།",
  returnedBody: "ཁྱོད་ཀྱི་ ཞབས་ཏོག་ ཤོག་ཁྲམ་གཞན་ཅིག་ནང་ ཁ་ཕྱེ་དགོཔ་ཨིན། མ་ཕྱེ་བ་ཅིན་ {host} ལུ་ལོག",
  closeTab: "ཤོག་ཁྲམ་འདི་ ཁ་བསྡམ་ཆོག",

  doneTitle: "ཚར་ཡི།",
  returningBody: "ཁྱོད་ {host} ལུ་ ལོག་གཏང་དོ།",
  returnTo: "{host} ལུ་ལོག",

  declinedTitle: "ཁྱོད་ཀྱིས་ ཞུ་བ་ ཁས་མ་བླངས།",
  declinedBody: "ག་ནི་ཡང་ བརྗེ་སོར་མ་འབད། ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ {host} ལས་ འགོ་བཙུགས།",
  failedTitle: "བདེན་དཔྱད་ མཇུག་བསྡུ་མ་ཚུགས།",
  failedBody: "བདེན་དཔྱད་ མཇུག་མ་བསྡུ། ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ {host} ལས་ འགོ་བཙུགས།",
  expiredTitle: "ཞུ་བ་འདི་ དུས་ཡོལ་ཡི།",
  expiredBody: "ཞུ་བ་རེ་རེ་ དུས་ཚོད་ཚད་ཡོད་ཅིག་གི་རིང་རྐྱངམ་ཅིག་ ནུས་ཅན་ཨིན། ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ {host} ལས་ འགོ་བཙུགས།",
  startAgainAt: "{host} ལུ་ ལོག་སྟེ་ འགོ་བཙུགས།",
  timedOutTitle: "ཁྱོད་ཀྱིས་ དུས་ཚོད་ནང་ ཆོག་མཆན་མ་བྱིན།",
  timedOutBody: "ཞུ་བ་རེ་རེ་ དུས་ཚོད་ཚད་ཡོད་ཅིག་གི་རིང་རྐྱངམ་ཅིག་ ནུས་ཅན་ཨིན། ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ {host} ལས་ འགོ་བཙུགས།",
  notFoundTitle: "ཞུ་བ་འདི་ ད་ལྟོ་ མིན་འདུག",
  notFoundBody: "འབྲེལ་མཐུད་འདི་ ལག་ལེན་འཐབ་ཚར་ཡི་ ཡང་ན་ རྙིངམ་ཨིན། ལོག་འབད་རྩོལ་བསྐྱེད་ནིའི་དོན་ལུ་ ཁྱོད་ཀྱིས་ ལག་ལེན་འཐབ་མི་ ཞབས་ཏོག་ལས་ འགོ་བཙུགས།",
  goneBody: "གློག་རིམ་ནང་ ཆོག་མཆན་བྱིན་ཡོད་པ་ཅིན་ {host} ལུ་ འཕྲོ་མཐུད། མེད་པ་ཅིན་ དེ་ལས་ ལོག་སྟེ་ འགོ་བཙུགས།",
  reconnectingTitle: "ལོག་མཐུད་དོ།",
  reconnectingBody: "Bhutan NDI དང་ མཐུད་ལམ་ ཆད་ཡི། ཁྱོད་ཀྱི་ཞུ་བ་ ད་ལྟོ་ཡང་ ནུས་ཅན་ཨིན་ ཤོག་ངོས་འདི་གིས་ འབད་རྩོལ་བསྐྱེད་དེ་ར་ སྡོད་འོང་།",

  errorTitle: "དཀའ་ངལ་ཅིག་ བྱུང་ཡི།",
  errorBody: "ལོག་འབད་རྩོལ་བསྐྱེད། དཀའ་ངལ་ མཇུག་མ་བསྡུ་བ་ཅིན་ རྒྱབ་སྐྱོར་ལུ་ འབྲེལ་བ་འཐབ།",
  reload: "ལོག་འབད་རྩོལ་བསྐྱེད།",

  // English until Kezang's Dzongkha copy arrives (ndi-docs#62).
  homeTitle: en.homeTitle,
  homeBody: en.homeBody,
  pageNotFoundTitle: en.pageNotFoundTitle,
  pageNotFoundBody: en.pageNotFoundBody,
};

export const messages: Record<Lang, Messages> = { en, dz };
