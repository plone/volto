/**
 * Set the Cache-Control header of a response that is generated from the
 * site's content or settings.
 *
 * A response built with the user's `auth_token` may contain what only that
 * user can see, so it is not stored in shared caches and is revalidated on
 * each use.
 * @function setCacheControl
 * @param {Object} req Request object
 * @param {Object} res Response object
 * @param {number} maxAge Seconds an anonymous response may be cached
 */
export const setCacheControl = (req, res, maxAge) => {
  res.set(
    'Cache-Control',
    req.universalCookies?.get('auth_token')
      ? 'private, no-cache'
      : `public, max-age=${maxAge}`,
  );
};
