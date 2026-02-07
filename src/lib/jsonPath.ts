/**
 * Minimal JSON path: $.key.subkey or $.arr[0].key. Supports only dot and [index].
 */
export function getByPath(obj: unknown, pathStr: string): unknown {
  if (pathStr === '' || pathStr === '$') return obj;
  let s = pathStr.replace(/^\$\.?/, '');
  if (!s) return obj;
  const parts: (string | number)[] = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] === '[') {
      const end = s.indexOf(']', i);
      if (end === -1) break;
      const num = s.slice(i + 1, end).trim();
      parts.push(/^\d+$/.test(num) ? parseInt(num, 10) : num);
      i = end + 1;
    } else if (s[i] === '.') {
      i++;
    } else {
      const match = /^([^.[]+)/.exec(s.slice(i));
      if (!match) break;
      parts.push(match[1]);
      i += match[1].length;
    }
  }
  let current: unknown = obj;
  for (const part of parts) {
    if (current == null) return undefined;
    if (typeof part === 'number') {
      current = Array.isArray(current) ? current[part] : undefined;
    } else {
      current = (current as Record<string, unknown>)?.[part];
    }
  }
  return current;
}
