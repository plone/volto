import loadable from '@loadable/component';
import {
  getSystemInformation,
  listControlpanels,
} from '@plone/volto/actions/controlpanels/controlpanels';
import { asyncConnect } from '@plone/volto/helpers/AsyncConnect';

// CONTROLPANELS

const LoadableControlpanels = loadable(
  () =>
    import(
      /* webpackChunkName: "Controlpanels" */ '@plone/volto/components/manage/Controlpanels/Controlpanels'
    ),
);

export const Controlpanels = asyncConnect([
  {
    key: 'controlpanels',
    promise: async ({ store: { dispatch } }: any) =>
      await dispatch(listControlpanels()),
  },
  {
    key: 'systemInformation',
    promise: async ({ store: { dispatch } }: any) =>
      await dispatch(getSystemInformation()),
  },
])(LoadableControlpanels);

export const Controlpanel = loadable(
  () =>
    import(
      /* webpackChunkName: "Controlpanels" */ '@plone/volto/components/manage/Controlpanels/Controlpanel'
    ),
);

// CONTENT RULES CONTROLPANEL

export const ContentRulesControlpanel = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentRulesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentRulesControlpanel/ContentRulesControlpanel'
    ),
);

export const RulesRedirect = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentRulesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentRulesControlpanel/RulesRedirect'
    ),
);

// USERS AND GROUPS CONTROLPANEL

export const UsersGroupsControlpanel = loadable(
  () =>
    import(
      /* webpackChunkName: "UsersGroupsControlpanel" */ '@plone/volto/components/manage/Controlpanels/UsersGroupsControlpanel/UsersGroupsControlpanel'
    ),
);

export const UsersGroupsRedirect = loadable(
  () =>
    import(
      /* webpackChunkName: "UsersGroupsControlpanel" */ '@plone/volto/components/manage/Controlpanels/UsersGroupsControlpanel/UsersGroupsRedirect'
    ),
);

// RELATIONS CONTROLPANEL

export const RelationsControlpanel = loadable(
  () =>
    import('@plone/volto/components/manage/Controlpanels/Relations/Relations'),
);

// ALIASES CONTROLPANEL

export const AliasesControlpanel = loadable(
  () => import('@plone/volto/components/manage/Controlpanels/Aliases'),
);

// UNDO CONTROLPANEL

export const UndoControlpanel = loadable(
  () => import('@plone/volto/components/manage/Controlpanels/UndoControlpanel'),
);

// ADDONS CONTROLPANEL

export const AddonsControlpanel = loadable(
  () =>
    import('@plone/volto/components/manage/Controlpanels/AddonsControlpanel'),
);

// CONTENT TYPES CONTROLPANEL

export const ContentTypesControlpanel = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentTypesControlpanel/ContentTypesControlpanel'
    ),
);

export const DexterityTypesRedirect = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentTypesControlpanel/DexterityTypesRedirect'
    ),
);

export const ContentType = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentType'
    ),
);

export const ContentTypeLayout = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentTypeLayout'
    ),
);

export const ContentTypeSchema = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentTypeSchema'
    ),
);

export const ContentTypes = loadable(
  () =>
    import(
      /* webpackChunkName: "ContentTypesControlpanel" */ '@plone/volto/components/manage/Controlpanels/ContentTypes'
    ),
);

// VERSION OVERVIEW

export const VersionOverview = loadable(
  () => import('@plone/volto/components/manage/Controlpanels/VersionOverview'),
);

// PLONE UPGRADES CONTROLPANELS

export const UpgradeControlPanel = loadable(
  () =>
    import('@plone/volto/components/manage/Controlpanels/UpgradeControlPanel'),
);

// MODERATE COMMENTS CONTROLPANEL

export const ModerateComments = loadable(
  () => import('@plone/volto/components/manage/Controlpanels/ModerateComments'),
);

// DATABASE INFORMATION CONTROLPANELS

export const DatabaseInformation = loadable(
  () =>
    import('@plone/volto/components/manage/Controlpanels/DatabaseInformation'),
);
