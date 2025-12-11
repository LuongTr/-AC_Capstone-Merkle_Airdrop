import { MerkleTree } from "merkletreejs";
import keccak256 from "keccak256";
import { ethers } from "ethers";
import fs from "fs";

interface WhitelistEntry {
  address: string;
  amount: string;
}

const whitelist: WhitelistEntry[] = [
  { address: "0xC568b21DeF10a89622440218b8E76e4750899f43", amount: "100" }, 
  { address: "0x6B686576078C5C85F38910d504489949a4c1F178", amount: "100" }, //sub_acc
  { address: "0x77FABd54a65237Fd8176E929E78381A8efbD3e72", amount: "200" }, //account3
  { address: "0x9721Cc9a614F08CeC98201B799529fC5630a0A63", amount: "75" },
  { address: "0x96D7C6Af7912A390B24a0B8D8F5c8A617236f281", amount: "200" } //acc4
];

// === Generate tree ===
const leaves = whitelist.map((x) =>
  keccak256(ethers.solidityPacked(["address", "uint256"], [x.address, ethers.parseEther(x.amount)]))
);
const tree = new MerkleTree(leaves, keccak256, { sortPairs: true });

const root = tree.getHexRoot();
console.log("Merkle Root:", root);

// === Save proofs ===
const proofs = whitelist.map((x) => ({
  address: x.address,
  amount: x.amount,
  proof: tree.getHexProof(
    keccak256(ethers.solidityPacked(["address", "uint256"], [x.address, ethers.parseEther(x.amount)]))
  ),
}));

fs.writeFileSync("scripts/proofs.json", JSON.stringify({ root, proofs }, null, 2));
console.log("Saved proofs.json");
