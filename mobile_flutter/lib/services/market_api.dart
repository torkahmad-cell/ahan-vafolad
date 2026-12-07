import 'package:supabase_flutter/supabase_flutter.dart';
import '../models/category.dart';
import '../models/listing.dart';
import 'app_backend.dart';

class MarketApiException implements Exception {
  MarketApiException(this.message);
  final String message;
  @override
  String toString() => message;
}

/// Data access for the six Bazar Ahan areas, backed by the existing Supabase project.
class MarketApi {
  MarketApi({SupabaseClient? client})
      : _client = client ?? bazarSupabaseClient;

  final SupabaseClient? _client;
  bool get isConfigured => _client != null;

  SupabaseClient get _requiredClient {
    final client = _client;
    if (client == null) {
      throw MarketApiException('اتصال پایگاه داده برقرار نیست؛ نمایش اطلاعات آنلاین فعلاً در دسترس نیست.');
    }
    return client;
  }

  Future<List<MarketCategory>> fetchCategories({String module = 'steel'}) async {
    try {
      final rows = await _requiredClient
          .from('categories')
          .select('id,name')
          .eq('module_slug', module)
          .eq('is_active', true)
          .order('sort_order')
          .order('name');
      return (rows as List)
          .whereType<Map<String, dynamic>>()
          .map(MarketCategory.fromJson)
          .toList(growable: false);
    } on PostgrestException catch (e) {
      throw MarketApiException(_friendlyError(e));
    } catch (e) {
      throw MarketApiException('دریافت دسته‌بندی‌ها ناموفق بود: $e');
    }
  }

  Future<List<Listing>> fetchListings({
    String query = '',
    String? categoryId,
    int page = 1,
    String module = 'steel',
    Set<String>? allowedCategoryIds,
  }) async {
    try {
      final from = ((page - 1).clamp(0, 1000) * 50).toInt();
      dynamic request = _requiredClient
          .from('listings')
          .select('''
            id, category_id, title, description, price, currency, price_type,
            price_unit, quantity, quantity_unit, city, status, created_at,
            categories!inner(id, name, module_slug),
            profiles!listings_seller_id_fkey(display_name, company_name),
            listing_images(image_url, sort_order)
          ''')
          .eq('status', 'published')
          .eq('categories.module_slug', module);

      if (categoryId != null && categoryId.isNotEmpty) {
        request = request.eq('category_id', categoryId);
      }
      final cleanQuery = query.trim();
      if (cleanQuery.isNotEmpty) {
        request = request.ilike('title', '%$cleanQuery%');
      }

      final rows = await request
          .order('created_at', ascending: false)
          .range(from, from + 49);
      var items = (rows as List)
          .whereType<Map<String, dynamic>>()
          .map(Listing.fromJson)
          .toList(growable: false);
      if (allowedCategoryIds != null) {
        items = items
            .where((item) => allowedCategoryIds.contains(item.categoryId))
            .toList(growable: false);
      }
      return items;
    } on PostgrestException catch (e) {
      throw MarketApiException(_friendlyError(e));
    } catch (e) {
      throw MarketApiException('دریافت آگهی‌ها ناموفق بود: $e');
    }
  }

  String _friendlyError(PostgrestException error) {
    if (error.code == 'PGRST116') return 'مورد درخواستی پیدا نشد.';
    if (error.code == '42501') return 'دسترسی به این اطلاعات مجاز نیست.';
    if (error.code == '42P01' || error.code == '42703') {
      return 'ساختار پایگاه داده با نسخه برنامه هماهنگ نیست.';
    }
    return 'ارتباط با پایگاه داده ناموفق بود (${error.code ?? 'خطای نامشخص'}).';
  }
}
