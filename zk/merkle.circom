pragma circom 2.0.0;

// .circ ではなく .circom が正しい拡張子です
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
        switcher[i] = Switcher();
        switcher[i].in[0] <== current_hash;
        switcher[i].in[1] <== path_elements[i];
        
        hasher[i] = Poseidon(2);

        hasher[i].inputs[0] <== switcher[i].out[path_indices[i]];
        hasher[i].inputs[1] <== switcher[i].out[1 - path_indices[i]];
        
        current_hash = hasher[i].out;
    }

    root === current_hash;
}

component main {public [root]} = MerkleTreeChecker(16);