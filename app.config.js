const BUNDLE_IDENTIFIER_PATTERN = /^[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

module.exports = ({ config }) => {
  const bundleIdentifier = process.env.IOS_BUNDLE_IDENTIFIER;

  if (bundleIdentifier && !BUNDLE_IDENTIFIER_PATTERN.test(bundleIdentifier)) {
    throw new Error(
      'IOS_BUNDLE_IDENTIFIER must be a reverse-DNS identifier such as com.example.tabata.',
    );
  }

  return {
    ...config,
    ios: {
      ...config.ios,
      ...(bundleIdentifier ? { bundleIdentifier } : {}),
    },
  };
};
