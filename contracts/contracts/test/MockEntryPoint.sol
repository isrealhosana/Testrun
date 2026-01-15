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
}
