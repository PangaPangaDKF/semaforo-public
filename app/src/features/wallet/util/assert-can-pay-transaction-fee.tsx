import type { Lamports } from '@solana/kit'
import { getTranslations } from '@/i18n'

export function assertCanPayTransactionFee({ balance, fee }: { balance: Lamports; fee: Lamports | null }) {
  if (fee === null) {
    throw new Error(getTranslations().wallet.feeUnknown)
  }
  if (balance < fee) {
    throw new Error(getTranslations().wallet.feeNotEnough)
  }
}
