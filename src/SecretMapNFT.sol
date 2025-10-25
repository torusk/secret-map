// src/SecretMapNFT.sol

// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25; // 【修正1】コンパイラの警告に従いバージョンを更新

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721URIStorage} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract SecretMapNFT is ERC721, ERC721URIStorage, Ownable {

    constructor() ERC721("Secret Map", "MAP") Ownable(msg.sender) {}

    // 【修正2】引数名を `_tokenURI` に変更して、関数名との衝突(shadowing)を回避
    function mintSecret(address to, uint256 tokenId, string memory _tokenURI) public onlyOwner {
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, _tokenURI);
    }

    // OpenZeppelin v5では、以下の2つの関数をオーバーライドする必要がある
    
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage) // 親コントラクトを両方指定
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage) // 【修正3】エラーの原因だったIERC165を削除
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}