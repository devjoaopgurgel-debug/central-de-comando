const STORE_CODE_PATTERN = /^UND-(\d{2})$/;

export function suggestStoreCode(codes: readonly string[]): string {
  const usedNumbers = new Set(
    codes.flatMap((code) => {
      const match = STORE_CODE_PATTERN.exec(code);
      return match ? [Number(match[1])] : [];
    }),
  );

  for (let number = 1; number <= 99; number += 1) {
    if (!usedNumbers.has(number)) {
      return `UND-${number.toString().padStart(2, "0")}`;
    }
  }

  return "";
}
