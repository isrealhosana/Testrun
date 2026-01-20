// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title IZkIdentity
 * @dev Interface for zkSync identity verification
 * @notice This interface defines methods for verifying zkSync-based identity credentials
 */
interface IZkIdentity {
    /**
     * @dev Verifies a zkSync identity credential
     * @param credentialHash Hash of the identity credential
     * @param proof Zero-knowledge proof of identity
     * @param publicInputs Public inputs for proof verification
     * @return bool True if the credential is valid
     */
    function verifyIdentityCredential(
        bytes32 credentialHash,
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external view returns (bool);

    /**
     * @dev Links an identity to an account
     * @param account Address of the smart account
     * @param identityCommitment Commitment to the user's identity
     * @param proof Zero-knowledge proof of identity ownership
     */
    function linkIdentity(
        address account,
        bytes32 identityCommitment,
        bytes calldata proof
    ) external;

    /**
     * @dev Revokes an identity link
     * @param account Address of the smart account
     * @param identityCommitment Identity commitment to revoke
     */
    function revokeIdentity(
        address account,
        bytes32 identityCommitment
    ) external;

    /**
     * @dev Checks if an identity is linked to an account
     * @param account Address of the smart account
     * @param identityCommitment Identity commitment to check
     * @return bool True if the identity is linked
     */
    function isIdentityLinked(
        address account,
        bytes32 identityCommitment
    ) external view returns (bool);

    /**
     * @dev Event emitted when an identity is linked
     */
    event IdentityLinked(
        address indexed account,
        bytes32 indexed identityCommitment,
        uint256 timestamp
    );

    /**
     * @dev Event emitted when an identity is revoked
     */
    event IdentityRevoked(
        address indexed account,
        bytes32 indexed identityCommitment,
        uint256 timestamp
    );
}
