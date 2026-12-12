import { MeshTxBuilder } from '@meshsdk/core'

export async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sha256Bytes(buf: ArrayBuffer): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Writes `hash` into structured CIP-20 transaction metadata on Cardano Preprod and returns the tx hash. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function anchorHash(wallet: any, label: string, hash: string): Promise<string> {
  const utxos = await wallet.getUtxosMesh()
  if (!utxos || utxos.length === 0) {
    throw new Error('Your Cardano Preprod wallet has 0 tADA (no UTxOs). Get free tADA from the Cardano Testnet Faucet first.')
  }
  const changeAddress = await wallet.getChangeAddressBech32()
  const unsignedTx = await new MeshTxBuilder()
    .txOut(changeAddress, [{ unit: 'lovelace', quantity: '1000000' }])
    .metadataValue(674, {
      msg: ['UniFundTrace', label, hash],
      app: 'UniFundTrace',
      event: label,
      proofHash: hash,
      timestamp: new Date().toISOString(),
    })
    .changeAddress(changeAddress)
    .selectUtxosFrom(utxos)
    .complete()
  const signedTx = await wallet.signTxReturnFullTx(unsignedTx)
  return wallet.submitTx(signedTx)
}
