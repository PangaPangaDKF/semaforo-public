import { getAddMemoInstruction } from '@solana-program/memo'
import {
  address,
  appendTransactionMessageInstructions,
  assertIsSignature,
  assertIsTransactionMessageWithSingleSendingSigner,
  createSolanaRpc,
  createTransactionMessage,
  getBase58Decoder,
  getBase64Encoder,
  getCompiledTransactionMessageDecoder,
  getTransactionDecoder,
  pipe,
  setTransactionMessageFeePayerSigner,
  setTransactionMessageLifetimeUsingBlockhash,
  signAndSendTransactionMessageWithSigners,
  type Address,
  type Instruction,
} from '@solana/kit'
import type { SolanaClusterId, useMobileWallet } from '@wallet-ui/react-native-kit'

import type { SolanaClient } from '@/features/cluster/data-access/create-solana-client'
import { updateRulesState, type SemaforoRulesState } from '@/features/semaforo/data-access/semaforo-store'
import { extractParsedMintDecimals, isValidSolanaAddress } from '@/features/semaforo/util/formatters'
import { buildRulesMemo } from '@/features/semaforo/util/memo'
import { mainnetRpc } from '@/features/wallet/data-access/mainnet-rpc'
import { getTranslations } from '@/i18n'

export type MobileWalletHook = ReturnType<typeof useMobileWallet>

export function isMainnetChain(chain: string | null | undefined): boolean {
  if (!chain) return false
  const normalized = chain.trim().toLowerCase()
  return (
    normalized === 'solana:mainnet' ||
    normalized === 'solana:mainnet-beta' ||
    normalized === 'mainnet' ||
    normalized === 'mainnet-beta'
  )
}

export function isWalletCanceledError(error: unknown): boolean {
  const code = error !== null && typeof error === 'object' && 'code' in error ? String(error.code) : ''
  const message =
    error instanceof Error
      ? error.message
      : error !== null && typeof error === 'object' && 'message' in error
        ? String(error.message)
        : typeof error === 'string'
          ? error
          : ''

  return (
    code === 'ERROR_ASSOCIATION_CANCELLED' ||
    code === 'Session not established: Local association cancelled by user' ||
    message.includes('CancellationException') ||
    message.includes('Local association cancelled by user') ||
    message.toLowerCase().includes('user rejected')
  )
}

export async function confirmSignature({
  client,
  lastValidBlockHeight,
  minCommitment = 'confirmed',
  signature,
}: {
  client: SolanaClient
  lastValidBlockHeight: bigint
  minCommitment?: 'confirmed' | 'finalized'
  signature: string
}): Promise<string> {
  assertIsSignature(signature)
  let expired = false

  for (let attempt = 0; attempt < 60; attempt += 1) {
    const {
      value: [status],
    } = await client.rpc.getSignatureStatuses([signature]).send()

    if (status?.err) {
      throw new Error(`${getTranslations().wallet.txFailedOnChain} (${JSON.stringify(status.err)})`)
    }
    if (minCommitment === 'finalized') {
      if (status?.confirmationStatus === 'finalized') {
        return signature
      }
    } else if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
      return signature
    }
    if (expired) {
      throw new Error(getTranslations().wallet.txExpired)
    }

    const currentHeight = await client.rpc.getBlockHeight({ commitment: minCommitment }).send()
    expired = currentHeight > lastValidBlockHeight
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  throw new Error(getTranslations().wallet.txTimeout)
}

export async function confirmSignatureByPolling({
  client,
  pollIntervalMs = 1_000,
  signature,
  timeoutMs = 60_000,
}: {
  client: SolanaClient
  pollIntervalMs?: number
  signature: string
  timeoutMs?: number
}): Promise<string> {
  assertIsSignature(signature)
  const deadline = Date.now() + timeoutMs

  while (Date.now() < deadline) {
    const {
      value: [status],
    } = await client.rpc.getSignatureStatuses([signature], { searchTransactionHistory: true }).send()

    if (status?.err) {
      throw new Error(`${getTranslations().wallet.txFailedOnChain} (${JSON.stringify(status.err)})`)
    }
    if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
      return signature
    }

    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      break
    }
    await new Promise((resolve) => setTimeout(resolve, Math.min(pollIntervalMs, remaining)))
  }

  throw new Error(getTranslations().wallet.txTimeout)
}

