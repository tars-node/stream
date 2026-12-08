var assert = require("assert");
var Tars = require("../../tars.js");

function Key(value) {
    this.value = value;
}

Key.prototype._equal = function (other) {
    return other instanceof Key && other.value === this.value;
};

Key.prototype._genKey = function () {
    return "key:" + this.value;
};

describe("multi-key map lookup", function () {
    it("uses structural equality consistently for get, has and remove", function () {
        var map = new Tars.Map(Key, Tars.String);
        map.set(new Key("same"), "value");

        assert.strictEqual(map.get(new Key("same")), "value");
        assert.strictEqual(map.has(new Key("same")), true);

        map.remove(new Key("same"));
        assert.strictEqual(map.size(), 0);
        assert.strictEqual(map.has(new Key("same")), false);
    });
});
