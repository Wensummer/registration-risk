export const checkNum = (val: number, min: number, max: number): number => {
  val = Math.floor(val)
  return Math.min(Math.max(val, min), max)
}
