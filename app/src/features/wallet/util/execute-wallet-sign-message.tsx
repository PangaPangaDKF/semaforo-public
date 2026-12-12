import { getBase64Decoder } from '@solana/kit'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { getTranslations } from '@/i18n'

export async function executeWalletSignMessage({
  text,
  signMessages,
}: {
  text: string
  signMessages: ReturnType<typeof useMobileWallet>['signMessages']
}) {
  const signedPayload = await signMessages(new TextEncoder().encode(text))

  if (!signedPayload) {
    throw new Error(getTranslations().wallet.noSignature)
  }

  return getBase64Decoder().decode(signedPayload)
}
