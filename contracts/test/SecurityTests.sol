// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "forge-std/Test.sol";
import "../contracts/ILIFSmartAccount.sol";
import "@account-abstraction/contracts/interfaces/IEntryPoint.sol";

/**
 * @title SecurityTests
 * @dev Comprehensive security tests for ILIF Smart Account
 */
contract SecurityTests is Test {
    ILIFSmartAccount public account;
    IEntryPoint public entryPoint;
    address public owner;
    address public attacker;
    
    function setUp() public {
        owner = address(0x1);
        attacker = address(0x2);
        
        // Deploy mock EntryPoint
        entryPoint = IEntryPoint(address(0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789));
        
        // Deploy smart account
        vm.prank(owner);
        account = new ILIFSmartAccount(entryPoint, owner);
        
        // Fund account
        vm.deal(address(account), 10 ether);
    }
    
    // =========================================================================
    // CRITICAL-1: Reentrancy Protection Tests
    // =========================================================================
    
    function testReentrancyAttackPrevented() public {
        // Create malicious contract
        MaliciousReentrancy malicious = new MaliciousReentrancy(address(account));
        
        // Prepare intent
        uint256 expiration = block.timestamp + 1 hours;
        bytes memory data = "";
        bytes32 intentHash = keccak256(abi.encode(address(malicious), 1 ether, keccak256(data), expiration));
        
        // Sign intent
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash); // owner private key = 1
        bytes memory signature = abi.encodePacked(r, s, v);
        
        // Attempt reentrancy attack - should fail
        vm.prank(address(entryPoint));
        vm.expectRevert("ReentrancyGuard: reentrant call");
        account.executeWithIntent(address(malicious), 1 ether, data, signature, expiration);
    }
    
    function testIntentReplayPrevented() public {
        address target = address(0x3);
        uint256 expiration = block.timestamp + 1 hours;
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        bytes memory signature = abi.encodePacked(r, s, v);
        
        // Execute intent first time - should succeed
        vm.prank(address(entryPoint));
        account.executeWithIntent(target, 0, data, signature, expiration);
        
        // Try to execute same intent again - should fail
        vm.prank(address(entryPoint));
        vm.expectRevert("ILIF: Intent already executed");
        account.executeWithIntent(target, 0, data, signature, expiration);
    }
    
    // =========================================================================
    // HIGH-2: Signature Malleability Tests
    // =========================================================================
    
    function testSignatureMalleabilityPrevented() public {
        // Test that signature with modified s value is rejected
        address target = address(0x3);
        uint256 expiration = block.timestamp + 1 hours;
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        
        // Create malleable signature (flip s and v)
        uint256 sUint = uint256(s);
        uint256 malleableS = 0xFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEBAAEDCE6AF48A03BBFD25E8CD0364141 - sUint;
        uint8 malleableV = v == 27 ? 28 : 27;
        
        bytes memory malleableSignature = abi.encodePacked(r, bytes32(malleableS), malleableV);
        
        // Malleable signature should be rejected
        vm.prank(address(entryPoint));
        vm.expectRevert(); // Should fail signature validation
        account.executeWithIntent(target, 0, data, malleableSignature, expiration);
    }
    
    // =========================================================================
    // HIGH-4: Expiration Time Window Tests
    // =========================================================================
    
    function testExpirationTooSoon() public {
        address target = address(0x3);
        uint256 expiration = block.timestamp + 30 seconds; // Less than MIN_EXPIRATION_DELAY
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        bytes memory signature = abi.encodePacked(r, s, v);
        
        vm.prank(address(entryPoint));
        vm.expectRevert("ILIF: Expiration too soon");
        account.executeWithIntent(target, 0, data, signature, expiration);
    }
    
    function testExpirationTooFar() public {
        address target = address(0x3);
        uint256 expiration = block.timestamp + 31 days; // More than MAX_EXPIRATION_DELAY
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        bytes memory signature = abi.encodePacked(r, s, v);
        
        vm.prank(address(entryPoint));
        vm.expectRevert("ILIF: Expiration too far");
        account.executeWithIntent(target, 0, data, signature, expiration);
    }
    
    function testExpiredIntent() public {
        address target = address(0x3);
        uint256 expiration = block.timestamp - 1; // Already expired
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        bytes memory signature = abi.encodePacked(r, s, v);
        
        vm.prank(address(entryPoint));
        vm.expectRevert(); // Will fail at expiration check
        account.executeWithIntent(target, 0, data, signature, expiration);
    }
    
    // =========================================================================
    // HIGH-1: EntryPoint Bypass Tests
    // =========================================================================
    
    function testUnauthorizedExecutionPrevented() public {
        address target = address(0x3);
        uint256 expiration = block.timestamp + 1 hours;
        bytes memory data = "";
        
        bytes32 intentHash = keccak256(abi.encode(target, 0, keccak256(data), expiration));
        bytes32 ethSignedHash = keccak256(abi.encodePacked("\x19Ethereum Signed Message:\n32", intentHash));
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(1, ethSignedHash);
        bytes memory signature = abi.encodePacked(r, s, v);
        
        // Try to call directly (not from EntryPoint) - should fail
        vm.prank(attacker);
        vm.expectRevert();
        account.executeWithIntent(target, 0, data, signature, expiration);
    }
    
    // =========================================================================
    // Ownership Tests
    // =========================================================================
    
    function testOwnershipTransfer() public {
        address newOwner = address(0x4);
        
        vm.prank(owner);
        account.transferOwnership(newOwner);
        
        assertEq(account.owner(), newOwner);
    }
    
    function testOwnershipTransferUnauthorized() public {
        address newOwner = address(0x4);
        
        vm.prank(attacker);
        vm.expectRevert("Only owner");
        account.transferOwnership(newOwner);
    }
    
    function testOwnershipTransferToZeroAddress() public {
        vm.prank(owner);
        vm.expectRevert("New owner is zero address");
        account.transferOwnership(address(0));
    }
}

/**
 * @dev Malicious contract that attempts reentrancy
 */
contract MaliciousReentrancy {
    ILIFSmartAccount public target;
    uint256 public attackCount;
    
    constructor(address _target) {
        target = ILIFSmartAccount(_target);
    }
    
    // Fallback triggered when receiving ETH
    receive() external payable {
        if (attackCount < 2) {
            attackCount++;
            // Attempt to re-enter
            target.executeWithIntent(
                address(this),
                1 ether,
                "",
                "",
                block.timestamp + 1 hours
            );
        }
    }
}
