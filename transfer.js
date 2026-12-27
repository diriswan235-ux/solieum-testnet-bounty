// Solieum testnet transfers (Task 1)
// RPC: https://rpc.testnet.solieum.com/solana (chain id 6666)
// Faucet: https://faucet.solieum.com/testnet/ (0.1 SOL/day)
// Usage: node transfer.js [recipientPubkey] [solAmount]
// Wallet: fresh keypair saved to wallet.json (testnet only, no value). Never reuse on mainnet.
const fs = require('fs');
const { Connection, Keypair, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL, sendAndConfirmTransaction } = require('@solana/web3.js');

const RPC = 'https://rpc.testnet.solieum.com/solana';
const WALLET_FILE = 'wallet.json';

function loadOrCreateWallet() {
  if (fs.existsSync(WALLET_FILE)) {
    return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(fs.readFileSync(WALLET_FILE, 'utf8'))));
  }
  const kp = Keypair.generate();
  fs.writeFileSync(WALLET_FILE, JSON.stringify(Array.from(kp.secretKey)), { mode: 0o600 });
  console.log('Created fresh testnet wallet:', kp.publicKey.toBase58());
  console.log('Fund it at https://faucet.solieum.com/testnet/ then run again.');
  return kp;
}


async function sendAndPoll(conn, tx, signers) {
  const sig = await conn.sendTransaction(tx, signers);
  for (let i = 0; i < 30; i++) {
    const st = (await conn.getSignatureStatuses([sig])).value[0];
    if (st && (st.confirmationStatus === 'confirmed' || st.confirmationStatus === 'finalized' || st.err)) {
      if (st.err) throw new Error('tx failed: ' + JSON.stringify(st.err));
      return sig;
    }
    await new Promise(r => setTimeout(r, 2000));
  }
  return sig; // submitted; status may lag on this endpoint
}

async function main() {
  // "processed" commitment per bounty quick-start: "confirmed" reads can error right after a tx.
  const conn = new Connection(RPC, 'processed');
  const payer = loadOrCreateWallet();
  const recipient = process.argv[2] ? new PublicKey(process.argv[2]) : Keypair.generate().publicKey;
  const sol = parseFloat(process.argv[3] || '0.001');
  if (!(sol > 0)) throw new Error('amount must be > 0');

  console.log('Payer:', payer.publicKey.toBase58());
  console.log('Recipient:', recipient.toBase58());
  const balBefore = await conn.getBalance(payer.publicKey);
  console.log('Balance before (lamports):', balBefore);
  if (balBefore < sol * LAMPORTS_PER_SOL + 5000) {
    console.log('Not enough test SOL. Get some: https://faucet.solieum.com/testnet/');
    return;
  }

  // 1) A transfer that should succeed
  const tx = new Transaction().add(SystemProgram.transfer({
    fromPubkey: payer.publicKey, toPubkey: recipient, lamports: Math.round(sol * LAMPORTS_PER_SOL),
  }));
  const sig = await sendAndPoll(conn, tx, [payer]);
  console.log('Transfer signature:', sig);
  console.log('Explorer: https://explorer.testnet.solieum.com/tx/' + sig);

  // 2) Read the result back (getTransaction/getBlock unavailable on this endpoint)
  const status = await conn.getSignatureStatuses([sig]);
  console.log('Signature status:', JSON.stringify(status.value[0]));
  console.log('Recipient balance (lamports):', await conn.getBalance(recipient));
  console.log('Payer balance after (lamports):', await conn.getBalance(payer.publicKey));

  // 3) A transaction that should fail: transfer far more than the balance.
  // Solieum refuses it at submission with the program error and charges nothing.
  console.log('\nSending a transaction that should fail (amount > balance)...');
  try {
    const bad = new Transaction().add(SystemProgram.transfer({
      fromPubkey: payer.publicKey, toPubkey: recipient, lamports: balBefore + LAMPORTS_PER_SOL,
    }));
    const badSig = await sendAndPoll(conn, bad, [payer]);
    console.log('Unexpected: failing tx was accepted:', badSig);
  } catch (e) {
    console.log('Refused as expected. Error returned by Solieum:');
    console.log(e.message);
    if (e.logs) console.log('Logs:', e.logs);
  }
  console.log('Payer balance after failed tx (should be unchanged):', await conn.getBalance(payer.publicKey));
}

main().catch((e) => { console.error('Fatal:', e.message); process.exit(1); });
