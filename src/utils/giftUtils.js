/**
 * Evaluates active gift rules against cart items and returns the list of eligible free gifts.
 *
 * @param {Array} items - Cart items list
 * @param {Array} giftRules - List of active gift rules
 * @returns {Array} List of eligible free gift item objects to inject
 */
export const evaluateEligibleGifts = (items = [], giftRules = []) => {
  if (!Array.isArray(giftRules) || giftRules.length === 0) return [];

  // Exclude existing free gifts when calculating eligibility
  const nonGiftItems = (Array.isArray(items) ? items : []).filter(item => !item.isFreeGift);

  const nonGiftSubtotal = nonGiftItems.reduce((sum, item) => {
    const pPrice = Number(item.variant?.price || item.price || 0);
    const pQty = Number(item.quantity || 1);
    return sum + (pPrice * pQty);
  }, 0);

  const now = new Date();
  const eligibleGifts = [];
  const addedProductIds = new Set();

  for (const rule of giftRules) {
    if (!rule.isActive) continue;

    // Check validity dates if present
    if (rule.startDate && new Date(rule.startDate) > now) continue;
    if (rule.endDate && new Date(rule.endDate) < now) continue;

    let isEligible = false;

    if (rule.giftType === 'PRODUCT_BASED') {
      const triggerId = String(rule.triggerProductId || '').toLowerCase();
      const requiredQty = Math.max(1, parseInt(rule.triggerProductMinQty || rule.triggerProductQty || 1, 10));
      const matchingItems = nonGiftItems.filter(item => {
        const pId = String(item.productId || item.id || '').toLowerCase();
        const pSlug = String(item.slug || '').toLowerCase();
        return (pId === triggerId || pSlug === triggerId);
      });
      const totalTriggerQty = matchingItems.reduce((acc, it) => acc + Number(it.quantity || 1), 0);
      if (totalTriggerQty >= requiredQty) {
        isEligible = true;
      }
    } else if (rule.giftType === 'MIN_AMOUNT_BASED') {
      if (nonGiftSubtotal >= Number(rule.minAmount || 0)) {
        isEligible = true;
      }
    }

    if (isEligible) {
      // Prevent adding duplicate gifts of the same product or custom gift name
      const giftKey = rule.giftProductId || rule.giftProductName || rule.name || rule.id;
      if (!addedProductIds.has(giftKey)) {
        addedProductIds.add(giftKey);
        eligibleGifts.push({
          id: `gift-${rule.id}`,
          productId: rule.giftProductId || null,
          name: rule.giftProductName || rule.name || 'Free Gift Item',
          image: rule.giftProductImage || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=300&h=300&fit=crop',
          price: 0,
          originalPrice: Number(rule.giftProductPrice || 0),
          quantity: Math.max(1, parseInt(rule.quantity, 10) || 1),
          isFreeGift: true,
          giftRuleId: rule.id,
          giftRuleName: rule.name,
          giftType: rule.giftType,
          variant: null,
          courierType: 'included',
          courierCharge: 0
        });
      }
    }
  }

  return eligibleGifts;
};
