# Langkah submit (buat user, copy-paste ready)

Deadline: submit 5–25 Jan 2027, winner 1 Feb 2027. Prize $300 total USDC Solana.

1. Bikin akun DoraHacks sendiri, buka https://dorahacks.io/hackathon/solieum-testnet-bounty/detail
2. Fund wallet testnet: buka https://faucet.solieum.com/testnet/ masukin alamat
   J7Rcyu3S5ZRYnxG9siNZRmPjRCwLVWeGTZCEz7ZfqUwT (wallet.json di folder ini, testnet doang, jangan dipakai mainnet, jangan dishare)
3. Jalanin: `cd ~/workspace/solieum && node transfer.js` — screenshot/record outputnya
   (transfer sukses + tx gagal ditolak + balance kebaca).
4. Cradle Studio https://cradle.solvelang.com/ :
   - paste contracts/piggy_bank.cradle -> Build -> test transactions -> screenshot
   - Files -> Vulnerable samples -> vault.cradle -> Fork to edit -> terapin fix dari
     contracts/vault_fixed.cradle -> compile sampe warning USVE hilang -> screenshot
5. Rekam video ~2 menit: transfer.js jalan, build piggy bank, vault sebelum/sesudah fix.
6. Repo publik: https://github.com/diriswan235-ux/solieum-testnet-bounty
   (wallet.json + node_modules JANGAN ikut, udah di .gitignore; tracked files terverifikasi bersih 2026-12-27).
7. Submit di DoraHacks: link repo publik + video + WRITEUP.md.
8. Repo tetap publik sampe winner dibayar. Wallet payout USDC Solana siapin pas menang
   (mungkin diminta konfirmasi identitas).

Catatan risiko: rules melarang AI-generated work, bisa diskualifikasi — keputusan user.

## Bukti jalan (2026-12-27)
- Faucet 0.1 SOL: https://explorer.testnet.solieum.com/tx/3QoCvmVNPDtq6nBS7ohRwk9zVRmMdKU7YiEL2Fgk6TBtzLJbNopuGTgHiyHrPhaqnMJVYopomfQK6UZdDny26pFZ
- Transfer 0.001 SOL sukses (confirmed, slot 1174): https://explorer.testnet.solieum.com/tx/cn9imdrmta1uXzUVnuEkxJ3rxk8iq21W5duMXcjgg9sG8JHSccttSgz9npFwwzQLK3fS7nXzUSfHXY1m544gAxe
- Tx over-balance ditolak simulation (insufficient lamports), balance ga berubah.
- Catatan: sendAndConfirmTransaction (websocket) nyangkut di proxy; script pakai send + polling getSignatureStatuses.
