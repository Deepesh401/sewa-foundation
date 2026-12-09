import { useEffect, useRef } from "react";
import "./OtpInput.css";

/**
 * Six-box numeric OTP input supporting digit entry, backspace navigation, arrow keys, and paste/autofill.
 */
export default function OtpInput({ value = "", onChange, length = 6, autoFocus = true }) {
    const refs = useRef([]);

    useEffect(() => {
        if (autoFocus) {
            refs.current[0]?.focus();
        }
    }, [autoFocus]);

    const digits = Array.from({ length }, (_, idx) => value[idx] || "");

    const updateValue = (nextArr) => {
        onChange(nextArr.join("").slice(0, length));
    };

    const handleChange = (idx, raw) => {
        const cleaned = raw.replace(/\D/g, "");
        if (!cleaned) {
            const next = [...digits];
            next[idx] = "";
            updateValue(next);
            return;
        }

        const next = [...digits];
        if (cleaned.length > 1) {
            for (let i = 0; i < cleaned.length && idx + i < length; i += 1) {
                next[idx + i] = cleaned[i];
            }
            updateValue(next);
            const focusIdx = Math.min(idx + cleaned.length, length - 1);
            refs.current[focusIdx]?.focus();
            return;
        }

        next[idx] = cleaned;
        updateValue(next);
        if (idx < length - 1) {
            refs.current[idx + 1]?.focus();
        }
    };

    const handleKeyDown = (idx, e) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const next = [...digits];
            if (next[idx]) {
                next[idx] = "";
                updateValue(next);
            } else if (idx > 0) {
                next[idx - 1] = "";
                updateValue(next);
                refs.current[idx - 1]?.focus();
            }
        } else if (e.key === "ArrowLeft" && idx > 0) {
            e.preventDefault();
            refs.current[idx - 1]?.focus();
        } else if (e.key === "ArrowRight" && idx < length - 1) {
            e.preventDefault();
            refs.current[idx + 1]?.focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pasted = (e.clipboardData?.getData("text") || "").replace(/\D/g, "").slice(0, length);
        if (!pasted) return;
        const next = Array.from({ length }, (_, i) => pasted[i] || "");
        updateValue(next);
        refs.current[Math.min(pasted.length - 1, length - 1)]?.focus();
    };

    return (
        <div className="otp-boxes-row" onPaste={handlePaste}>
            {digits.map((digit, idx) => (
                <input
                    key={idx}
                    ref={(el) => { refs.current[idx] = el; }}
                    type="text"
                    inputMode="numeric"
                    maxLength={idx === 0 ? length : 1}
                    value={digit}
                    aria-label={`Digit ${idx + 1}`}
                    autoComplete={idx === 0 ? "one-time-code" : "off"}
                    className={`otp-digit-box${digit ? " filled" : ""}`}
                    onChange={(e) => handleChange(idx, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(idx, e)}
                    onFocus={(e) => e.target.select()}
                />
            ))}
        </div>
    );
}
