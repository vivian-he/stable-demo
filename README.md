# STABLE — Settlement Console

Columbia Business School, Blockchain and Cryptocurrencies, December 2026.

A classroom demonstration for an authorized-medicine-trade proposal. All organizations, evidence and amounts are fictional. The application is not a financial service, compliance determination, payment rail or stablecoin issuer.

[Open the demo](https://stable-medicine-demo.vyang44.chatgpt.site/) · [Watch the 32-second walkthrough](./STABLE-walkthrough.mp4)

## Demo

Open the hosted dashboard or serve `dist/` locally. The three roles share one sample transaction:

1. Importer submits the sample invoice.
2. Reviewer checks the three simulated evidence categories, then approves or rejects.
3. Pharma receivables displays the simulated settlement outcome and audit trail.
4. The registry panel optionally deploys or connects to StableEvidence on **Arbitrum Sepolia**. With test ETH, connect a wallet, deploy, record the invoice hash, then record the review decision. Links to Arbiscan are shown after confirmation.

No real money or tokens are held or moved. The contract is deliberately nonpayable and only stores evidence commitments and status. The app does not determine sanctions eligibility.

## Contract

`contracts/StableEvidence.sol` contains a small Solidity registry. The deployer is the sole simulated reviewer. It can register a nonzero record ID and invoice digest once, and then record one immutable approval or rejection with a review digest. The contract emits events and saves timestamps. The UI checks are illustrative, not verified on-chain facts. The public-chain records contain opaque salted hashes of synthetic data, not invoice documents.

### Build and local tests

```sh
npm ci
npm test
npm run build
```

The tests deploy to an isolated local EVM using Ganache, prove the approval and rejection flows, and check that unauthorized writes, repeated decisions, invalid digests and native-token payments are rejected. Browser-based deployment is a separate step.

### Testnet deployment

On a desktop wallet-enabled browser, use the dashboard's **On-chain registry** panel:
- Connect MetaMask; select Arbitrum Sepolia (chain ID 421614).
- Obtain test ETH from a faucet if necessary.
- Deploy the evidence registry and confirm the wallet transaction.
- Record the sample invoice; complete the simulated review; record the review decision.
- Copy the confirmed registry and transaction links for the paper.

Alternatively use Remix with the Solidity file (compiler 0.8.30, Paris EVM, optimizer 200 runs). Deploy with MetaMask on Arbitrum Sepolia. Paste the contract address into the dashboard to read and write via the same reviewer wallet. Arbiscan source verification is optional unless the instructor requires it. Do not enter a recovery phrase or private key into any app.

## Submission status

Source and local tests: complete. Public testnet deployment and testnet transaction links: pending wallet approval and test ETH. No claim of a completed public deployment is made until confirmed on Arbiscan.

## Review the demo without a wallet

Open dist/index.html, submit the sample, open the reviewer view, check all three boxes, and approve. View evidence shows the commitments. Pharma receivables shows the simulated outcome. Reset to try a rejection. Contract test displays two real receipts from a separate local Ganache test run saved in src/run.json. These are not Arbiscan receipts. To regenerate them run EXPORT_RUN=1 npm test followed by npm run build.

The signer is deliberately limited to one demo reviewer. The three screens represent perspectives on a single browser session. Only the registry buttons write to a blockchain. The UI has no production identity validation. An invoice commitment is computed over the fictional invoice fields and a randomly generated nonce. A review commitment covers the record identifier, checklist and decision. Anyone with the relevant inputs can check a digest. The record alone does not establish whether the underlying claims are true.

Bundled Inter and Lucide license notices are in licenses/.
