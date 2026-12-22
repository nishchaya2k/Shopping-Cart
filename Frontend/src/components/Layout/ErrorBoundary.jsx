import React from "react";

/**
 * Shows `fallback` instead of a blank screen when something inside crashes,
 * or when a page's code can't be downloaded (e.g. offline, or the site was
 * updated since this tab was opened). Tries again when `resetKey` changes.
 */
class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prevProps) {
    if (this.state.failed && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default ErrorBoundary;
