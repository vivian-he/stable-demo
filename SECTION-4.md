## 4. The STABLE smart contract on Arbitrum

Which version of the invoice did the reviewer approve? We built StableEvidence to answer that question. In our demo, an importer submits a fictional $25,000 medicine invoice. A reviewer checks the shipping documents, the parties involved and the authorization for the payment route.

The dashboard combines the invoice details with a random value to generate a digital fingerprint, or hash. Only the designated reviewer’s wallet can register that hash and record an approval or rejection. The contract timestamps both entries and prevents anyone from changing the decision. If someone later changes the invoice amount, a bank with the original random value can recalculate the hash and see that it no longer matches the record. The documents stay off-chain.

We tested both approval and rejection on a local blockchain. The demo simulates compliance checks and payment. The contract records the reviewer’s decision but cannot verify the documents or move funds.

Deployment to Arbitrum Sepolia remains pending, so there is no Arbiscan link yet.
