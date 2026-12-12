/** Une nombres de clase ignorando valores falsy. */
export function cx(...values: Array<string | false | null | undefined | 0>): string {
  let out = '';
  for (const value of values) {
    if (value) out = out ? `${out} ${value}` : value;
  }
  return out;
}
