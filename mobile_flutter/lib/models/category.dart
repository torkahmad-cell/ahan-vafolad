class MarketCategory {
  const MarketCategory({required this.id, required this.name});
  final String id;
  final String name;

  factory MarketCategory.fromJson(Map<String, dynamic> json) => MarketCategory(
        id: '${json['id'] ?? ''}',
        name: '${json['name'] ?? json['title'] ?? json['name_fa'] ?? ''}',
      );
}
