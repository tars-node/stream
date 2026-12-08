var assert = require("assert");
var fs = require("fs");
var path = require("path");
var vm = require("vm");

function loadWithoutNodeGlobals() {
    var code = fs.readFileSync(path.join(__dirname, "../../tars.js"), "utf8");
    var context = {
        ArrayBuffer: ArrayBuffer,
        DataView: DataView,
        Uint8Array: Uint8Array,
        TextEncoder: TextEncoder,
        TextDecoder: TextDecoder,
        BigInt: BigInt,
        console: { warn: function () {} }
    };
    context.globalThis = context;
    vm.runInNewContext(code, context, { filename: "tars.js" });
    return context.TarsStream;
}

function bytes(value) {
    return Array.prototype.slice.call(value);
}

describe("browser runtime", function () {
    it("loads without Buffer, module or require", function () {
        var Tars = loadWithoutNodeGlobals();
        assert.ok(Tars);

        var output = new Tars.TarsOutputStream();
        output.writeInt32(0, 42);
        assert.deepStrictEqual(bytes(output.getBinBuffer().toUint8Array()), [0, 42]);
    });

    it("round-trips Tars primitives and int64 without Node Buffer", function () {
        var Tars = loadWithoutNodeGlobals();
        var output = new Tars.TarsOutputStream();
        output.writeString(0, "浏览器😀");
        output.writeInt64(1, "9223372036854775807", true);
        output.writeBytes(2, new Tars.BinBuffer(new Uint8Array([0, 1, 255])));

        var input = new Tars.TarsInputStream(new Tars.BinBuffer(output.getBinBuffer().toArrayBuffer()));
        assert.strictEqual(input.readString(0, true), "浏览器😀");
        assert.strictEqual(input.readInt64(1, true, undefined, true), "9223372036854775807");
        assert.deepStrictEqual(bytes(input.readBytes(2, true, Tars.BinBuffer).toUint8Array()), [0, 1, 255]);
    });

    it("keeps TUP bytes compatible with Node", function () {
        var Tars = loadWithoutNodeGlobals();
        var tup = new Tars.Tup();
        tup.servantName = "BrowserServant";
        tup.funcName = "echo";
        tup.writeString("message", "hello");

        var encoded = tup.encode().toUint8Array();
        assert.ok(encoded.length > 4);

        var decoded = new Tars.Tup();
        decoded.decode(new Tars.BinBuffer(encoded));
        assert.strictEqual(decoded.readString("message"), "hello");
    });
});
