// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @notice Classroom evidence registry; not a payment rail or legal authorization.
/// @dev Stores opaque commitments only. Cannot receive or transfer funds.
contract StableEvidence {
    enum Status { Unregistered, Pending, Approved, Rejected }
    struct Record {
        bytes32 invoiceDigest;
        bytes32 reviewDigest;
        uint64 registeredAt;
        uint64 reviewedAt;
        Status status;
    }
    address public immutable reviewer;
    mapping(bytes32 => Record) public records;

    event Registered(bytes32 indexed recordId, bytes32 invoiceDigest);
    event Reviewed(bytes32 indexed recordId, bytes32 reviewDigest, Status status);

    error Unauthorized();
    error InvalidDigest();
    error AlreadyRegistered();
    error NotPending();

    constructor() { reviewer = msg.sender; }

    modifier onlyReviewer() {
        if (msg.sender != reviewer) revert Unauthorized();
        _;
    }

    function register(bytes32 recordId, bytes32 invoiceDigest) external onlyReviewer {
        if (recordId == bytes32(0) || invoiceDigest == bytes32(0)) revert InvalidDigest();
        if (records[recordId].status != Status.Unregistered) revert AlreadyRegistered();
        records[recordId] = Record(invoiceDigest, bytes32(0), uint64(block.timestamp), 0, Status.Pending);
        emit Registered(recordId, invoiceDigest);
    }

    function review(bytes32 recordId, bytes32 reviewDigest, bool approved) external onlyReviewer {
        if (reviewDigest == bytes32(0)) revert InvalidDigest();
        Record storage entry = records[recordId];
        if (entry.status != Status.Pending) revert NotPending();
        entry.reviewDigest = reviewDigest;
        entry.reviewedAt = uint64(block.timestamp);
        entry.status = approved ? Status.Approved : Status.Rejected;
        emit Reviewed(recordId, reviewDigest, entry.status);
    }
}
