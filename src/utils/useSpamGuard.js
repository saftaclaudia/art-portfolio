import { useRef, useState } from "react";

// Anti-spam for the contact and order forms, without a captcha:
// 1. A hidden field. People never see it, so it stays empty; spam bots
//    fill in every field they find. A filled trap gets a fake "sent"
//    (so the bot doesn't retry) and nothing is emailed: EmailJS has a
//    monthly limit.
// 2. A minimum time: bots send the form the instant the page loads. A
//    person who is that fast (e.g. with browser autofill) just sees a
//    message and presses again, so a real message or order is never lost.
const MIN_SECONDS = 3;

export function useSpamGuard() {
  const [trap, setTrap] = useState("");
  const [startedAt] = useState(() => Date.now());
  const warned = useRef(false);

  const trapProps = {
    value: trap,
    onChange: (e) => setTrap(e.target.value),
  };

  // "spam": pretend it was sent. "too-fast": ask to press again (only
  // once, so nobody can get stuck). null: send it.
  function checkSpam() {
    if (trap.trim() !== "") return "spam";
    const tooFast = Date.now() - startedAt < MIN_SECONDS * 1000;
    if (tooFast && !warned.current) {
      warned.current = true;
      return "too-fast";
    }
    return null;
  }

  return { trapProps, checkSpam };
}

export const TOO_FAST_MESSAGE =
  "Please check your details, then press the button again.";
