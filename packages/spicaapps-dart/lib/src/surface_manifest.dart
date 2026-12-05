/// Surface channels known to the toolkit.
enum SurfaceChannel {
  web('web'),
  pwa('pwa'),
  flutterAndroid('flutter_android'),
  flutterIos('flutter_ios'),
  telegramBot('telegram_bot'),
  telegramMiniApp('telegram_mini_app'),
  browserExtension('browser_extension'),
  desktop('desktop');

  const SurfaceChannel(this.wire);

  final String wire;

  static SurfaceChannel? fromWire(Object? value) {
    for (final channel in values) {
      if (channel.wire == value) {
        return channel;
      }
    }
    return null;
  }
}

enum ReleaseEnvironment { sandbox, production }

/// Raised when a manifest does not match schema version 1.
class SurfaceManifestError implements Exception {
  SurfaceManifestError(this.problems);

  final List<String> problems;

  @override
  String toString() => 'SurfaceManifestError: ${problems.join('; ')}';
}

class SurfaceManifest {
  const SurfaceManifest({
    required this.projectId,
    required this.surfaceId,
    required this.channel,
    required this.template,
    required this.apiSchemaRevision,
    required this.requiredCapabilities,
    required this.locales,
    required this.authMode,
    required this.approvalRequired,
    required this.environment,
  });

  static const int schemaVersion = 1;

  final String projectId;
  final String surfaceId;
  final SurfaceChannel channel;
  final String template;
  final String apiSchemaRevision;
  final List<String> requiredCapabilities;
  final List<String> locales;
  final String authMode;
  final bool approvalRequired;
  final ReleaseEnvironment environment;

  static final RegExp _uuid = RegExp(
    r'^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$',
  );

  /// Parse decoded JSON. Throws [SurfaceManifestError] listing every problem.
  factory SurfaceManifest.fromJson(Map<String, Object?> json) {
    final problems = <String>[];
    String text(String key) {
      final value = json[key];
      if (value is String && value.trim().isNotEmpty) {
        return value;
      }
      problems.add('$key must be a non-empty string');
      return '';
    }

    List<String> strings(String key, {bool nonEmpty = false}) {
      final value = json[key];
      if (value is List && value.every((item) => item is String)) {
        final list = value.cast<String>();
        if (!nonEmpty || list.isNotEmpty) {
          return List.unmodifiable(list);
        }
      }
      problems.add('$key must be a ${nonEmpty ? 'non-empty ' : ''}list of strings');
      return const [];
    }

    if (json['schema_version'] != schemaVersion) {
      problems.add('schema_version must be $schemaVersion');
    }
    final projectId = text('project_id');
    final surfaceId = text('surface_id');
    for (final entry in {'project_id': projectId, 'surface_id': surfaceId}.entries) {
      if (entry.value.isNotEmpty && !_uuid.hasMatch(entry.value)) {
        problems.add('${entry.key} must be a UUID');
      }
    }
    final channel = SurfaceChannel.fromWire(json['channel']);
    if (channel == null) {
      problems.add('channel is not a known surface channel');
    }
    final release = json['release'];
    var approvalRequired = true;
    var environment = ReleaseEnvironment.sandbox;
    if (release is Map<String, Object?> &&
        release['approval_required'] is bool &&
        (release['environment'] == 'sandbox' || release['environment'] == 'production')) {
      approvalRequired = release['approval_required']! as bool;
      environment = release['environment'] == 'production'
          ? ReleaseEnvironment.production
          : ReleaseEnvironment.sandbox;
      if (environment == ReleaseEnvironment.production && !approvalRequired) {
        problems.add('production releases require approval_required: true');
      }
    } else {
      problems.add('release needs approval_required and environment sandbox|production');
    }
    final manifest = SurfaceManifest(
      projectId: projectId,
      surfaceId: surfaceId,
      channel: channel ?? SurfaceChannel.web,
      template: text('template'),
      apiSchemaRevision: text('api_schema_revision'),
      requiredCapabilities: strings('required_capabilities'),
      locales: strings('locales', nonEmpty: true),
      authMode: text('auth_mode'),
      approvalRequired: approvalRequired,
      environment: environment,
    );
    if (problems.isNotEmpty) {
      throw SurfaceManifestError(problems);
    }
    return manifest;
  }
}
