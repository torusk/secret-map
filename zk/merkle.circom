pragma circom 2.0.0;

include "circomlib/circuits/poseidon.circom";
include "circomlib/circuits/switcher.circom";

template MerkleTreeChecker(levels) {
    signal input leaf;
    signal input root;
    signal input path_elements[levels];
    signal input path_indices[levels];

    component hasher[levels];
    component switcher[levels];
    var current_hash = leaf;

    for (var i = 0; i < levels; i++) {
        // Switcher部品を、正しい設計図通りに使います
        switcher[i] = Switcher();
        switcher[i].L <== current_hash;
        switcher[i].R <== path_elements[i];
        switcher[i].sel <== path_indices[i];
        
        // Poseidonハッシュの準備
        hasher[i] = Poseidon(2);

        // Switcherの正しい出力`outL`と`outR`を、ハッシュの入力に接続します
        hasher[i].inputs[0] <== switcher[i].outL;
        hasher[i].inputs[1] <== switcher[i].outR;
        
        current_hash = hasher[i].out;
    }

    root === current_hash;
}

component main {public [root]} = MerkleTreeChecker(16);