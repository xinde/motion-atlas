// The 1903 Brown & Seward scan has six preliminary pages before printed
// page 1. Plates are on even pages, explanations on the following page.
export const book = {
  author: 'Henry T. Brown',
  title: 'Five Hundred and Seven Mechanical Movements',
  edition: '1903 年第 20 版，纽约，Brown & Seward',
  scan: 'https://upload.wikimedia.org/wikipedia/commons/0/0e/Five_hundred_and_seven_mechanical_movements_%28IA_fivehundredseven01brow%29.pdf',
  record:
    'https://commons.wikimedia.org/wiki/File:Five_hundred_and_seven_mechanical_movements_%28IA_fivehundredseven01brow%29.pdf',
}
export const declaration =
  '机械图鉴是独立制作的非官方教学项目，与 507movements.com 及其运营者无隶属或合作关系，未获其官方授权或背书。'
const firstFigures = [
  1, 11, 23, 31, 40, 50, 60, 69, 77, 86, 93, 102, 111, 119, 128, 137, 146, 155, 164, 172, 181, 189, 198, 207,
  216, 225, 234, 243, 252, 261, 270, 279, 288, 297, 306, 313, 322, 331, 340, 349, 358, 367, 376, 385, 394, 403,
  412, 421, 430, 439, 448, 457, 466, 475, 484, 493, 502,
]
export function platePage(n) {
  if (!Number.isInteger(n) || n < 1 || n > 507) throw new RangeError('无效的原书图号')
  return 14 + 2 * firstFigures.findLastIndex(start => n >= start)
}
export const original = n => book.scan + '#page=' + platePage(n)
