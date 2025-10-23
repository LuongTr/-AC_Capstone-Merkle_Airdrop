// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title Merkle Airdrop
 * @dev Cho phép claim token ERC20 dựa trên bằng chứng Merkle proof.
 */

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

contract MerkleAirdrop is Ownable {
    IERC20 public token;
    bytes32 public merkleRoot;

    mapping(address => bool) public hasClaimed;

    event Claimed(address indexed user, uint256 amount);
    event MerkleRootUpdated(bytes32 newRoot);
    event TokenWithdrawn(uint256 amount);

    constructor(address _token, bytes32 _root) Ownable(msg.sender) {
        require(_token != address(0), "Invalid token address");
        token = IERC20(_token);
        merkleRoot = _root;
    }

    function claim(uint256 amount, bytes32[] calldata proof) external {
        require(!hasClaimed[msg.sender], "Already claimed");
        bytes32 leaf = keccak256(abi.encodePacked(msg.sender, amount));
        require(MerkleProof.verify(proof, merkleRoot, leaf), "Invalid proof");

        hasClaimed[msg.sender] = true;
        require(token.transfer(msg.sender, amount), "Transfer failed");

        emit Claimed(msg.sender, amount);
    }

    function updateMerkleRoot(bytes32 _root) external onlyOwner {
        require(_root != bytes32(0), "Invalid root");
        merkleRoot = _root;
        emit MerkleRootUpdated(_root);
    }

    function withdrawToken(uint256 amount) external onlyOwner {
        require(token.transfer(owner(), amount), "Withdraw failed");
        emit TokenWithdrawn(amount);
    }
}
