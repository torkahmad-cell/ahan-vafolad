import 'package:flutter/material.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'screens/listings_page.dart';
import 'services/app_backend.dart';

const _supabaseUrl = String.fromEnvironment(
  'SUPABASE_URL',
  defaultValue: 'https://ogtekomvpkbonfsvbdzb.supabase.co',
);
const _supabasePublishableKey = String.fromEnvironment(
  'SUPABASE_PUBLISHABLE_KEY',
  defaultValue: '',
);


Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // The app must still open when the remote database/media service is unavailable.
  // Remote-backed screens show a clear connection message instead of crashing.
  if (_supabasePublishableKey.isNotEmpty) {
    try {
      await Supabase.initialize(
        url: _supabaseUrl,
        publishableKey: _supabasePublishableKey,
      );
      bazarSupabaseClient = Supabase.instance.client;
    } catch (_) {
      bazarSupabaseClient = null;
    }
  }
  runApp(const BazarAhanApp());
}

class BazarAhanApp extends StatelessWidget {
  const BazarAhanApp({super.key});

  @override
  Widget build(BuildContext context) => MaterialApp(
        title: 'زیست‌بوم بازار آهن',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          useMaterial3: true,
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFFB96825),
            brightness: Brightness.light,
          ),
          scaffoldBackgroundColor: const Color(0xFFF7F7F5),
          appBarTheme: const AppBarTheme(centerTitle: false),
          cardTheme: CardThemeData(
            elevation: 0,
            margin: EdgeInsets.zero,
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(16),
              side: const BorderSide(color: Color(0xFFE9E6E1)),
            ),
          ),
        ),
        home: const Directionality(
          textDirection: TextDirection.rtl,
          child: ListingsPage(),
        ),
      );
}
