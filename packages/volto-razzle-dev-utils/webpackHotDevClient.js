'use strict';

var stripAnsi = require('strip-ansi');
var launchEditorEndpoint = require('react-dev-utils/launchEditorEndpoint');
var formatWebpackMessages = require('./formatWebpackMessages');
var ErrorOverlay = require('react-error-overlay');

/* global __webpack_public_path__ */
ErrorOverlay.setEditorHandler(function editorHandler(errorLocation) {
  var publicUrl = new URL(__webpack_public_path__, document.baseURI);
  var editorUrl = new URL(launchEditorEndpoint, publicUrl);
  editorUrl.searchParams.set('fileName', errorLocation.fileName);
  editorUrl.searchParams.set('lineNumber', errorLocation.lineNumber || 1);
  editorUrl.searchParams.set('colNumber', errorLocation.colNumber || 1);
  fetch(editorUrl, { mode: 'no-cors' });
});

ErrorOverlay.startReportingRuntimeErrors({
  filename: process.env.REACT_BUNDLE_PATH || '/static/js/bundle.js',
});

if (module.hot) {
  module.hot.dispose(function () {
    window.removeEventListener('message', handleBuildMessage);
    ErrorOverlay.stopReportingRuntimeErrors();
  });
}

var hasCompileErrors = false;

function clearOutdatedErrors() {
  // Clean up outdated compile errors, if any.
  if (typeof console !== 'undefined' && typeof console.clear === 'function') {
    if (hasCompileErrors) {
      console.clear();
    }
  }
}

function printWarnings(warnings) {
  // Print warnings to the console.
  var formatted = formatWebpackMessages({
    warnings: warnings,
    errors: [],
  });

  if (typeof console !== 'undefined' && typeof console.warn === 'function') {
    for (var i = 0; i < formatted.warnings.length; i++) {
      if (i === 5) {
        console.warn(
          'There were more warnings in other files.\n' +
            'You can find a complete log in the terminal.',
        );
        break;
      }
      console.warn(stripAnsi(formatted.warnings[i]));
    }
  }
}

// Compilation with errors (e.g. syntax error or missing modules).
function handleErrors(errors) {
  clearOutdatedErrors();

  hasCompileErrors = true;

  // "Massage" webpack messages.
  var formatted = formatWebpackMessages({
    errors: errors,
    warnings: [],
  });

  // Only show the first error.
  ErrorOverlay.reportBuildError(formatted.errors[0]);

  // Also log them to the console.
  if (typeof console !== 'undefined' && typeof console.error === 'function') {
    for (var i = 0; i < formatted.errors.length; i++) {
      console.error(stripAnsi(formatted.errors[i]));
    }
  }
}

// The injected dev-server client publishes build results and applies updates.
function handleBuildMessage(event) {
  if (event.source !== window || !event.data) {
    return;
  }

  switch (event.data.type) {
    case 'webpackErrors':
      handleErrors(event.data.data);
      break;
    case 'webpackWarnings':
    case 'webpackOk':
    case 'webpackStillOk':
      clearOutdatedErrors();
      hasCompileErrors = false;
      ErrorOverlay.dismissBuildError();
      if (event.data.type === 'webpackWarnings') {
        printWarnings(event.data.data);
      }
      break;
  }
}

window.addEventListener('message', handleBuildMessage);
