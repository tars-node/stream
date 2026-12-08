var assert = require("assert");
var Tars = require("../../tars.js");

describe("TUP buffer lifecycle", function () {
    it("keeps an encoded packet independent from later encodes", function () {
        var tup = new Tars.Tup();
        tup.writeString("message", "first");
        var first = tup.encode().toNodeBuffer();

        tup.writeString("message", "second");
        var second = tup.encode().toNodeBuffer();

        assert.notDeepStrictEqual(first, second);

        var firstDecoded = new Tars.Tup();
        firstDecoded.decode(new Tars.BinBuffer(first));
        assert.strictEqual(firstDecoded.readString("message"), "first");

        var secondDecoded = new Tars.Tup();
        secondDecoded.decode(new Tars.BinBuffer(second));
        assert.strictEqual(secondDecoded.readString("message"), "second");
    });
});
