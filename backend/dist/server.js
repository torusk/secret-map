"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// backend/server.ts
const express_1 = __importDefault(require("express"));
const merkletreejs_1 = require("merkletreejs");
const keccak256_1 = __importDefault(require("keccak256"));
const snarkjs = __importStar(require("snarkjs")); // ★★★ import文を修正 ★★★
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const config_1 = require("./config");
// --- 初期設定 ---
const app = (0, express_1.default)();
app.use(express_1.default.json());
// CORS設定
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});
const port = 3000;
// --- ブロックチェーン & マークルツリー関連 ---
let merkleTree;
let merkleRoot;
// ダミーのNFT保有者リスト
const DUMMY_HOLDERS = [
    "0x4f659483Bff781Fca1aFef4c288f9ea5aCd8256a",
    // ここに他のグループメンバーのアドレスを追加
];
function buildMerkleTree(addresses) {
    const leaves = addresses.map(addr => (0, keccak256_1.default)(addr));
    merkleTree = new merkletreejs_1.MerkleTree(leaves, keccak256_1.default, { sortPairs: true });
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
        const vkeyPath = path_1.default.join(__dirname, 'verification_key.json');
        const vkey = JSON.parse(fs_1.default.readFileSync(vkeyPath, 'utf-8'));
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
                    message: config_1.SECRET_MESSAGE,
                    imageUrl: config_1.SECRET_IMAGE_URL,
                }
            });
        }
        else {
            console.log("検証失敗: ZKプルーフが無効です。");
            res.status(400).json({ valid: false, message: "Invalid ZK proof." });
        }
    }
    catch (error) {
        console.error("検証中にエラー:", error);
        res.status(500).json({ error: 'Internal server error.', details: error.message });
    }
});
// --- サーバー起動 ---
app.listen(port, () => {
    console.log(`キーサーバーが http://localhost:${port} で起動しました。`);
    buildMerkleTree(DUMMY_HOLDERS);
});
