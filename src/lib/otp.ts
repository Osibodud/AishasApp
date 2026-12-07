/** Must match the OTP length configured in Supabase (currently 8; see DECISIONS D13). */
export const OTP_LENGTH = 8

/** Message our Before User Created hook returns for non-buyers (supabase/migrations/0001_init.sql). */
export const NOT_A_BUYER_MESSAGE = 'not_a_buyer'

export function sanitiseOtp(input: string): string {
  return input.replace(/\D/g, '').slice(0, OTP_LENGTH)
}

export function isValidOtp(code: string): boolean {
  return code.length === OTP_LENGTH && /^\d+$/.test(code)
}

export function isNotABuyerError(message: string): boolean {
  return message.includes(NOT_A_BUYER_MESSAGE)
}
