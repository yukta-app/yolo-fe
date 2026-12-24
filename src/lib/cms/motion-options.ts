export const motionOptions = {
  headerHover: {
    label: "Link hover animation",
    initial: "none",
    choices: { none: "None", fade: "Fade", lift: "Lift", grow: "Grow", underline: "Left-to-right underline wipe" },
  },
  photoHover: {
    label: "Photo hover animation",
    initial: "zoom",
    choices: { none: "None", zoom: "Zoom in", tilt: "Tilt and zoom", brighten: "Brighten" },
  },
  galleryEntrance: {
    label: "Gallery entrance animation",
    initial: "rise",
    choices: { none: "None", rise: "Slide up", fade: "Fade in", scale: "Zoom in" },
  },
};

export function motionValue(key: keyof typeof motionOptions, value: string | undefined) {
  const options = motionOptions[key];
  return value && Object.hasOwn(options.choices, value) ? value : options.initial;
}
