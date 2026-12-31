import { useEffect } from 'react';
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';

import { getVocabulary } from '@plone/volto/actions/vocabularies/vocabularies';
import { getNavroot } from '@plone/volto/actions/navroot/navroot';
import { flattenToAppURL, getBaseUrl } from '@plone/volto/helpers/Url/Url';
import { hasApiExpander } from '@plone/volto/helpers/Utils/Utils';

const vocabulary = 'plone.app.vocabularies.Keywords';

const SearchTags = () => {
  const dispatch = useDispatch();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!hasApiExpander('navroot', getBaseUrl(pathname))) {
      dispatch(getNavroot(getBaseUrl(pathname)));
    }
  }, [dispatch, pathname]);

  // Request the tags at the navigation root, such as a language folder on a
  // multilingual site: with plone.subjects_of_navigation_root enabled, Plone
  // then only lists the tags used below it.
  const navroot = useSelector((state) => state.navroot?.data?.navroot?.['@id']);
  const navrootPath =
    navroot === undefined ? undefined : flattenToAppURL(navroot);
  const vocabularyPath = `${navrootPath}/@vocabularies/${vocabulary}`;

  useEffect(() => {
    if (navrootPath !== undefined) {
      dispatch(getVocabulary({ vocabNameOrURL: vocabularyPath }));
    }
  }, [dispatch, navrootPath, vocabularyPath]);

  const items = useSelector(
    (state) => state.vocabularies[vocabularyPath]?.items ?? [],
    shallowEqual,
  );

  return items.length > 0 ? (
    <div>
      {items.map((item) => (
        <Link
          className="ui label"
          to={`${navrootPath}/search?Subject=${item.label}`}
          key={item.label}
        >
          {item.label}
        </Link>
      ))}
    </div>
  ) : (
    <span />
  );
};

export default SearchTags;
