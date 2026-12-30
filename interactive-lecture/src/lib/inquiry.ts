// Only the isolated preview uses the rebuilt editions. Embedded exports keep
// their own scripts, slide numbers and media. Never match university chapters.
export function inquiryCourse(id?: string | null) {
  return import.meta.env?.MODE === 'inquiry' && !!id && !window.__WEBLEC__ &&
    /^(?:sp[1-8]|td-c0(?:[15]-s0[1-6]|[23]-s0[1-7]|4-s0[1-8]|6-s0[1-5]))$/.test(id)
}

// These five complete local recordings have their own caption and cue times.
// Pictures, videos and lab URLs still resolve relative to the original course.
export function inquiryFolder(id?: string | null) {
  return inquiryCourse(id) && /^sp[2-6]$/.test(id!) ? 'inquiry/' : ''
}
