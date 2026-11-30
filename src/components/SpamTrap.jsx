// The hidden field used by useSpamGuard. It is moved off screen (not
// display:none, which some bots skip), hidden from screen readers, and
// left out of the Tab order and of browser autofill.
export default function SpamTrap({ value, onChange }) {
  return (
    <div
      aria-hidden="true"
      className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
    >
      <label>
        Website
        <input
          type="text"
          name="hp_website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={onChange}
        />
      </label>
    </div>
  );
}
