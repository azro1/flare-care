import { OTP_EXPIRY_SECONDS, isOtpExpired } from "../lib/otpAuth";

const sentAt = 1_700_000_000_000;

test("a login code sent just now is still valid", () => {
  expect(isOtpExpired(sentAt, sentAt + 1000)).toBe(false);
});

test("a login code past the expiry window is expired", () => {
  expect(isOtpExpired(sentAt, sentAt + OTP_EXPIRY_SECONDS * 1000)).toBe(true);
});
