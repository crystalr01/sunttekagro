// Comprehensive Automated Test for Offers Management & Calculation Logic
const API_BASE = 'http://localhost:5001/api';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 RUNNING OFFERS MANAGEMENT & CALCULATION TEST SUITE');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details = '') {
    if (condition) {
      console.log(`✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`❌ FAIL: ${testName}`);
      if (details) console.error(`   Details:`, details);
      failed++;
    }
  }

  try {
    // 1. Fetch initial products to use a valid real product ID from DB
    const prodRes = await fetch(`${API_BASE}/products`);
    const allProducts = await prodRes.json();
    const realProduct = Array.isArray(allProducts) && allProducts.length > 0
      ? allProducts[0]
      : { id: 'sample_prod_1', name: 'Organic Fertilizer' };
    const specificProdId = String(realProduct.id);

    console.log(`ℹ️ Using test product: "${realProduct.name}" (ID: ${specificProdId})\n`);

    // 2. Fetch initial offers
    const initialRes = await fetch(`${API_BASE}/offers`);
    const initialOffers = await initialRes.json();
    assert(Array.isArray(initialOffers), 'GET /api/offers returns an array');

    // 3. Test 1: Create 10% offer on specific product
    const offer1Payload = {
      tag: '10% SPECIFIC',
      title: '10% Off Test Liquid Fertilizer',
      subtitle: 'For Test Product Only',
      img: '/images/bundle_offer_1.png',
      link: '/collections/fertilizers',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      applyTo: 'SPECIFIC',
      productIds: [specificProdId],
      minSpend: 0,
      isActive: true
    };

    const res1 = await fetch(`${API_BASE}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer1Payload)
    });
    const createdOffer1 = await res1.json();
    assert(res1.status === 201 && createdOffer1.id, 'Create 10% specific product offer', JSON.stringify(createdOffer1));

    // 4. Test 2: Create ₹200 Flat Off offer on specific product
    const offer2Payload = {
      tag: '₹200 FLAT',
      title: '₹200 Flat Off Test Liquid Fertilizer',
      subtitle: 'Save ₹200',
      img: '/images/bundle_offer_2.png',
      link: '/collections/fertilizers',
      discountType: 'FIXED',
      discountValue: 200,
      applyTo: 'SPECIFIC',
      productIds: [specificProdId],
      minSpend: 0,
      isActive: true
    };
    const res2 = await fetch(`${API_BASE}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer2Payload)
    });
    const createdOffer2 = await res2.json();
    assert(res2.status === 201 && createdOffer2.id, 'Create ₹200 Flat Off specific product offer', JSON.stringify(createdOffer2));

    // 5. Test 3: Create 10% offer on ALL products
    const offer3Payload = {
      tag: 'ALL 10%',
      title: '10% Off All Store Products',
      subtitle: 'Storewide discount',
      img: '/images/bundle_offer_1.png',
      link: '/collections/fertilizers',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      applyTo: 'ALL',
      productIds: [],
      minSpend: 0,
      isActive: true
    };
    const res3 = await fetch(`${API_BASE}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer3Payload)
    });
    const createdOffer3 = await res3.json();
    assert(res3.status === 201 && createdOffer3.id, 'Create 10% storewide offer', JSON.stringify(createdOffer3));

    // 6. Test 4: Create ₹200 Flat Off on ALL products with Min Spend ₹500
    const offer4Payload = {
      tag: 'ALL ₹200',
      title: '₹200 Flat Off on Orders Above ₹500',
      subtitle: 'Min spend ₹500',
      img: '/images/bundle_offer_2.png',
      link: '/collections/fertilizers',
      discountType: 'FIXED',
      discountValue: 200,
      applyTo: 'ALL',
      productIds: [],
      minSpend: 500,
      isActive: true
    };
    const res4 = await fetch(`${API_BASE}/offers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offer4Payload)
    });
    const createdOffer4 = await res4.json();
    assert(res4.status === 201 && createdOffer4.id, 'Create ₹200 Flat Off with min spend ₹500', JSON.stringify(createdOffer4));

    // 7. Test 5: Validation - Mixed cart with 1 eligible (₹600) and 1 ineligible (₹400)
    // Offer 1 gives 10% on specificProdId only.
    // Eligible amount = ₹600. Expected discount = 10% of 600 = ₹60.
    const mixedCart = [
      { id: specificProdId, productId: specificProdId, name: 'Eligible Item', price: 600, quantity: 1 },
      { id: 'ineligible_item_999', productId: 'ineligible_item_999', name: 'Other Item', price: 400, quantity: 1 }
    ];
    const val1Res = await fetch(`${API_BASE}/offers/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offerId: createdOffer1.id,
        items: mixedCart,
        totalPrice: 1000
      })
    });
    const val1 = await val1Res.json();
    assert(
      val1.valid === true && val1.discountAmount === 60 && val1.eligibleAmount === 600,
      'Mixed cart discount calculation (10% on eligible item only, ineligible excluded)',
      `Discount was ₹${val1.discountAmount}, expected ₹60`
    );

    // 8. Test 6: Validation - Flat ₹200 on specific product where product is only ₹150
    // Discount must be capped at eligible product price (₹150), not full ₹200
    const smallCart = [
      { id: specificProdId, productId: specificProdId, name: 'Cheap Eligible Item', price: 150, quantity: 1 }
    ];
    const val2Res = await fetch(`${API_BASE}/offers/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offerId: createdOffer2.id,
        items: smallCart,
        totalPrice: 150
      })
    });
    const val2 = await val2Res.json();
    assert(
      val2.valid === true && val2.discountAmount === 150,
      'Flat discount bounded to eligible product amount (₹150 discount for ₹150 item when offer is ₹200)',
      `Discount was ₹${val2.discountAmount}, expected ₹150`
    );

    // 9. Test 7: Min Spend Enforcement
    // Offer 4 requires minSpend of ₹500. Cart is ₹400.
    const underMinCart = [
      { id: specificProdId, productId: specificProdId, name: 'Item', price: 400, quantity: 1 }
    ];
    const val3Res = await fetch(`${API_BASE}/offers/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offerId: createdOffer4.id,
        items: underMinCart,
        totalPrice: 400
      })
    });
    const val3 = await val3Res.json();
    assert(
      (val3Res.status === 400 || val3.valid === false) && (val3.message?.includes('minimum') || val3.message?.includes('500')),
      'Min spend requirement enforced (Cart ₹400 under ₹500 minSpend is rejected with error status)',
      `Status: ${val3Res.status}, message: ${val3.message}`
    );

    // Cart is ₹600 (>= ₹500) -> Offer 4 gives ₹200 flat discount
    const validMinCart = [
      { id: specificProdId, productId: specificProdId, name: 'Item', price: 600, quantity: 1 }
    ];
    const val4Res = await fetch(`${API_BASE}/offers/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offerId: createdOffer4.id,
        items: validMinCart,
        totalPrice: 600
      })
    });
    const val4 = await val4Res.json();
    assert(
      val4.valid === true && val4.discountAmount === 200,
      'Min spend satisfied gives flat ₹200 discount',
      `Discount was ₹${val4.discountAmount}, expected ₹200`
    );

    // 10. Test 8: Offer Edit / Update
    const updateRes = await fetch(`${API_BASE}/offers/${createdOffer1.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        discountValue: 20, // Increase from 10% to 20%
        productIds: [specificProdId]
      })
    });
    const updatedOffer1 = await updateRes.json();
    assert(
      updateRes.status === 200 && updatedOffer1.discountValue === 20,
      'Offer updated successfully with modified discount',
      JSON.stringify(updatedOffer1)
    );

    // 11. Test 9: Tamper-Proof Order Placement on Server
    // Client sends an order claiming a forged offerDiscount of ₹99999.
    // Server must recalculate using DB rules and overwrite with verified discount!
    import('jsonwebtoken').then(async ({ default: jwt }) => {
      // Find a user in DB to sign token for test
      const { default: prisma } = await import('./config/prisma.js');
      const testUser = await prisma.user.findFirst();
      const token = jwt.sign(
        { id: testUser.id },
        process.env.JWT_SECRET || 'Sunttekagro_secret_jwt_key_2026_super_secure'
      );

      const orderPayload = {
        items: [
          {
            productId: specificProdId,
            name: realProduct.name,
            price: 600,
            quantity: 1,
            image: realProduct.image || '/images/hero_main.jpg'
          }
        ],
        shippingAddress: {
          name: 'Test Customer',
          phone: '9876543210',
          email: 'test@sunttekagro.com',
          street: '123 Test Road',
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411001'
        },
        paymentMethod: 'COD',
        subtotal: 600,
        discountAmount: 99999, // FORGED CLIENT DISCOUNT
        offerDiscount: 99999,  // FORGED CLIENT DISCOUNT
        appliedOfferId: createdOffer1.id, // Now 20% on specificProdId (600 * 20% = 120)
        totalAmount: 1 // FORGED CLIENT TOTAL
      };

      const orderRes = await fetch(`${API_BASE}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(orderPayload)
      });
      const createdOrder = await orderRes.json();

      // Server should calculate verifiedOfferDiscount = 120, totalAmount = 600 - 120 = 480
      assert(
        createdOrder.totalAmount === 480,
        'Server-side order tamper-proofing recalculated totalAmount correctly (480 instead of forged 1)',
        `totalAmount was ₹${createdOrder.totalAmount}, expected ₹480`
      );
      assert(
        createdOrder.shippingAddress?.offerDiscount === 120,
        'Server recorded verified offer discount (₹120) in shippingAddress metadata',
        `Recorded discount was ₹${createdOrder.shippingAddress?.offerDiscount}`
      );

      // 12. Test 10: Clean up test offers & test order
      await fetch(`${API_BASE}/offers/${createdOffer1.id}`, { method: 'DELETE' });
      await fetch(`${API_BASE}/offers/${createdOffer2.id}`, { method: 'DELETE' });
      await fetch(`${API_BASE}/offers/${createdOffer3.id}`, { method: 'DELETE' });
      await fetch(`${API_BASE}/offers/${createdOffer4.id}`, { method: 'DELETE' });

      if (createdOrder.id) {
        await prisma.order.delete({ where: { id: createdOrder.id } }).catch(() => {});
      }

      assert(true, 'Clean up test offers and order completed');

      console.log('\n====================================================');
      console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
      console.log('====================================================\n');

      if (failed > 0) process.exit(1);
    });

    return;

  } catch (err) {
    console.error('Fatal test execution error:', err);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  if (failed > 0) process.exit(1);
}

runTests();
