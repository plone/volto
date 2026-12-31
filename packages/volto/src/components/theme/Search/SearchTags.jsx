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
  const basePath = getBaseUrl(pathname);

  useEffect(() => {
    if (!hasApiExpander('navroot', basePath)) {
      dispatch(getNavroot(basePath));
    }
  }, [dispatch, basePath]);

  const navroot = useSelector((state) => state.navroot?.data?.navroot?.['@id']);
  let navrootPath;
  if (navroot !== undefined) {
    navrootPath = flattenToAppURL(navroot).replace(/\/$/, '');
  } else if (basePath === '') {
    navrootPath = '';
  }
  const vocabularyPath =
    navrootPath === undefined
      ? undefined
      : `${navrootPath}/@vocabularies/${vocabulary}`;

  useEffect(() => {
    if (vocabularyPath !== undefined) {
      dispatch(getVocabulary({ vocabNameOrURL: vocabularyPath }));
    }
  }, [dispatch, vocabularyPath]);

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
