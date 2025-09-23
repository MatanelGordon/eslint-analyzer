export const parseSafe = (str) => {
  try {
    const parsed = JSON.parse(str);
    return parsed;
  } catch (e) {
    return null;
  }
};