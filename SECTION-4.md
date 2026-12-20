## 4. On-Chain Component (Arbitrum): Evidence Registry

The STABLE classroom prototype demonstrates the audit and verification layer of the proposed settlement business. It includes a Solidity contract, StableEvidence, alongside a browser dashboard with importer, compliance reviewer and pharmaceutical receivables views. The contract registers opaque, salted commitments to fictional invoice evidence and records a single approval or rejection, a review commitment and timestamps. Only the designated reviewer wallet can write the records; events and public read methods enable third parties to independently inspect the recorded history. It rejects duplicate registrations and repeated review decisions.

Blockchain is useful here as a shared, independently inspectable record across organizations, rather than a replacement for off-chain due diligence. The prototype simulates the compliance oracle, banking participation and financial settlement; it does not determine legal eligibility, mint stablecoins, hold funds, transfer tokens or perform real settlement. In the proposed production business these would require authorized regulated counterparties, validated controls, formal legal review and separately implemented settlement infrastructure.

Local EVM tests cover registration, approval, rejection, unauthorized callers, duplicate records, invalid digests, finality of review and rejection of native-token payments.

Deployment network: Arbitrum Sepolia (subject to course acceptance).
Contract address and Arbiscan link: pending wallet deployment.
Code repository: pending GitHub publication.

Suggested correction for sections 3.2 and 3.4: separate the proposed issuer and payment functionality from the STABLE evidence registry. The registry attests to decisions, but does not control a third-party issuer's minting, token transfers, freezes or redemption.
