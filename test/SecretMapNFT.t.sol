// test/SecretMapNFT.t.sol
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "forge-std/Test.sol";
import {SecretMapNFT} from "../src/SecretMapNFT.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract SecretMapNFTTest is Test {
    SecretMapNFT public nft;
    address public owner = makeAddr("owner");
    address public user = makeAddr("user");

    function setUp() public {
        vm.prank(owner);
        nft = new SecretMapNFT();
    }

    // 【修正1】関数名を `test_` で始めるのが新しい作法
    function test_Mint() public {
        string memory tokenURI = "ipfs://test";

        vm.prank(owner);
        nft.mintSecret(user, 1, tokenURI);

        assertEq(nft.ownerOf(1), user);
        assertEq(nft.tokenURI(1), tokenURI);
    }

    // 【修正2】関数名を `test_RevertWhen_` で始め、エラーが起きる条件を記述
    function test_RevertWhen_MintFromNonOwner() public {
        // Ownable.solが返すはずのエラーメッセージと、
        // 権限がないアカウントのアドレスを指定する
        vm.expectRevert(abi.encodeWithSelector(Ownable.OwnableUnauthorizedAccount.selector, user));

        vm.prank(user); // ownerではないuserがミントを実行
        nft.mintSecret(user, 1, "ipfs://fail");
    }
}