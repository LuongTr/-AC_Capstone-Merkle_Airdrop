import { ethers } from "hardhat";
import { expect } from "chai";
import { MerkleTree } from "merkletreejs";
import keccak256 from "keccak256";

describe("MerkleAirdrop", function () {
  let token: any;
  let airdrop: any;
  let owner: any, user1: any, user2: any;
  let tree: MerkleTree;
  let root: string;

  beforeEach(async () => {
    [owner, user1, user2] = await ethers.getSigners();

    const Token = await ethers.getContractFactory("MockToken");
    token = await Token.deploy();
    await token.waitForDeployment();

    // prepare whitelist
    const whitelist = [
      { address: user1.address, amount: ethers.parseEther("100") },
      { address: user2.address, amount: ethers.parseEther("200") },
    ];

    const leaves = whitelist.map((x) =>
      keccak256(ethers.solidityPacked(["address", "uint256"], [x.address, x.amount]))
    );
    tree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    root = tree.getHexRoot();

    const Airdrop = await ethers.getContractFactory("MerkleAirdrop");
    airdrop = await Airdrop.deploy(await token.getAddress(), root);
    await airdrop.waitForDeployment();

    await token.transfer(await airdrop.getAddress(), ethers.parseEther("1000"));
  });

  it("User can claim with valid proof", async () => {
    const amount = ethers.parseEther("100");
    const leaf = keccak256(ethers.solidityPacked(["address", "uint256"], [user1.address, amount]));
    const proof = tree.getHexProof(leaf);

    await airdrop.connect(user1).claim(amount, proof);

    const bal = await token.balanceOf(user1.address);
    expect(bal).to.equal(amount);
  });

  it("Reject invalid proof", async () => {
    const amount = ethers.parseEther("100");
    const invalidProof: string[] = [];
    await expect(airdrop.connect(user2).claim(amount, invalidProof)).to.be.revertedWith(
      "Invalid proof"
    );
  });

  it("Reject double claim", async () => {
    const amount = ethers.parseEther("100");
    const leaf = keccak256(ethers.solidityPacked(["address", "uint256"], [user1.address, amount]));
    const proof = tree.getHexProof(leaf);
    await airdrop.connect(user1).claim(amount, proof);
    await expect(airdrop.connect(user1).claim(amount, proof)).to.be.revertedWith("Already claimed");
  });
});
