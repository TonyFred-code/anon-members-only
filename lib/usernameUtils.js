function buildUsername(adjective, noun) {
  const suffix = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, "0");
  return `${adjective.toLowerCase()}-${noun.toLowerCase()}-${suffix}`;
}

function getDisplayNameFromUsername(username) {
  const [adjective, noun] = username.split("-");
  const capitalize = (word) => word.charAt(0).toUpperCase() + word.slice(1);
  return `${capitalize(adjective)} ${capitalize(noun)}`;
}

/**
 * Generates a deterministic hue (0-360) based on a string (UUID).
 * This ensures users with similar names have visually distinct avatars or icons.
 */
function getDeterministicHue(uuid) {
  let hash = 0;
  const cleanId = uuid.replace(/-/g, "");
  for (let i = 0; i < cleanId.length; i++) {
    hash = cleanId.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % 360);
}

function getUsernameInitials(username) {
  if (!username) return "?";

  const [adjective, noun] = username.split("-");

  return `${adjective.charAt(0)}${noun.charAt(0)}`;
}

function hashToRange(str, max) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % max;
  }
  return hash;
}

function getUserAvatarColorInfo(uuid, username) {
  const hue = getDeterministicHue(uuid);
  const [adjective, noun] = username.split("-");

  const saturation = (hashToRange(adjective, 1000) / 1000) * 100;
  const lightness = (hashToRange(noun, 1000) / 1000) * 100;

  return {
    hue,
    saturation,
    lightness,
  };
}

function getAvatarBgColor(uuid, username) {
  if (!uuid || !username) return "hsl(217.85deg 11.94% 64.27%)"; // Gray-400;

  const { hue, saturation, lightness } = getUserAvatarColorInfo(uuid, username);

  // clamp so colors stay legible — avoids near-gray and near-black/white extremes
  const s = Math.min(70, Math.max(40, saturation));
  const l = Math.min(65, Math.max(35, lightness));

  return `hsl(${hue}, ${s}%, ${l}%)`;
}

function getAvatarTextColor(uuid, username) {
  if (!uuid || !username) return "#ffffff";

  const { lightness } = getUserAvatarColorInfo(uuid, username);

  return lightness > 55 ? "#1f2937" : "#ffffff"; // dark text on light bg, white on dark
}

export {
  buildUsername,
  getDisplayNameFromUsername,
  getAvatarBgColor,
  getAvatarTextColor,
  getUsernameInitials,
};
