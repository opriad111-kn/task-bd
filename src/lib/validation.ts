const REPEATED_CHAR_REGEX = /(.)\1{3,}/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export function labelExpectsEmail(label: string): boolean {
  const lower = label.toLowerCase();
  const hasEmailWord =
    lower.includes("email") ||
    lower.includes("gmail") ||
    lower.includes("জিমেইল") ||
    lower.includes("ইমেইল") ||
    lower.includes("মেইল");
  const hasAltWord =
    lower.includes("নাম") ||
    lower.includes("name") ||
    lower.includes("id") ||
    lower.includes("আইডি") ||
    lower.includes("মোবাইল") ||
    lower.includes("phone") ||
    lower.includes("number");
  return hasEmailWord && !hasAltWord;
}

export function validateWorkerInfo(
  rawValue: string,
  fieldLabel: string,
  required: boolean
): string | null {
  const value = rawValue.trim();

  if (!value) {
    return required
      ? `অনুগ্রহ করে সঠিক "${fieldLabel}" দিন।`
      : null;
  }

  if (REPEATED_CHAR_REGEX.test(value)) {
    return "ভুয়া বা একই অক্ষর বারবার দিয়ে সাবমিট করা যাবে না। সঠিক তথ্য দিন।";
  }

  if (labelExpectsEmail(fieldLabel)) {
    if (!EMAIL_REGEX.test(value)) {
      return "অনুগ্রহ করে একটি সঠিক ইমেইল / জিমেইল লিখুন (যেমন: yourname@gmail.com)।";
    }
    const [localPart, domainPart] = value.split("@");
    if (!localPart || localPart.length < 3 || REPEATED_CHAR_REGEX.test(localPart)) {
      return "ইমেইলটি সঠিক নয়। সঠিক জিমেইল ঠিকানা লিখুন।";
    }
    if (!domainPart || domainPart.split(".")[0].length < 2) {
      return "ইমেইল ডোমেইনটি সঠিক নয়।";
    }
    return null;
  }

  // If user entered an email or BD phone number, validate its format strictly
  if (value.includes("@")) {
    if (!EMAIL_REGEX.test(value)) {
      return "ইমেইল ঠিকানাটি সঠিক নয় (যেমন: yourname@gmail.com)।";
    }
    return null;
  }

  if (/^\+?\d+$/.test(value)) {
    if (!PHONE_REGEX.test(value)) {
      return "মোবাইল নম্বরটি সঠিক নয় (১১ ডিজিটের 01XXXXXXXXX দিন)।";
    }
    return null;
  }

  // Otherwise validate text/name/username: must have >= 3 real characters and not gibberish
  if (value.length < 3) {
    return "তথ্যটি কমপক্ষে ৩ অক্ষরের হতে হবে।";
  }

  // Reject long single-token ASCII strings with no vowels (e.g. "rtghjklmnp")
  if (/^[a-zA-Z]{6,}$/.test(value) && !/[aeiouyAEIOUY]/.test(value)) {
    return "সঠিক নাম বা জিমেইল লিখুন — এলোমেলো অক্ষর গ্রহণযোগ্য নয়।";
  }

  // Reject symbols-only
  if (/^[^a-zA-Z0-9\u0980-\u09FF]+$/.test(value)) {
    return "অনুগ্রহ করে সঠিক তথ্য লিখুন।";
  }

  return null;
}

export function validateSecretCodeInput(
  rawCode: string,
  mode: "none" | "display" | "verify" | "collect",
  expectedCode: string,
  label: string
): string | null {
  if (mode === "none" || mode === "display") {
    return null;
  }

  const code = rawCode.trim();
  if (!code) {
    return `অনুগ্রহ করে "${label}" লিখুন।`;
  }

  if (REPEATED_CHAR_REGEX.test(code) || code.length < 3) {
    return "গোপন কোডটি সঠিক নয়। সঠিক কোড লিখুন।";
  }

  if (mode === "verify") {
    const target = (expectedCode || "").trim();
    if (!target || code.toLowerCase() !== target.toLowerCase()) {
      return "গোপন কোডটি সঠিক নয়! সঠিক কোড দিয়ে আবার চেষ্টা করুন।";
    }
  }

  return null;
}

export function isValidImageMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  // PNG: 89 50 4E 47
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) {
    return true;
  }
  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return true;
  }
  // GIF: 47 49 46 38
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) {
    return true;
  }
  // WEBP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return true;
  }
  return false;
}
