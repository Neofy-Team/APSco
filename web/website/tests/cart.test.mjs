import test from "node:test"
import assert from "node:assert/strict"
import {
    buildCartLineId,
    calculateCartTotals,
    decodeCartItems,
    emptyInternationalInquiryInfo,
    emptyIranCheckoutInfo,
    findCouponDefinition,
    removeCartLineItem,
    resolveRegionFromCountryCode,
    updateCartLineQuantity,
    upsertCartLine,
    validateInternationalInquiryInfo,
    validateIranCheckoutInfo,
} from "../src/features/cart/model.ts"

test("decodeCartItems handles null, malformed JSON, and merges duplicate variant lines", () => {
    assert.equal(decodeCartItems(null), null)
    assert.deepEqual(decodeCartItems("{"), [])
    assert.deepEqual(decodeCartItems("{}"), [])
    assert.deepEqual(
        decodeCartItems(JSON.stringify([{ productId: "x", colorId: "invalid", sizeId: "standard", quantity: 1 }])),
        []
    )

    const merged = decodeCartItems(JSON.stringify([
        { productId: "espresso-machines-2-v4", colorId: "white", sizeId: "extended", quantity: 1 },
        { productId: "espresso-machines-2-v4", colorId: "white", sizeId: "extended", quantity: 2 },
    ]))

    assert.deepEqual(merged, [
        {
            lineId: "espresso-machines-2-v4::white::extended",
            productId: "espresso-machines-2-v4",
            colorId: "white",
            sizeId: "extended",
            quantity: 3,
        },
    ])
})

test("cart line mutations respect stock caps and remove items below 1", () => {
    const added = upsertCartLine([], {
        productId: "p1",
        colorId: "black",
        sizeId: "standard",
        quantity: 2,
        maxStock: 4,
    })
    const incremented = upsertCartLine(added, {
        productId: "p1",
        colorId: "black",
        sizeId: "standard",
        quantity: 5,
        maxStock: 4,
    })
    const lineId = buildCartLineId("p1", "black", "standard")
    assert.equal(incremented[0].quantity, 4)

    const updated = updateCartLineQuantity(incremented, lineId, 3, 4)
    assert.equal(updated[0].quantity, 3)

    assert.deepEqual(updateCartLineQuantity(updated, lineId, 0, 4), [])
    assert.deepEqual(removeCartLineItem(updated, lineId), [])
})

test("coupons normalize localized digits and calculateCartTotals computes savings accurately", () => {
    const coupon = findCouponDefinition("  apsco۱۰ ")
    assert.deepEqual(coupon, { code: "APSCO10", percent: 10 })
    assert.equal(findCouponDefinition("INVALID99"), null)

    const mockResolved = [
        {
            lineId: "p1::black::standard",
            product: { currencyUnit: "$", currencyPosition: "prefix" },
            colorId: "black",
            colorLabel: "Black",
            sizeId: "standard",
            sku: "APS-1",
            weightKg: 2,
            quantity: 2,
            maxQuantity: 5,
            unitPrice: 400,
            unitOriginalPrice: 500,
            unitSavings: 100,
            lineTotal: 800,
            lineOriginalTotal: 1000,
            lineSavings: 200,
            unitPriceFormatted: "400",
            unitOriginalPriceFormatted: "500",
            lineTotalFormatted: "800",
            lineOriginalTotalFormatted: "1,000",
        },
    ]

    const totals = calculateCartTotals(mockResolved, coupon, "en", "$", "prefix")
    assert.equal(totals.itemCount, 2)
    assert.equal(totals.rawSubtotal, 1000)
    assert.equal(totals.itemsSubtotal, 800)
    assert.equal(totals.productDiscountTotal, 200)
    assert.equal(totals.couponDiscountTotal, 80)
    assert.equal(totals.payableTotal, 720)
})

test("Iran and International form validators support localized digits and field rules", () => {
    const badIran = validateIranCheckoutInfo(emptyIranCheckoutInfo)
    assert.equal(badIran.fullName, "required")
    assert.equal(badIran.postalCode, "required")

    const validIran = validateIranCheckoutInfo({
        fullName: "علی رضایی",
        phone: "۰۹۱۲۱۲۳۴۵۶۷",
        province: "تهران",
        city: "تهران",
        postalCode: "۱۲۳۴۵۶۷۸۹۰",
        landline: "",
        address: "خیابان ولیعصر، پلاک ۱۰",
        notes: "",
    })
    assert.deepEqual(validIran, {})

    const badIntl = validateInternationalInquiryInfo({
        ...emptyInternationalInquiryInfo,
        fullName: "Lukas Weber",
        email: "not-an-email",
        phone: "+49 170 1234567",
        country: "Germany",
        city: "Berlin",
        address: "Hauptstr. 12",
    })
    assert.equal(badIntl.email, "badEmail")

    const validIntl = validateInternationalInquiryInfo({
        ...emptyInternationalInquiryInfo,
        fullName: "Lukas Weber",
        email: "lukas@company.de",
        phone: "+49 170 1234567",
        country: "Germany",
        city: "Berlin",
        address: "Hauptstr. 12",
    })
    assert.deepEqual(validIntl, {})
})

test("resolveRegionFromCountryCode maps IR to iran and foreign ISO codes to international", () => {
    assert.equal(resolveRegionFromCountryCode("IR"), "iran")
    assert.equal(resolveRegionFromCountryCode(" ir "), "iran")
    assert.equal(resolveRegionFromCountryCode("DE"), "international")
    assert.equal(resolveRegionFromCountryCode("US"), "international")
    assert.equal(resolveRegionFromCountryCode("AE"), "international")
    assert.equal(resolveRegionFromCountryCode(""), null)
    assert.equal(resolveRegionFromCountryCode("IRN"), null)
    assert.equal(resolveRegionFromCountryCode(null), null)
})
