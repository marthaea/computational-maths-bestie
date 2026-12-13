/** The answer part of a history line, "12 + 3 = 15" → "15". */
export const answerOf = (entry: string) => entry.slice(entry.lastIndexOf('=') + 1).trim();
