import test from "node:test"
import assert from "node:assert/strict"
import { decodePanel, emptyPanel, saveAddress, removeAddress, toggleFavorite, filterOrders } from "../src/features/account/model.ts"
import { isValidPhone, normalizePhoneDigits } from "../src/lib/phone.ts"

const first = { id: "one", recipientName: "A", phone: "1234567", line1: "One", city: "City", countryCode: "IR", postalCode: "" }
const second = { ...first, id: "two", line1: "Two" }

test("an invalid session never populates the panel", () => {
    for (const raw of [null, "{", "null", "[]", '{"favorites":{}}', JSON.stringify({ ...emptyPanel, addresses: [null] })]) {
        assert.deepEqual(decodePanel(raw), emptyPanel)
    }
})

test("favorites toggle uniquely and survive a session round trip", () => {
    const saved = toggleFavorite(emptyPanel, "coffee")
    assert.deepEqual(decodePanel(JSON.stringify(saved)).favorites, ["coffee"])
    assert.deepEqual(toggleFavorite(saved, "coffee").favorites, [])
    assert.deepEqual(emptyPanel.favorites, [])
})

test("editing an address keeps its position and removing it promotes the next", () => {
    const panel = saveAddress(saveAddress(emptyPanel, first), second)
    const edited = saveAddress(panel, { ...first, line1: "Edited" })
    assert.deepEqual(edited.addresses.map(item => item.line1), ["Edited", "Two"])
    assert.deepEqual(removeAddress(edited, first.id).addresses, [second])
    assert.deepEqual(decodePanel(JSON.stringify(edited)), edited)
})

test("local digits work in phone fields and order search", () => {
    assert.equal(normalizePhoneDigits("۰۹۱۲٣٤٥٦"), "09123456")
    assert.equal(isValidPhone("+98 912-123-4567"), true)
    assert.equal(isValidPhone("12ab"), false)
    const items = [{ id: "AP-1234", status: "shipped", name: "Kit" }, { id: "AP-1235", status: "paid", name: "Coffee" }]
    assert.deepEqual(filterOrders(items, "shipped", normalizePhoneDigits("۱۲۳")), [items[0]])
    assert.deepEqual(filterOrders(items, "all", "coffee "), [items[1]])
    assert.deepEqual(filterOrders(items, "paid", "kit"), [])
})
