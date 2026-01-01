

import { init as singleInit } from './utils/single.js'

singleInit({
  in: './test.vue',
  out: './output.xlsx',
  topNode: 'template',
})

import { init as copyInit } from './utils/copy.js'

// copyInit({
//   in: './src',
//   out: './output_copy',
//   topNode: 'template',
// })