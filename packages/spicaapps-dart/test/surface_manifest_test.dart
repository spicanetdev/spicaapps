import 'dart:convert';
import 'dart:io';

import 'package:spicaapps_sdk/spicaapps_sdk.dart';
import 'package:test/test.dart';

Map<String, Object?> fixture() {
  final file = File('../../fixtures/surfaces/surface-manifest.v1.json');
  return jsonDecode(file.readAsStringSync()) as Map<String, Object?>;
}

void main() {
  test('parses the shared Blueprint fixture', () {
    final manifest = SurfaceManifest.fromJson(fixture());
    expect(manifest.channel, SurfaceChannel.telegramMiniApp);
    expect(manifest.locales, ['en', 'id']);
    expect(manifest.environment, ReleaseEnvironment.sandbox);
    expect(manifest.approvalRequired, isTrue);
  });

  test('lists every problem in an invalid manifest', () {
    final json = fixture()
      ..['channel'] = 'fax'
      ..['locales'] = <String>[]
      ..['release'] = {'approval_required': false, 'environment': 'production'};
    expect(
      () => SurfaceManifest.fromJson(json),
      throwsA(
        isA<SurfaceManifestError>().having(
          (error) => error.problems,
          'problems',
          containsAll([
            'channel is not a known surface channel',
            'locales must be a non-empty list of strings',
            'production releases require approval_required: true',
          ]),
        ),
      ),
    );
  });

  test('wire names round-trip', () {
    for (final channel in SurfaceChannel.values) {
      expect(SurfaceChannel.fromWire(channel.wire), channel);
    }
    expect(SurfaceChannel.fromWire('nope'), isNull);
  });
}
