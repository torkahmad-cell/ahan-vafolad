import 'package:flutter/material.dart';
import '../models/listing.dart';

class ListingDetailPage extends StatelessWidget {
  const ListingDetailPage({super.key, required this.listing});
  final Listing listing;

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('جزئیات آگهی')),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            Text(listing.title,
                style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                      fontWeight: FontWeight.bold,
                    )),
            const SizedBox(height: 12),
            Text(listing.displayPrice,
                style: Theme.of(context).textTheme.titleLarge?.copyWith(
                      color: Theme.of(context).colorScheme.primary,
                      fontWeight: FontWeight.bold,
                    )),
            const Divider(height: 28),
            _InfoRow(label: 'دسته‌بندی', value: listing.categoryName),
            _InfoRow(label: 'کسب‌وکار', value: listing.businessName),
            _InfoRow(label: 'شهر', value: listing.city),
            _InfoRow(
              label: 'مقدار',
              value: listing.quantity == null
                  ? 'ثبت نشده'
                  : '${listing.quantity} ${listing.quantityUnit}',
            ),
            _InfoRow(label: 'نوع آگهی', value: _kindName(listing.listingKind)),
            const SizedBox(height: 18),
            Text('توضیحات', style: Theme.of(context).textTheme.titleMedium),
            const SizedBox(height: 8),
            Text(listing.description.isEmpty
                ? 'برای این آگهی توضیحی ثبت نشده است.'
                : listing.description),
            const SizedBox(height: 24),
            const Text(
              'این نسخه برای مشاهده آگهی‌های منتشرشده است. ثبت سفارش، پرداخت و هماهنگی حمل فقط پس از تکمیل مراحل امنیتی و پروتکل MIRSST فعال می‌شود.',
              style: TextStyle(color: Colors.black54),
            ),
          ],
        ),
      );

  String _kindName(String kind) {
    switch (kind) {
      case 'service': return 'خدمات';
      case 'job': return 'استخدام';
      case 'worker': return 'نیروی کار';
      case 'contractor': return 'پیمانکار';
      case 'sell': return 'عرضه / فروش';
      case 'buy': return 'درخواست خرید';
      case 'seasonal_produce': return 'محصول فصلی';
      case 'grain_legume': return 'غلات و حبوبات';
      case 'fruit_vegetable': return 'میوه و سبزیجات';
      case 'honey_dairy': return 'عسل و لبنیات';
      case 'local_food': return 'خوراکی محلی';
      case 'grocery': return 'سوپرمارکتی';
      case 'farmer': return 'کشاورز';
      case 'artisan': return 'هنرمند و صنعتگر';
      default: return 'محصول';
    }
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.label, required this.value});
  final String label;
  final String value;
  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 5),
        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
          SizedBox(width: 92, child: Text(label, style: const TextStyle(color: Colors.black54))),
          Expanded(child: Text(value.isEmpty ? 'ثبت نشده' : value)),
        ]),
      );
}
