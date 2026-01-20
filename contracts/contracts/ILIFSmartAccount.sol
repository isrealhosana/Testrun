// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@account-abstraction/contracts/core/BaseAccount.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

import "@account-abstraction/contracts/interfaces/IEntryPoint.sol";

import "@account-abstraction/contracts/interfaces/PackedUserOperation.sol";

contract ILIFSmartAccount is BaseAccount, ReentrancyGuard {
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    uint256 constant SIG_VALIDATION_FAILED = 1;

    IEntryPoint private immutable _entryPoint;
    address public owner;
    
    // Replay protection: track executed intents
    mapping(bytes32 => bool) public executedIntents;

    event IntentExecuted(bytes32 indexed intentHash);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }
    
    modifier onlyOwnerOrEntryPoint() {
        require(
            msg.sender == owner || msg.sender == address(entryPoint()),
            "Unauthorized caller"
        );
        _;
    }

    constructor(IEntryPoint anEntryPoint, address anOwner) {
        _entryPoint = anEntryPoint;
        owner = anOwner;
    }

    function entryPoint() public view override returns (IEntryPoint) {
        return _entryPoint;
    }

    function _validateSignature(PackedUserOperation calldata userOp, bytes32 userOpHash)
    internal virtual override returns (uint256 validationData) {
        bytes32 hash = userOpHash.toEthSignedMessageHash();
        if (owner != hash.recover(userOp.signature)) {
            return SIG_VALIDATION_FAILED;
        }
        return 0;
    }
    
    /**
     * @dev Transfer ownership to a new address
     * @param newOwner The address of the new owner
     */
    function transferOwnership(address newOwner) external onlyOwner {
        require(newOwner != address(0), "New owner is zero address");
        address oldOwner = owner;
        owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }

    // ------------------------------------------------------------------------
    // ILIF Core Logic
    // ------------------------------------------------------------------------
    
    // Expiration time constraints
    uint256 constant MIN_EXPIRATION_DELAY = 1 minutes;
    uint256 constant MAX_EXPIRATION_DELAY = 30 days;

    /**
     * @dev Executes a transaction only if it matches a signed Intent Manifest.
     * @param to Target address
     * @param value ETH value
     * @param data Call data
     * @param intentSignature Signature of the Intent hash by the owner
     * @param intentExpiration Timestamp when the intent expires
     */
    function executeWithIntent(
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration
    ) external nonReentrant onlyOwnerOrEntryPoint {
        _requireFromEntryPoint(); // Ensures this is called via 4337 EntryPoint

        // 1. Construct the Action Hash (what is actually happening)
        bytes32 intentHash = keccak256(abi.encode(to, value, keccak256(data), intentExpiration));
        
        // 2. Prevent replay attacks
        require(!executedIntents[intentHash], "ILIF: Intent already executed");

        // 3. Validate Expiration with time windows
        require(
            intentExpiration >= block.timestamp + MIN_EXPIRATION_DELAY,
            "ILIF: Expiration too soon"
        );
        require(
            intentExpiration <= block.timestamp + MAX_EXPIRATION_DELAY,
            "ILIF: Expiration too far"
        );
        require(block.timestamp <= intentExpiration, "ILIF: Intent expired");

        // 4. Validate Intent Signature with malleability protection
        bytes32 ethSignedIntentHash = intentHash.toEthSignedMessageHash();
        (address recovered, ECDSA.RecoverError error, ) = ECDSA.tryRecover(
            ethSignedIntentHash,
            intentSignature
        );
        require(error == ECDSA.RecoverError.NoError, "ILIF: Invalid signature format");
        require(recovered == owner, "ILIF: Invalid intent signature");
        
        // 5. Mark intent as executed BEFORE external call (CEI pattern)
        executedIntents[intentHash] = true;

        // 6. Execute
        (bool success, bytes memory result) = to.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(result, 32), mload(result))
            }
        }
        
        emit IntentExecuted(intentHash);
    }

    // Allow receiving ETH
    receive() external payable {}
}
