// Palette commune proposée : 64 couleurs en 12 gammes, du plus sombre au plus clair.
// Les ombres tirent vers le bleu-violet, les lumières vers le jaune.
module.exports = {
  encre:     ['#1a1628', '#2e2a46', '#4a4a6a', '#6e7292', '#9aa0b8', '#c2cad8', '#e4eaee', '#fcfcf4'],
  herbe:     ['#1c4440', '#2a6a46', '#439150', '#6ab658', '#9ad068', '#d2ea90'],
  feuillage: ['#12303a', '#1c4c4a', '#2a6c5a', '#48906e', '#80b892'],
  terre:     ['#3a2032', '#5e363a', '#885440', '#b07e52', '#d4a874', '#eed2a2'],
  sable:     ['#c0925a', '#e0bc78', '#f4dca2', '#fcf2d0'],
  roche:     ['#4a2232', '#7a3638', '#aa5440', '#d07e54', '#eaae80'],
  pierre:    ['#2c3252', '#4c5676', '#707e9a', '#9caabe', '#ccd8e0'],
  eau:       ['#1c2c66', '#24529c', '#3482ca', '#4eb2e2', '#8cdaec', '#d0f4f4'],
  rouge:     ['#6c1c3c', '#aa2c42', '#de4c46', '#f4846a'],
  feu:       ['#b0441e', '#ec7a30', '#f8b242', '#fce87c'],
  violet:    ['#2e1e52', '#523484', '#7e52b6', '#ae84de', '#dec0f4'],
  chair:     ['#6e3c40', '#b0705a', '#dea27e', '#f8d2ae', '#ee86a6', '#fcc6ce'],
};
if (require.main === module) { const v = Object.values(module.exports).flat(); console.log(v.length, new Set(v).size); }
