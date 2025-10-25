// backend/server.ts
import express from 'express';
import { createPublicClient, http, type Address } from 'viem';
import { sepolia } from 'viem/chains';
import { MerkleTree } from 'merkletreejs';
import keccak256 from 'keccak256';
import * as snarkjs from 'snarkjs'; // ★★★ import文を修正 ★★★
import fs from 'fs';
import path from 'path';
import { NFT_CONTRACT_ADDRESS, SEPOLIA_RPC_URL, SECRET_MESSAGE, SECRET_IMAGE_URL } from './config';

// --- 初期設定 ---
const app = express();
app.use(express.json());

// CORS設定
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  next();
});

const port = 3000;

// --- ブロックチェーン & マークルツリー関連 ---
let merkleTree: MerkleTree;
let merkleRoot: string;

// ダミーのNFT保有者リスト
const DUMMY_HOLDERS: Address[] = [
    "0x4f659483Bff781Fca1aFef4c288f9ea5aCd8256a",
    // ここに他のグループメンバーのアドレスを追加
];

function buildMerkleTree(addresses: Address[]) {
    const leaves = addresses.map(addr => keccak256(addr));
    merkleTree = new MerkleTree(leaves, keccak256, { sortPairs: true });
    merkleRoot = merkleTree.getHexRoot();
    console.log("マークルツリーが構築されました。");
    console.log("マークルルート:", merkleRoot);
    console.log("NFT保有者リスト:", addresses);
}

// --- APIエンドポイント ---

// 1. マークルツリーの情報をフロントエンドに渡す
app.get('/merkle-data', (req, res) => {
    res.json({
        root: merkleRoot,
        leaves: DUMMY_HOLDERS,
    });
});

// 2. ZKプルーフを検証して、秘密の情報を返す
app.post('/get-secret', async (req, res) => {
    const { proof, publicSignals } = req.body;

    if (!proof || !publicSignals) {
        return res.status(400).json({ error: 'Proof and publicSignals are required.' });
    }

    try {
        const vkeyPath = path.join(__dirname, 'verification_key.json');
        const vkey = JSON.parse(fs.readFileSync(vkeyPath, 'utf-8'));
        
        // publicSignals[0] がプルーフで使われたルート
        // BigIntを使って文字列から数値に変換し、16進数文字列として比較
        const receivedRoot = BigInt(publicSignals[0]).toString(16);
        const expectedRoot = merkleRoot.startsWith('0x') ? merkleRoot.substring(2) : merkleRoot;

        if (receivedRoot !== expectedRoot) {
            console.log("検証失敗: マークルルートが一致しません。");
            console.log("  - 受け取ったルート:", receivedRoot);
            console.log("  - 期待したルート:", expectedRoot);
            return res.status(400).json({ valid: false, message: "Invalid merkle root." });
        }

        // snarkjsでプルーフを検証
        const isValid = await snarkjs.groth16.verify(vkey, publicSignals, proof);

        if (isValid) {
            console.log("検証成功！秘密の情報を返します。");
            res.json({
                valid: true,
                secret: {
                    message: SECRET_MESSAGE,
                    imageUrl: SECRET_IMAGE_URL,
                }
            });
        } else {
            console.log("検証失敗: ZKプルーフが無効です。");
            res.status(400).json({ valid: false, message: "Invalid ZK proof." });
        }
    } catch (error) {
        console.error("検証中にエラー:", error);
        res.status(500).json({ error: 'Internal server error.', details: (error as Error).message });
    }
});

// --- サーバー起動 ---
app.listen(port, () => {
    console.log(`キーサーバーが http://localhost:${port} で起動しました。`);
    buildMerkleTree(DUMMY_HOLDERS);
});