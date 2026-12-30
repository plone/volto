import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';

const Banner = ({ url }: { url: string }) => (
  <div className="thin-app-banner">{flattenToAppURL(url)}</div>
);

export default Banner;
