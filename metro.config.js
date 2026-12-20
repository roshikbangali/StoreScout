const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

const defaults = getDefaultConfig(__dirname);

module.exports = mergeConfig(defaults, {
  resolver: {
    // Gradle creates and removes intermediate directories while Metro scans.
    blockList: [
      ...[].concat(defaults.resolver.blockList),
      /[/\\]android[/\\](?:app[/\\])?build(?:[/\\]|$)/,
    ],
  },
});
