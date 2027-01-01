// The shape of the data has a number. An older file is brought up step by step when it is read; a file from a newer program is
// refused instead of silently losing what this one does not know. New step: raise SHAPE and add a line to STEPS.
export const SHAPE = 2;
const STEPS = {
  // 2: the day of publishing is kept apart from the day the draft was begun; who compared a text with its notice is kept.
  2: { post: (p) => ({ ...p, publishedOn: p.publishedOn || (p.status === 'published' ? p.createdOn || '' : '') }) },
};
/** @param {'post'|'list'|'backup'} kind */
export function raise(kind, x) {
  const v = x?.v === undefined ? 1 : x.v;
  if (!Number.isInteger(v) || v < 1) throw new Error('the form number of the data is not correct');
  if (v > SHAPE)
    throw new Error(`this data belongs to a newer program (form ${v}), this program knows up to form ${SHAPE}. Install the new program first`);
  let y = x;
  for (let n = v + 1; n <= SHAPE; n++) y = STEPS[n]?.[kind]?.(y) ?? y;
  return { ...y, v: SHAPE };
}
