/**
 *
 * Add configured expanders to an api call for an action
 * Requirements:
 *
 * - It should add the expanders set in the config settings
 * - It should preserve any query if present
 * - It should preserve (and add) any expand parameter (if present)
 * - It should take use the correct codification for arrays in querystring (repeated parameter for each member of the array)
 *
 * @function addExpandersToPath
 * @param {string} path The url/path including the querystring
 * @param {*} type The action type
 * @param {boolean} isAnonymous Whether the user is anonymous
 * @param {boolean|undefined} isMultilingual Whether the site is multilingual, undefined when the site data is not loaded yet
 * @returns {string} The url/path with the configured expanders added to the query string
 */
export function addExpandersToPath(path: string, type: any, isAnonymous: boolean, isMultilingual: boolean | undefined): string;
export default apiMiddlewareFactory;
declare function apiMiddlewareFactory(api: any): ({ dispatch, getState }: {
    dispatch: any;
    getState: any;
}) => (next: any) => (action: any) => any;
