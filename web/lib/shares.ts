// The share buttons under each article. Safe to import in the browser.
export const SHARE_CHANNELS = {
  whatsapp: "WhatsApp",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  email: "Email",
  copy: "Copy link",
  device: "Phone share menu",
} as const;

export type ShareChannel = keyof typeof SHARE_CHANNELS;

export function isShareChannel(value: unknown): value is ShareChannel {
  return typeof value === "string" && Object.hasOwn(SHARE_CHANNELS, value);
}

export type ShareTotals = Partial<Record<ShareChannel, number>>;
