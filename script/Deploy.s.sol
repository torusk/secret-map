// script/Deploy.s.sol

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import {Script, console} from "forge-std/Script.sol";
import {SecretMapNFT} from "../src/SecretMapNFT.sol";

contract MintNewToken is Script {

    // 既存のコントラクトアドレスを定数として定義します
    address constant NFT_CONTRACT_ADDRESS = 0x44aEB60445d93235d1264c82DA137AaFF6E6bE05;

    function run() external {
        // メタデータは同じものを再利用します
        string memory tokenURI = "ipfs://bafkreiey5rc6ziko3432723eepnw6luaksrhswcaf4chkbn7ylooenmaw4";
        
        // ★★★ 新しいTokenIDを指定します ★★★
        uint256 newTokenId = 2;

        // 秘密鍵をブロードキャスト用に準備します
        vm.startBroadcast();

        // `new`で新しいコントラクトを作るのではなく、
        // 既存のコントラクトのアドレスを使ってインスタンスを取得します
        SecretMapNFT nft = SecretMapNFT(NFT_CONTRACT_ADDRESS);

        console.log("Minting a new token on existing contract:", address(nft));

        // 新しいTokenIDでmint関数を呼び出します
        // msg.senderは、--private-keyで指定されたアカウントのアドレスになります
        nft.mintSecret(msg.sender, newTokenId, tokenURI);

        console.log("Successfully minted NFT #%s to address: %s", newTokenId, msg.sender);

        // ブロードキャストを終了します
        vm.stopBroadcast();
    }
}