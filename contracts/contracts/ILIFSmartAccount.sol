// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@account-abstraction/contracts/core/BaseAccount.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
import "@openzeppelin/contracts/utils/cryptography/MessageHashUtils.sol";

import "@account-abstraction/contracts/interfaces/IEntryPoint.sol";

import "@account-abstraction/contracts/interfaces/PackedUserOperation.sol";

contract ILIFSmartAccount is BaseAccount {
    using ECDSA for bytes32;
    using MessageHashUtils for bytes32;

    uint256 constant SIG_VALIDATION_FAILED = 1;

    IEntryPoint private immutable _entryPoint;
    address public owner;

    event IntentExecuted(bytes32 indexed intentHash);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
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

    // ------------------------------------------------------------------------
    // ILIF Core Logic
    // ------------------------------------------------------------------------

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
    ) external {
        _requireFromEntryPoint(); // Ensures this is called via 4337 EntryPoint

        // 1. Construct the Action Hash (what is actually happening)
        // In a full version, we would parse a JSON-LD hash or structured data.
        // For MVP, Intent = Hash(to, value, data, expiration)
        bytes32 intentHash = keccak256(abi.encode(to, value, keccak256(data), intentExpiration));

        // 2. Validate Expiration
        require(block.timestamp <= intentExpiration, "ILIF: Intent expired");

        // 3. Validate Intent Signature
        // The owner must have signed strictly this intent hash.
        bytes32 ethSignedIntentHash = intentHash.toEthSignedMessageHash();
        require(owner == ethSignedIntentHash.recover(intentSignature), "ILIF: Invalid intent signature");

        // 4. Execute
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
