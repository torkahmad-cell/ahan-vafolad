class Listing {
  const Listing({
    required this.id,
    required this.categoryId,
    required this.title,
    required this.categoryName,
    required this.businessName,
    required this.city,
    required this.description,
    required this.currencyCode,
    required this.priceAmountMinor,
    required this.priceBasis,
    required this.quantity,
    required this.quantityUnit,
    required this.listingKind,
  });

  final String id;
  final String categoryId;
  final String title;
  final String categoryName;
  final String businessName;
  final String city;
  final String description;
  final String currencyCode;
  final int? priceAmountMinor;
  final String priceBasis;
  final num? quantity;
  final String quantityUnit;
  final String listingKind;

  factory Listing.fromJson(Map<String, dynamic> json) {
    final rawAmount = json['price_amount_minor'] ??
        json['price_amount'] ?? json['price'];
    final rawCategory = json['categories'];
    final category = rawCategory is Map<String, dynamic> ? rawCategory : <String, dynamic>{};
    final rawProfile = json['profiles'];
    final profile = rawProfile is Map<String, dynamic>
        ? rawProfile
        : (rawProfile is List && rawProfile.isNotEmpty && rawProfile.first is Map<String, dynamic>
            ? rawProfile.first as Map<String, dynamic>
            : <String, dynamic>{});
    final sellerKind = '${json['seller_kind'] ?? ''}';
    const sellerNames = {
      'farmer': 'کشاورز', 'producer': 'تولیدکننده', 'shop': 'فروشگاه',
      'individual': 'فروشنده محلی', 'artisan': 'هنرمند و صنعتگر',
      'maker': 'تولیدکننده', 'cooperative': 'تعاونی تولیدی',
    };
    final rawPriceType = '${json['price_type'] ?? json['price_basis'] ?? json['price_mode'] ?? 'fixed'}';
    final priceBasis = rawPriceType == 'on_request'
        ? 'contact'
        : rawPriceType;
    final business = '${profile['company_name'] ?? profile['display_name'] ?? json['business_name'] ?? sellerNames[sellerKind] ?? ''}';
    return Listing(
      id: '${json['id'] ?? ''}',
      categoryId: '${json['category_id'] ?? ''}',
      title: '${json['title'] ?? 'بدون عنوان'}',
      categoryName: '${category['name'] ?? json['category_title'] ?? json['category_name'] ?? ''}',
      businessName: business,
      city: '${json['city'] ?? ''}',
      description: '${json['description'] ?? ''}',
      currencyCode: '${json['currency'] ?? json['currency_code'] ?? json['price_currency'] ?? 'IRR'}',
      priceAmountMinor: rawAmount is num ? rawAmount.toInt() : null,
      priceBasis: priceBasis,
      quantity: json['quantity'] is num ? json['quantity'] as num : null,
      quantityUnit: '${json['quantity_unit'] ?? ''}',
      listingKind: '${json['listing_kind'] ?? json['listing_type'] ?? json['product_type'] ?? sellerKind}',
    );
  }

  String get displayPrice {
    if (priceAmountMinor == null || priceBasis == 'contact' || priceBasis == 'quote_only') {
      return 'استعلام قیمت';
    }
    if (priceBasis == 'negotiable') return 'قیمت توافقی';
    return '${_groupDigits(priceAmountMinor!)} $currencyCode';
  }

  static String _groupDigits(int value) {
    final raw = value.toString();
    final out = StringBuffer();
    for (var i = 0; i < raw.length; i++) {
      if (i > 0 && (raw.length - i) % 3 == 0) out.write(',');
      out.write(raw[i]);
    }
    return out.toString();
  }
}
