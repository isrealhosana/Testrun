// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IAccount {
    function executeWithIntent(
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration
    ) external;
}

interface IAccountZk {
    function executeWithZkIdentity(
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes calldata identityProof,
        bytes32 nonce
    ) external;

    function batchExecuteWithZkIdentity(
        address[] calldata targets,
        uint256[] calldata values,
        bytes[] calldata dataArray,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes32 nonce
    ) external;
}

contract MockEntryPoint {
    function depositTo(address) external payable {}
    function addStake(uint32) external payable {}
    
    function callExecute(
        address account,
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration
    ) external {
        IAccount(account).executeWithIntent(to, value, data, intentSignature, intentExpiration);
    }

    function callExecuteWithZkIdentity(
        address account,
        address to,
        uint256 value,
        bytes calldata data,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes calldata identityProof,
        bytes32 nonce
    ) external {
        IAccountZk(account).executeWithZkIdentity(
            to,
            value,
            data,
            intentSignature,
            intentExpiration,
            identityCommitment,
            identityProof,
            nonce
        );
    }

    function callBatchExecuteWithZkIdentity(
        address account,
        address[] calldata targets,
        uint256[] calldata values,
        bytes[] calldata dataArray,
        bytes calldata intentSignature,
        uint256 intentExpiration,
        bytes32 identityCommitment,
        bytes32 nonce
    ) external {
        IAccountZk(account).batchExecuteWithZkIdentity(
            targets,
            values,
            dataArray,
            intentSignature,
            intentExpiration,
            identityCommitment,
            nonce
        );
    }
}
