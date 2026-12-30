import { useLayoutEffect, useRef, useState } from 'react';

const MAX_DIGITS = 12;

/** "650000" -> "650.000". Accepts raw state (number or numeric string), including a lone "-". */
function toDisplay(value) {
  if (value === '' || value === null || value === undefined) return '';
  if (value === '-') return '-';
  const num = Number(value);
  return Number.isFinite(num) ? new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(num) : '';
}

/** Anything typed or pasted -> plain digits, e.g. "Rp 65.000,00" -> "65000". */
function toRaw(text, allowNegative) {
  const compact = text.replace(/[^\d.,-]/g, '');
  // "65000.00" can only come from a paste: our own dots always sit in groups of three.
  const whole = /^-?\d{4,}\.\d{1,2}$/.test(compact) ? compact.split('.')[0] : compact.split(',')[0];
  const digits = whole.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, MAX_DIGITS);
  return allowNegative && whole.startsWith('-') ? `-${digits}` : digits;
}

const countDigits = (text) => text.replace(/\D/g, '').length;

/**
 * Rupiah field that shows thousand separators while typing. It is a drop-in for
 * <input type="number">: onChange receives { target: { value } } holding digits without dots.
 */
export function RupiahInput({ value, onChange, min, allowNegative = false, ...props }) {
  const ref = useRef(null);
  const [caret, setCaret] = useState(null);
  const display = toDisplay(value);

  // Formatting moves the text, so keep the caret next to the same digit.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!caret || !el || document.activeElement !== el) return;
    let pos = el.value.length;
    for (let left = caret.digitsAfter; left > 0 && pos > 0; pos -= 1) {
      if (/\d/.test(el.value[pos - 1])) left -= 1;
    }
    // Step over the dot when deleting backwards, otherwise Backspace would get stuck on it.
    if (!caret.forward && el.value[pos - 1] === '.') pos -= 1;
    el.setSelectionRange(pos, pos);
  }, [caret]);

  useLayoutEffect(() => {
    const invalid =
      value === '-'
        ? 'Lengkapi nominalnya.'
        : min !== undefined && display !== '' && Number(value) < min
          ? `Nominal minimal Rp ${toDisplay(min)}.`
          : '';
    ref.current?.setCustomValidity(invalid);
  }, [value, display, min]);

  return (
    <input
      {...props}
      ref={ref}
      type="text"
      inputMode={allowNegative ? 'text' : 'numeric'}
      autoComplete="off"
      value={display}
      onChange={(e) => {
        const el = e.target;
        setCaret({
          digitsAfter: countDigits(el.value.slice(el.selectionStart ?? el.value.length)),
          forward: e.nativeEvent.inputType === 'deleteContentForward',
        });
        onChange({ target: { value: toRaw(el.value, allowNegative) } });
      }}
    />
  );
}
