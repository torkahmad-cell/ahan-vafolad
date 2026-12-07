import 'package:flutter_test/flutter_test.dart';
import 'package:bazar_ahan/models/listing.dart';

void main() {
  test('parses listing fields and formats negotiated price', () {
    final item = Listing.fromJson({
      'id': 'l-1',
      'title': 'ورق گالوانیزه',
      'category_name': 'ورق',
      'business_name': 'فروشگاه نمونه',
      'city': 'تهران',
      'price_basis': 'negotiable',
      'price_amount_minor': 125000,
      'currency_code': 'IRR',
    });
    expect(item.id, 'l-1');
    expect(item.title, 'ورق گالوانیزه');
    expect(item.displayPrice, 'قیمت توافقی');
  });

  test('formats fixed price with digit grouping', () {
    final item = Listing.fromJson({
      'id': 'l-2',
      'title': 'تیرآهن',
      'price_basis': 'fixed',
      'price_amount_minor': 1234567,
      'currency_code': 'IRR',
    });
    expect(item.displayPrice, '1,234,567 IRR');
  });

  test('parses the actual Supabase listing schema and related records', () {
    final item = Listing.fromJson({
      'id': 'supabase-1',
      'category_id': 'cat-1',
      'title': 'میلگرد',
      'description': 'توضیحات آگهی',
      'price': 250000,
      'currency': 'IRR',
      'price_type': 'fixed',
      'quantity': 2,
      'quantity_unit': 'تن',
      'city': 'اصفهان',
      'categories': {'id': 'cat-1', 'name': 'میلگرد', 'module_slug': 'steel'},
      'profiles': {'display_name': 'فروشنده', 'company_name': 'بازرگانی نمونه'},
    });
    expect(item.categoryName, 'میلگرد');
    expect(item.businessName, 'بازرگانی نمونه');
    expect(item.displayPrice, '250,000 IRR');
    expect(item.quantity, 2);
    expect(item.quantityUnit, 'تن');
  });

  test('maps on-request pricing to quote-only display', () {
    final item = Listing.fromJson({
      'id': 'supabase-2',
      'title': 'سفارش ساخت',
      'price_type': 'on_request',
    });
    expect(item.displayPrice, 'استعلام قیمت');
  });
}
