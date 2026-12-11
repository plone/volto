import express from 'express';
import { requestRobots } from '@plone/volto/helpers/Robots/Robots';
import { setCacheControl } from '@plone/volto/express-middleware/cacheControl';

/*
robots.txt - priority order:

1) VOLTO_ROBOTSTXT var in .env
2) robots.txt setting in the site control panel

Search engines keep a robots.txt for up to a day, so it is cached for a day.

*/

// Seconds robots.txt may be cached.
export const ROBOTSTXT_MAX_AGE = 86400;

const siteRobots = function (req, res, next) {
  requestRobots(req).then(({ ok, robots }) => {
    res.set('Content-Type', 'text/plain');
    if (ok) {
      setCacheControl(req, res, ROBOTSTXT_MAX_AGE);
    }
    res.send(robots);
  });
};

const envRobots = function (req, res, next) {
  res.type('text/plain');
  res.set('Cache-Control', `public, max-age=${ROBOTSTXT_MAX_AGE}`);
  res.send(process.env.VOLTO_ROBOTSTXT);
};

export default function robotstxtMiddleware() {
  const middleware = express.Router();
  if (process.env.VOLTO_ROBOTSTXT) {
    middleware.all('**/robots.txt', envRobots);
  } else {
    middleware.all('**/robots.txt', siteRobots);
  }
  middleware.id = 'robots.txt';
  return middleware;
}
