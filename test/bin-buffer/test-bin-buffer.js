var assert = require("assert");
var Tars = require("../../tars.js");

function bytes(value) {
    return Array.prototype.slice.call(value);
}

describe("portable BinBuffer", function () {
    it("accepts ArrayBuffer, Uint8Array and Node Buffer", function () {
        var source = new Uint8Array([1, 2, 3, 4]);
        var fromArrayBuffer = new Tars.BinBuffer(source.buffer);
        var fromUint8Array = new Tars.BinBuffer(source);
        var fromBuffer = new Tars.BinBuffer(Buffer.from(source));

        assert.deepStrictEqual(bytes(fromArrayBuffer.toUint8Array()), [1, 2, 3, 4]);
        assert.deepStrictEqual(bytes(fromUint8Array.toUint8Array()), [1, 2, 3, 4]);
        assert.deepStrictEqual(bytes(fromBuffer.toUint8Array()), [1, 2, 3, 4]);
    });

    it("keeps big-endian numeric encoding", function () {
        var buffer = new Tars.BinBuffer();
        buffer.writeInt8(-1);
        buffer.writeUInt16(0x1234);
        buffer.writeInt32(-2);
        buffer.position = 0;

        assert.strictEqual(buffer.readInt8(), -1);
        assert.strictEqual(buffer.readUInt16(), 0x1234);
        assert.strictEqual(buffer.readInt32(), -2);
        assert.deepStrictEqual(bytes(buffer.toUint8Array()), [255, 18, 52, 255, 255, 255, 254]);
    });

    it("grows across capacity boundaries and supports reset", function () {
        var buffer = new Tars.BinBuffer();
        for (var i = 0; i < 513; i++) buffer.writeUInt8(i);

        assert.strictEqual(buffer.length, 513);
        assert.ok(buffer.capacity >= 513);
        assert.strictEqual(buffer.toUint8Array()[512], 0);

        buffer.reset();
        assert.strictEqual(buffer.length, 0);
        assert.strictEqual(buffer.position, 0);
    });

    it("supports UTF-8 and raw byte strings", function () {
        var text = "浏览器😀";
        var output = new Tars.BinBuffer();
        output.writeString(text);
        output.writeString(new Uint8Array([0, 127, 128, 255]), 4, true);

        output.position = 0;
        assert.strictEqual(output.readString(Buffer.byteLength(text, "utf8")), text);
        assert.deepStrictEqual(bytes(output.readString(4, true)), [0, 127, 128, 255]);
    });

    it("encodes each output string only once", function () {
        var originalFrom = Buffer.from;
        var stringConversions = 0;
        Buffer.from = function (value, encoding) {
            if (typeof value === "string" && encoding === "utf8") {
                stringConversions += 1;
            }
            return originalFrom.apply(Buffer, arguments);
        };

        try {
            var output = new Tars.TarsOutputStream();
            output.writeString(0, "single conversion");
        } finally {
            Buffer.from = originalFrom;
        }

        assert.strictEqual(stringConversions, 1);
    });

    it("supports copy and reuse modes for nested binary buffers", function () {
        var source = new Tars.BinBuffer(new Uint8Array([10, 20, 30]));
        var copy = new Tars.BinBuffer(new Uint8Array([0, 1, 2, 3]));
        copy.position = 1;
        var copied = copy.readBinBuffer(2, false);
        assert.deepStrictEqual(bytes(copied.toUint8Array()), [1, 2]);

        source.position = 0;
        var reused = source.readBinBuffer(2, true);
        assert.deepStrictEqual(bytes(reused.toUint8Array()), [10, 20]);
    });

    it("advances the source position when reusing a binary view", function () {
        var source = new Tars.BinBuffer(new Uint8Array([10, 20, 30, 42]));
        var reused = source.readBinBuffer(3, true);

        assert.deepStrictEqual(bytes(reused.toUint8Array()), [10, 20, 30]);
        assert.strictEqual(source.position, 3);
        assert.strictEqual(source.readUInt8(), 42);
    });

    it("keeps safe output copies isolated from unsafe views", function () {
        var output = new Tars.TarsOutputStream();
        output.writeString(0, "abc");

        var buffer = output.getBinBuffer();
        var safe = buffer.toNodeBuffer();
        var expected = bytes(safe);
        var unsafe = buffer.toNodeBufferUnSafe();
        buffer._buffer[0] = 9;

        assert.deepStrictEqual(bytes(safe), expected);
        assert.strictEqual(unsafe[0], 9);
    });
});
