import React, { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import concat from 'lodash/concat';
import merge from 'lodash/merge';
import map from 'lodash/map';
import uniqBy from 'lodash/uniqBy';
import { defineMessages, useIntl } from 'react-intl';

import { usePrevious } from '@plone/volto/helpers/Utils/usePrevious';
import { updateContent } from '@plone/volto/actions/content/content';
import { getSchema } from '@plone/volto/actions/schema/schema';
import { ModalForm } from '@plone/volto/components/manage/Form';

const messages = defineMessages({
  renameItems: {
    id: 'Rename items',
    defaultMessage: 'Rename items',
  },
  default: {
    id: 'Default',
    defaultMessage: 'Default',
  },
  title: {
    id: 'Title',
    defaultMessage: 'Title',
  },
  computedTitle: {
    id: 'This title is generated automatically.',
    defaultMessage: 'This title is generated automatically.',
  },
  shortName: {
    id: 'Short name',
    defaultMessage: 'Short name',
  },
  shortNameDescription: {
    id: 'This name will be displayed in the URL.',
    defaultMessage: 'This name will be displayed in the URL.',
  },
  loadingMessage: {
    id: 'Rename Items Loading Message',
    defaultMessage: 'Renaming items...',
  },
});

// The backend leaves read-only and omitted fields out of the schema
const isTitleEditable = (schema) => {
  const title = schema.properties?.title;
  return Boolean(title) && !['display', 'hidden'].includes(title.mode);
};

/**
 * Find out for which content types the title can be edited, fetching the schema
 * of each type once.
 * @returns {Object} Maps the types whose schema is loaded to a boolean
 */
const useEditableTitles = (items, open) => {
  const dispatch = useDispatch();
  const [editableTitles, setEditableTitles] = useState({});
  const types = uniqBy(items, 'type').filter(({ type }) => type);
  const typesKey = types.map(({ type }) => type).join();

  useEffect(() => {
    if (!open) return;
    let ignore = false;
    types.forEach(({ type, url }) => {
      const setEditable = (editable) =>
        !ignore &&
        setEditableTitles((state) => ({ ...state, [type]: editable }));

      dispatch(getSchema(type, url)).then(
        (schema) => setEditable(isTitleEditable(schema)),
        // Without a schema, do not prevent the user from changing the title
        () => setEditable(true),
      );
    });
    return () => {
      ignore = true;
      setEditableTitles({});
    };
    // `items` is a new array on every render, only its types are relevant
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, open, typesKey]);

  return editableTitles;
};

const ContentsRenameModal = (props) => {
  const { onOk, open, items, onCancel } = props;
  const intl = useIntl();
  const dispatch = useDispatch();
  const request = useSelector((state) => state.content.update);
  const prevrequestloading = usePrevious(request.loading);
  const editableTitles = useEditableTitles(items, open);
  // Undefined while the schema is loading
  const titleEditable = useCallback(
    ({ type }) => (type ? editableTitles[type] : true),
    [editableTitles],
  );
  const schemasLoading = items.some(
    (item) => titleEditable(item) === undefined,
  );

  useEffect(() => {
    if (prevrequestloading && request.loaded) {
      onOk();
    }
  }, [onOk, prevrequestloading, request.loaded]);

  const onSubmit = useCallback(
    (data) => {
      dispatch(
        updateContent(
          map(items, (item) => item.url),
          map(items, (item, index) => ({
            id: data[`${index}_id`],
            ...(titleEditable(item) && { title: data[`${index}_title`] }),
          })),
        ),
      );
    },
    [items, dispatch, titleEditable],
  );

  return (
    open && (
      <ModalForm
        open={open}
        loading={request.loading || schemasLoading}
        loadingMessage={
          schemasLoading ? null : intl.formatMessage(messages.loadingMessage)
        }
        onSubmit={onSubmit}
        onCancel={onCancel}
        formData={merge(
          ...map(items, (item, index) => ({
            [`${index}_title`]: item.title,
            [`${index}_id`]: item.id,
          })),
        )}
        title={intl.formatMessage(messages.renameItems)}
        schema={{
          fieldsets: [
            {
              id: 'default',
              title: intl.formatMessage(messages.default),
              fields: concat(
                ...map(items, (item, index) => [
                  `${index}_title`,
                  `${index}_id`,
                ]),
              ),
            },
          ],
          properties: merge(
            ...map(items, (item, index) => ({
              [`${index}_title`]: {
                title: intl.formatMessage(messages.title),
                type: 'string',
                description:
                  titleEditable(item) === false
                    ? intl.formatMessage(messages.computedTitle)
                    : '',
                ...(!titleEditable(item) && { isDisabled: true }),
              },
              [`${index}_id`]: {
                title: intl.formatMessage(messages.shortName),
                type: 'id',
                description: intl.formatMessage(messages.shortNameDescription),
              },
            })),
          ),
          required: [],
        }}
      />
    )
  );
};

ContentsRenameModal.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      title: PropTypes.string,
      type: PropTypes.string,
      url: PropTypes.string,
    }),
  ).isRequired,
  open: PropTypes.bool.isRequired,
  onOk: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
};

export default ContentsRenameModal;
