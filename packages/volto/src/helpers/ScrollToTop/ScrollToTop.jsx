import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import config from '@plone/volto/registry';

/**
 *
 *
 * @class ScrollToTop
 * @extends {Component}
 */
class ScrollToTop extends React.Component {
  /**
   * Property types.
   * @property {Object} propTypes Property types.
   * @static
   */
  static propTypes = {
    location: PropTypes.shape({
      pathname: PropTypes.string,
      key: PropTypes.string,
      action: PropTypes.string,
      hash: PropTypes.string,
    }),
    children: PropTypes.node.isRequired,
  };

  constructor(props) {
    super(props);
    this.scrollPositions = {};
  }

  componentDidMount() {
    if (this.props.location?.key) {
      this.scrollPositions[this.props.location.key] = window.scrollY;
    }
  }

  componentWillUnmount() {
    if (this.props.location?.key) {
      this.scrollPositions[this.props.location.key] = window.scrollY;
    }
  }

  /**
   * @param {*} prevProps Previous Props
   * @returns {null} Null
   * @memberof ScrollToTop
   */
  componentDidUpdate(prevProps) {
    const { location } = this.props;
    const noInitialBlocksFocus = // Do not scroll on /edit
      config.blocks?.initialBlocksFocus === null
        ? this.props.location?.pathname.slice(-5) !== '/edit'
        : true;

    const isHash = location?.hash || location?.pathname.hash;
    if (!isHash && prevProps.location !== undefined && noInitialBlocksFocus) {
      if (location?.key !== prevProps.location?.key) {
        if (prevProps.location?.key) {
          this.scrollPositions[prevProps.location.key] = window.scrollY;
        }

        if (location?.action === 'POP' && location?.key && this.scrollPositions[location.key] !== undefined) {
          window.scrollTo(0, this.scrollPositions[location.key]);
        } else if (location?.pathname !== prevProps.location?.pathname) {
          window.scrollTo(0, 0);
        }
      }
    }
  }

  /**
   * @returns {node} Children
   * @memberof ScrollToTop
   */
  render() {
    return this.props.children;
  }
}

export default connect(
  (state, props) => ({
    location: state.loadProtector.location,
  }),
  {},
)(ScrollToTop);
