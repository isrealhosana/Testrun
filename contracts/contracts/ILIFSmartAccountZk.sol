// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "./ILIFSmartAccount.sol";
import "./interfaces/IZkIdentity.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

/**
 * @title ILIFSmartAccountZk
 * @dev Extended ILIF Smart Account with zkSync identity integration
 * @notice This contract adds zkSync-specific features including zero-knowledge identity verification
 */
contract ILIFSmartAccountZk is ILIFSmartAccount {
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;
    
    // zkSync identity registry
    IZkIdentity public immutable zkIdentityRegistry;
    
    // Mapping to store linked identity commitments
    mapping(bytes32 => bool) public linkedIdentities;
    
    // Intent nonce for replay protection
    mapping(bytes32 => bool) public executedIntents;
    
    event IdentityVerified(bytes32 indexed identityCommitment, address indexed account);
    event IntentWithIdentity(bytes32 indexed intentHash, bytes32 indexed identityCommitment);
    
    modifier onlyWithValidIdentity(bytes32 identityCommitment) {
        require(
            zkIdentityRegistry.isIdentityLinked(address(this), identityCommitment),
            "ILIFZk: Identity not linked"
        );
        _;
    }
    
    constructor(
        IEntryPoint anEntryPoint,
        address anOwner,
        IZkIdentity _zkIdentityRegistry
    ) ILIFSmartAccount(anEntryPoint, anOwner) {
        zkIdentityRegistry = _zkIdentityRegistry;
    }
    
    /**
     * @dev Links a zkSync identity to this account
     * @param identityCommitment The identity commitment from zkSync
     * @param proof Zero-knowledge proof of identity ownership
     */
    function linkZkIdentity(
        bytes32 identityCommitment,
        bytes calldata proof
    ) external onlyOwner {
        zkIdentityRegistry.linkIdentity(address(this), identityCommitment, proof);
        linkedIdentities[identityCommitment] = true;
        emit IdentityVerified(identityCommitment, address(this));
    }
    
    /**
     * @dev Revokes a linked zkSync identity
     * @param identityCommitment The identity commitment to revoke
     */
    function revokeZkIdentity(bytes32 identityCommitment) external onlyOwner {
        require(linkedIdentities[identityCommitment], "ILIFZk: Identity not linked to this account");
        zkIdentityRegistry.revokeIdentity(address(this), identityCommitment);
        linkedIdentities[identityCommitment] = false;
    }
    
    /**
     * @dev Executes intent with zkSync identity verification
     * @param to Target address
     * @param value ETH value
     * @param data Call data
     * @param intentSignature Signature of the intent
     * @param intentExpiration Expiration timestamp
     * @param identityCommitment zkSync identity commitment
     * @param identityProof Zero-knowledge proof of identity
     * @param nonce Intent nonce for replay protection
     */
    function executeWithZkIdentity(
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes calldata identityProof,
        bytes32 nonce
    ) external nonReentrant onlyWithValidIdentity(identityCommitment) {
        _requireFromEntryPoint();
        
        // Construct intent hash with nonce for replay protection
        bytes32 intentHash = keccak256(
            abi.encode(
                to,
                value,
                keccak256(data),
                intentExpiration,
                identityCommitment,
                nonce
            )
        );
        
        // Prevent replay attacks
        require(!executedIntents[intentHash], "ILIFZk: Intent already executed");
        
        // Validate expiration
        require(block.timestamp <= intentExpiration, "ILIFZk: Intent expired");
        
        // Verify identity credential
        bytes32[] memory publicInputs = new bytes32[](2);
        publicInputs[0] = identityCommitment;
        publicInputs[1] = bytes32(uint256(uint160(address(this))));
        
        require(
            zkIdentityRegistry.verifyIdentityCredential(
                identityCommitment,
                identityProof,
                publicInputs
            ),
            "ILIFZk: Invalid identity proof"
        );
        
        // Validate intent signature with malleability protection
        bytes32 ethSignedIntentHash = intentHash.toEthSignedMessageHash();
        (address recovered, ECDSA.RecoverError error, ) = ECDSA.tryRecover(
            ethSignedIntentHash,
            intentSignature
        );
        require(error == ECDSA.RecoverError.NoError, "ILIFZk: Invalid signature format");
        require(recovered == owner, "ILIFZk: Invalid intent signature");
        
        // Mark intent as executed
        executedIntents[intentHash] = true;
        
        // Execute transaction
        (bool success, bytes memory result) = to.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(result, 32), mload(result))
            }
        }
        
        emit IntentWithIdentity(intentHash, identityCommitment);
        emit IntentExecuted(intentHash);
    }
    
    /**
     * @dev Batch execution with zkSync identity
     * @param targets Array of target addresses
     * @param values Array of ETH values
     * @param dataArray Array of call data
     * @param intentSignature Signature of the batch intent
     * @param intentExpiration Expiration timestamp
     * @param identityCommitment zkSync identity commitment
     * @param nonce Intent nonce
     */
    function batchExecuteWithZkIdentity(
        address[] calldata targets,
        uint256[] calldata values,
        bytes[] calldata dataArray,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes32 nonce
    ) external nonReentrant onlyWithValidIdentity(identityCommitment) {
        _requireFromEntryPoint();
        
        // Batch size limit to prevent DoS
        uint256 constant MAX_BATCH_SIZE = 10;
        require(targets.length > 0, "ILIFZk: Empty batch");
        require(targets.length <= MAX_BATCH_SIZE, "ILIFZk: Batch too large");
        
        require(
            targets.length == values.length && values.length == dataArray.length,
            "ILIFZk: Array length mismatch"
        );
        
        // Hash all call data
        bytes32[] memory dataHashes = new bytes32[](dataArray.length);
        for (uint256 i = 0; i < dataArray.length; i++) {
            dataHashes[i] = keccak256(dataArray[i]);
        }
        
        // Construct batch intent hash
        bytes32 intentHash = keccak256(
            abi.encode(
                targets,
                values,
                dataHashes,
                intentExpiration,
                identityCommitment,
                nonce
            )
        );
        
        require(!executedIntents[intentHash], "ILIFZk: Intent already executed");
        require(block.timestamp <= intentExpiration, "ILIFZk: Intent expired");
        
        // Validate signature with malleability protection
        bytes32 ethSignedIntentHash = intentHash.toEthSignedMessageHash();
        (address recovered, ECDSA.RecoverError error, ) = ECDSA.tryRecover(
            ethSignedIntentHash,
            intentSignature
        );
        require(error == ECDSA.RecoverError.NoError, "ILIFZk: Invalid signature format");
        require(recovered == owner, "ILIFZk: Invalid intent signature");
        
        executedIntents[intentHash] = true;
        
        // Execute all transactions
        for (uint256 i = 0; i < targets.length; i++) {
            (bool success, bytes memory result) = targets[i].call{value: values[i]}(dataArray[i]);
            if (!success) {
                assembly {
                    revert(add(result, 32), mload(result))
                }
            }
        }
        
        emit IntentWithIdentity(intentHash, identityCommitment);
        emit IntentExecuted(intentHash);
    }
}
