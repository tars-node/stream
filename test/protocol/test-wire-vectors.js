var assert = require("assert");
var Tars = require("../../tars.js");

function bytes(value) {
    return Array.prototype.slice.call(value);
}

describe("Tars wire compatibility", function () {
    it("keeps compact zero and integer encodings", function () {
        var zero = new Tars.TarsOutputStream();
        zero.writeInt32(0, 0);
        assert.deepStrictEqual(bytes(zero.getBinBuffer().toUint8Array()), [12]);

        var small = new Tars.TarsOutputStream();
        small.writeInt32(0, 42);
        assert.deepStrictEqual(bytes(small.getBinBuffer().toUint8Array()), [0, 42]);
    });

    it("keeps extended tag and string encodings", function () {
        var extendedTag = new Tars.TarsOutputStream();
        extendedTag.writeInt8(15, 1);
        assert.deepStrictEqual(bytes(extendedTag.getBinBuffer().toUint8Array()), [240, 15, 1]);

        var string = new Tars.TarsOutputStream();
        string.writeString(0, "abc");
        assert.deepStrictEqual(bytes(string.getBinBuffer().toUint8Array()), [6, 3, 97, 98, 99]);
    });
});
