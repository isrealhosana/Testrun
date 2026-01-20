// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./interfaces/IZkIdentity.sol";

/**
 * @title MockZkIdentityRegistry
 * @dev Mock implementation of zkSync identity registry for testing
 * @notice This is a simplified implementation for development and testing purposes
 */
contract MockZkIdentityRegistry is IZkIdentity {
    
    mapping(address => mapping(bytes32 => bool)) private accountIdentities;
    mapping(bytes32 => address) private identityOwners;
    
    /**
     * @dev Verifies a zkSync identity credential (mock implementation)
     * @notice In production, this would verify actual zero-knowledge proofs
     */
    function verifyIdentityCredential(
        bytes32 credentialHash,
        bytes calldata proof,
        bytes32[] calldata publicInputs
    ) external pure override returns (bool) {
        // Mock verification - in production this would verify ZK proofs
        // For testing, we accept any proof that's not empty
        return proof.length > 0 && credentialHash != bytes32(0);
    }
    
    /**
     * @dev Links an identity to an account
     */
    function linkIdentity(
        address account,
        bytes32 identityCommitment,
        bytes calldata proof
    ) external override {
        require(proof.length > 0, "MockZkIdentity: Invalid proof");
        require(identityCommitment != bytes32(0), "MockZkIdentity: Invalid commitment");
        require(!accountIdentities[account][identityCommitment], "MockZkIdentity: Already linked");
        
        accountIdentities[account][identityCommitment] = true;
        identityOwners[identityCommitment] = account;
        
        emit IdentityLinked(account, identityCommitment, block.timestamp);
    }
    
    /**
     * @dev Revokes an identity link
     */
    function revokeIdentity(
        address account,
        bytes32 identityCommitment
    ) external override {
        require(accountIdentities[account][identityCommitment], "MockZkIdentity: Not linked");
        
        accountIdentities[account][identityCommitment] = false;
        delete identityOwners[identityCommitment];
        
        emit IdentityRevoked(account, identityCommitment, block.timestamp);
    }
    
    /**
     * @dev Checks if an identity is linked to an account
     */
    function isIdentityLinked(
        address account,
        bytes32 identityCommitment
    ) external view override returns (bool) {
        return accountIdentities[account][identityCommitment];
    }
    
    /**
     * @dev Gets the account owner of an identity
     */
    function getIdentityOwner(bytes32 identityCommitment) external view returns (address) {
        return identityOwners[identityCommitment];
    }
}