async function sendInstructionsWithMwa({
  accountAddress,
  client,
  getTransactionSigner,
  instructions,
  minCommitment = 'confirmed',
}: {
  accountAddress: Address
  client: SolanaClient
  getTransactionSigner: MobileWalletHook['getTransactionSigner']
  instructions: Instruction[]
  minCommitment?: 'confirmed' | 'finalized'
}): Promise<string> {
  const {
    context: { slot: minContextSlot },
    value: latestBlockhash,
  } = await client.rpc.getLatestBlockhash({ commitment: 'confirmed' }).send()

  const signer = getTransactionSigner(accountAddress, minContextSlot)
  const message = pipe(
    createTransactionMessage({ version: 0 }),
    (m) => setTransactionMessageFeePayerSigner(signer, m),
    (m) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, m),
    (m) => appendTransactionMessageInstructions(instructions, m),
  )

  assertIsTransactionMessageWithSingleSendingSigner(message)
  const signatureBytes = await signAndSendTransactionMessageWithSigners(message)
  const sig = getBase58Decoder().decode(signatureBytes)

  return confirmSignature({
    client,
    lastValidBlockHeight: latestBlockhash.lastValidBlockHeight,
    minCommitment,
    signature: sig,
  })
}

export async function saveRulesOnSolana({
  client,
  rules,
  wallet,
}: {
  client: SolanaClient
  rules: SemaforoRulesState
  wallet: MobileWalletHook
}): Promise<{ memo: string; signature: string }> {
  const acct = wallet.account ?? (await wallet.connect())

  const { memo } = await buildRulesMemo({
    alertRed: rules.alertRed,
    alertYellow: rules.alertYellow,
    customNumbers: rules.customNumbers,
    selectedProfile: rules.selectedProfile,
  })

  const signature = await sendInstructionsWithMwa({
    accountAddress: acct.address,
    client,
    getTransactionSigner: wallet.getTransactionSigner,
    instructions: [getAddMemoInstruction({ memo })],
  })

  updateRulesState({
    anchoredMemo: memo,
    anchoredTx: signature,
  })

  return { memo, signature }
}

export async function fetchMintDecimalsOnMainnet(mintAddress: string, customMainnetRpcUrl?: string): Promise<number> {
  const trimmed = mintAddress.trim()
  if (!isValidSolanaAddress(trimmed)) {
    throw new Error(getTranslations().wallet.invalidMint)
  }
  const customUrl = customMainnetRpcUrl?.trim()
  const rpc = customUrl && customUrl.length > 0 ? createSolanaRpc(customUrl) : mainnetRpc
  const { value } = await rpc.getAccountInfo(address(trimmed), { encoding: 'jsonParsed' }).send()
  const decimals = extractParsedMintDecimals(value)
  if (decimals === null) {
    throw new Error(getTranslations().wallet.decimalsFailed)
  }
  return decimals
}

export function decodeUnsignedTransactionFeePayer(txBase64: string): {
  feePayer: string
  transaction: ReturnType<ReturnType<typeof getTransactionDecoder>['decode']>
} {
  const wireBytes = getBase64Encoder().encode(txBase64)
  const transaction = getTransactionDecoder().decode(wireBytes)
  const compiledMessage = getCompiledTransactionMessageDecoder().decode(transaction.messageBytes)
  const feePayer = compiledMessage.staticAccounts[0]?.toString() ?? ''
  if (!feePayer) {
    throw new Error(getTranslations().wallet.noFeePayer)
  }
  return { feePayer, transaction }
}

export async function signAndSendUnsignedSwapTx({
  client,
  clusterId,
  timeoutMs = 60_000,
  txBase64,
  wallet,
}: {
  client: SolanaClient
  clusterId: SolanaClusterId
  timeoutMs?: number
  txBase64: string
  wallet: MobileWalletHook
}): Promise<string> {
  if (!isMainnetChain(clusterId) || !isMainnetChain(String(wallet.chain ?? ''))) {
    throw new Error(getTranslations().wallet.swapMainnetOnly)
  }

  const acct = wallet.account ?? (await wallet.connect())
  const connectedAddress = acct.address.toString()
  const { feePayer, transaction } = decodeUnsignedTransactionFeePayer(txBase64)
  if (feePayer !== connectedAddress) {
    throw new Error(
      getTranslations()
        .wallet.feePayerMismatch.replace('{pagador}', feePayer.slice(0, 6))
        .replace('{billetera}', connectedAddress.slice(0, 6)),
    )
  }

  const [sigBytes] = await wallet.signAndSendTransactions([transaction], 0n)
  const sig = getBase58Decoder().decode(sigBytes)

  return confirmSignatureByPolling({
    client,
    signature: sig,
    timeoutMs,
  })
}
