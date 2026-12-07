import 'package:flutter/material.dart';
import '../models/category.dart';
import '../models/listing.dart';
import '../services/market_api.dart';
import '../widgets/listing_card.dart';
import 'listing_detail_page.dart';

class _MarketModule {
  const _MarketModule(this.id, this.title, this.subtitle, this.icon);
  final String id, title, subtitle;
  final IconData icon;
}

const _modules = <_MarketModule>[
  _MarketModule('steel', 'بازار آهن', 'محصولات فولادی و خریدوفروش', Icons.storefront_outlined),
  _MarketModule('roofing', 'شیروانی و سوله', 'ورق، فلاشینگ، اجرا و پیمانکار', Icons.home_work_outlined),
  _MarketModule('agriculture', 'تولید تا مصرف', 'محصولات کشاورزی و غذایی', Icons.eco_outlined),
  _MarketModule('crafts', 'صنایع دستی و تولیدات محلی', 'محصولات بومی و دست‌ساز', Icons.handyman),
  _MarketModule('producers', 'حمایت از تولیدکنندگان', 'خدمات، همکاری و فرصت شغلی', Icons.groups_outlined),
  _MarketModule('payments', 'پرداخت امن', 'مدیریت معامله و تسویه مجاز', Icons.verified_user_outlined),
];

class ListingsPage extends StatefulWidget {
  const ListingsPage({super.key});
  @override
  State<ListingsPage> createState() => _ListingsPageState();
}

class _ListingsPageState extends State<ListingsPage> {
  final _api = MarketApi();
  final _search = TextEditingController();
  List<Listing> _items = const [];
  List<MarketCategory> _categories = const [];
  String _module = 'steel';
  String? _categoryId;
  String? _error;
  bool _loading = false;
  bool _firstLoad = true;

  _MarketModule get _activeModule => _modules.firstWhere((m) => m.id == _module);

  @override
  void initState() { super.initState(); _loadAll(); }

  @override
  void dispose() { _search.dispose(); super.dispose(); }

  Future<void> _selectModule(String? id) async {
    if (id == null || id == _module) return;
    setState(() { _module = id; _categoryId = null; _items = const []; _categories = const []; _error = null; _loading = false; _firstLoad = true; });
    if (id == 'payments') { setState(() => _firstLoad = false); return; }
    await _loadAll();
  }

