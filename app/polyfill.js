// polyfill.js
import { install } from 'react-native-quick-crypto'

import { reportError } from './src/features/core/data-access/error-tracking'

try {
  install()
} catch (error) {
  reportError(error)
}
