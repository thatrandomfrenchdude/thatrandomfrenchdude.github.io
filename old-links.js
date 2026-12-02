(function () {
// Old links (FR-20, UC-07). v1 was a hash-routed app, so every link published
// for it reads `https://thatrandomfrenchdude.com/#/<route>`. The server only
// ever sees `/`, so Home is where those links arrive; this script reads the
// hash and sends the browser to the v2 place that holds what the link meant.
//
// - `oldLinkTarget` is the one pure function: a hash to a target path, or
//   null for a hash that is not an old route (`#coming-up`, `#/nothing-here`).
// - `followOldLink` is the few lines that call it on Home: `location.replace`
//   to the target, or, when the target is Home itself, clear the hash and stay.
//
// This file runs in the browser as a classic script in Home's `<head>`, so it
// runs before the page paints (src/pages/old-links.js.ts builds it). For that
// it must stay self-contained: no imports, only type annotations TypeScript can
// erase, top-level `export function` / `export const` only, and no line
// inside a string or comment that starts with `export `. The tests
// import it as it is, and run the built script too.

/** Home's path. A target of Home means: clear the hash and stay. */
const HOME_PATH = '/';

/** v1 routes that have a page of the same name in v2. */
const SAME_PATH = ['resume', 'projects', 'meetups', 'store', 'contact'];

/** v1 routes whose content is on Home now: About, and the blog list. */
const TO_HOME = ['about', 'blog'];

/** The two blog posts whose content lives on another page now; any other post lands on Home. */
const POSTS                         = {
  '08132025_All-Levels-Yoga-Flow': '/yoga#sample-class',
  '11092025_Cart-Pole-PPO': '/projects#cart-pole-ppo',
};

/** A store slug carried into a path: one plain segment, nothing that could leave `/store/`. */
const SLUG = /^[A-Za-z0-9_-]+$/;

/**
 * Where an old hash link lands, or null when the hash is not an old route.
 * `#/contact?item=x` gives `/contact?item=x`: a query string after the route
 * is carried over, ahead of any anchor the target has.
 */
function oldLinkTarget(hash        )                {
  if (!hash.startsWith('#/')) return null;
  let route = hash.slice(2);
  let query = '';
  const q = route.indexOf('?');
  if (q !== -1) {
    query = route.slice(q);
    route = route.slice(0, q);
  }
  const parts = route.split('/').filter((part) => part !== '');

  let target                = null;
  if (parts.length === 0) target = HOME_PATH;
  else if (parts.length === 1 && TO_HOME.includes(parts[0])) target = HOME_PATH;
  else if (parts.length === 1 && SAME_PATH.includes(parts[0])) target = `/${parts[0]}`;
  else if (parts.length === 2 && parts[0] === 'blog') target = Object.hasOwn(POSTS, parts[1]) ? POSTS[parts[1]] : HOME_PATH;
  else if (parts.length === 2 && parts[0] === 'store' && SLUG.test(parts[1])) target = `/store/${parts[1]}`;
  if (target === null) return null;

  const at = target.indexOf('#');
  return at === -1 ? target + query : target.slice(0, at) + query + target.slice(at);
}

/** The parts of `window.location` and `window.history` the script uses. */
                                  
               
                   
                                                                                                               
                 
                             
 
                                 
                                                                 
 

/**
 * On Home, follows an old link: replaces the page with its target, or, when
 * the target is Home, takes the hash off the address and stays, keeping the
 * hash's query string, or else the address's own. Does nothing on another page or for any other hash.
 * Returns the target it acted on, or null.
 */
function followOldLink(location                 , history                )                {
  if (location.pathname !== HOME_PATH && location.pathname !== '/index.html') return null;
  const target = oldLinkTarget(location.hash);
  if (target === null) return null;
  if (target === HOME_PATH || target.startsWith(`${HOME_PATH}?`)) {
    const query = target.slice(HOME_PATH.length) || location.search;
    history.replaceState(null, '', location.pathname + query);
  } else {
    location.replace(target);
  }
  return target;
}

followOldLink(window.location, window.history);
})();