  Future<void> _loadAll() async {
    if (_module == 'payments') return;
    final requestedModule = _module;
    if (!_api.isConfigured) {
      setState(() { _error = 'نشانی سرویس بازار آهن تنظیم نشده است.'; _firstLoad = false; });
      return;
    }
    setState(() { _loading = true; _error = null; });
    try {
      final categories = await _api.fetchCategories(module: _module);
      final items = await _api.fetchListings(
        query: _search.text,
        categoryId: _categoryId,
        module: _module,
        allowedCategoryIds: categories.map((item) => item.id).toSet(),
      );
      if (!mounted || requestedModule != _module) return;
      setState(() { _items = items; _categories = categories; });
    } catch (e) {
      if (mounted && requestedModule == _module) setState(() => _error = e.toString());
    } finally {
      if (mounted && requestedModule == _module) setState(() { _loading = false; _firstLoad = false; });
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: Text(_activeModule.title),
      actions: [IconButton(tooltip: 'تازه‌سازی', onPressed: _loading || _module == 'payments' ? null : _loadAll, icon: const Icon(Icons.refresh))],
    ),
    body: Column(children: [
      Padding(
        padding: const EdgeInsets.fromLTRB(12, 10, 12, 4),
        child: DropdownButtonFormField<String>(
          value: _module,
          decoration: const InputDecoration(labelText: 'حوزه فعالیت', border: OutlineInputBorder()),
          items: _modules.map((m) => DropdownMenuItem(value: m.id, child: Text(m.title))).toList(),
          onChanged: _selectModule,
        ),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
        child: Row(children: [Icon(_activeModule.icon, size: 25), const SizedBox(width: 8), Expanded(child: Text(_activeModule.subtitle, style: Theme.of(context).textTheme.bodyMedium))]),
      ),
      if (_module == 'payments')
        Expanded(child: Center(child: SingleChildScrollView(child: Padding(
          padding: const EdgeInsets.all(24),
          child: Card(child: Padding(padding: const EdgeInsets.all(20), child: Column(mainAxisSize: MainAxisSize.min, children: [
            const Icon(Icons.verified_user_outlined, size: 48), const SizedBox(height: 12),
            const Text('پرداخت امن و مدیریت مرحله‌ای معامله', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 18), textAlign: TextAlign.center),
            const SizedBox(height: 10),
            const Text('ساختار ثبت معامله و پیگیری در زیرساخت پیش‌بینی شده است. دریافت وجه و تسویه تا اتصال ارائه‌دهنده مجاز، قرارداد و آزمون امنیتی فعال نیست. این صفحه هیچ وجه یا اطلاعات بانکی دریافت نمی‌کند.', textAlign: TextAlign.center),
          ]))),
        ))))
      else ...[
        Padding(
          padding: const EdgeInsets.fromLTRB(12, 8, 12, 2),
          child: Material(
            color: Theme.of(context).colorScheme.surfaceContainerHighest,
            borderRadius: BorderRadius.circular(10),
            child: const Padding(
              padding: EdgeInsets.all(10),
              child: Row(children: [
                Icon(Icons.cloud_off_outlined, size: 19),
                SizedBox(width: 8),
                Expanded(child: Text('اتصال بخش ثبت و بارگذاری عکس برقرار نیست؛ افزودن تصویر فعلاً غیرفعال است.', style: TextStyle(fontSize: 12))),
              ]),
            ),
          ),
        ),
        Padding(padding: const EdgeInsets.fromLTRB(12, 8, 12, 4), child: SearchBar(
          controller: _search, hintText: 'جست‌وجوی کالا، خدمت یا شهر', leading: const Icon(Icons.search),
          onSubmitted: (_) => _loadAll(),
          trailing: [if (_search.text.isNotEmpty) IconButton(onPressed: () { _search.clear(); _loadAll(); }, icon: const Icon(Icons.close))],
        )),
        if (_categories.isNotEmpty) SizedBox(height: 54, child: ListView(
          scrollDirection: Axis.horizontal, padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
          children: [
            _CategoryChip(label: 'همه', selected: _categoryId == null, onTap: () { setState(() => _categoryId = null); _loadAll(); }),
            for (final category in _categories) _CategoryChip(label: category.name, selected: _categoryId == category.id, onTap: () { setState(() => _categoryId = category.id); _loadAll(); }),
          ],
        )),
        if (_loading) const LinearProgressIndicator(minHeight: 2),
        if (_error != null) Padding(padding: const EdgeInsets.all(12), child: Material(
          color: Theme.of(context).colorScheme.errorContainer, borderRadius: BorderRadius.circular(12),
          child: Padding(padding: const EdgeInsets.all(12), child: Row(children: [Expanded(child: Text(_error!)), TextButton(onPressed: _loadAll, child: const Text('تلاش مجدد'))])),
        )),
        Expanded(child: _firstLoad && _loading
          ? const Center(child: CircularProgressIndicator())
          : _items.isEmpty
            ? _EmptyState(message: _error == null ? 'در این حوزه هنوز آگهی منتشرشده‌ای وجود ندارد.' : 'اطلاعات دریافت نشد.', onRetry: _loadAll)
            : RefreshIndicator(onRefresh: _loadAll, child: ListView.separated(
                physics: const AlwaysScrollableScrollPhysics(), padding: const EdgeInsets.fromLTRB(12, 8, 12, 20),
                itemCount: _items.length, separatorBuilder: (_, __) => const SizedBox(height: 9),
                itemBuilder: (context, index) { final item = _items[index]; return ListingCard(listing: item, onTap: () => Navigator.of(context).push(MaterialPageRoute(builder: (_) => ListingDetailPage(listing: item)))); },
              )),
        ),
      ],
    ]),
  );
}

class _CategoryChip extends StatelessWidget {
  const _CategoryChip({required this.label, required this.selected, required this.onTap});
  final String label; final bool selected; final VoidCallback onTap;
  @override
  Widget build(BuildContext context) => Padding(padding: const EdgeInsetsDirectional.only(end: 7), child: ChoiceChip(label: Text(label), selected: selected, onSelected: (_) => onTap()));
}

class _EmptyState extends StatelessWidget {
  const _EmptyState({required this.message, required this.onRetry});
  final String message; final VoidCallback onRetry;
  @override
  Widget build(BuildContext context) => Center(child: Padding(padding: const EdgeInsets.all(28), child: Column(mainAxisSize: MainAxisSize.min, children: [
    const Icon(Icons.inventory_2_outlined, size: 44, color: Colors.black38), const SizedBox(height: 12), Text(message, textAlign: TextAlign.center), const SizedBox(height: 12), OutlinedButton.icon(onPressed: onRetry, icon: const Icon(Icons.refresh), label: const Text('تازه‌سازی')),
  ])));
}
